# Security Audit — QR Generator API

**Scope:** `backend/` (Express 4, Sequelize, MySQL) and the parts of `qr-frontend/` that handle authentication and call the API.

**Baseline reviewed:** upstream commit `bfd7c74` (“fix final front conected back”).

**Method:** manual code review of every route, controller, middleware, model and API call, plus automated API tests with mocked Sequelize models. No live database or production deployment was available for penetration testing.

## Summary

| # | Severity | Finding before the fix | Fix |
|---|----------|------------------------|-----|
| 1 | Critical | `PUT /qr/dynamic/update/:id` had no authentication and no ownership check. Any caller could overwrite any QR record. | Require a valid session and query `{ id, ownerId: req.user.id }`. Return `404` for records the user does not own. |
| 2 | High | Login returned the JWT in the JSON body and the frontend stored it in `localStorage`. XSS could read and steal it. | Set the JWT in an `HttpOnly` cookie. The login response no longer contains a token. `SameSite` is `Lax` in development and `None` + `Secure` in production (configurable). Logout clears the cookie. Bearer tokens remain accepted for API clients. |
| 3 | High | With cookie sessions, cross-site form posts could trigger state changes. CORS also accepted only a hard-coded localhost origin, with no allowlist. | `CORS_ORIGINS` allowlist (credentials enabled) plus an origin check on every unsafe method (`POST`, `PUT`, `PATCH`, `DELETE`). Requests from unknown browser origins get `403`. |
| 4 | High | No input validation: weak passwords accepted, emails not normalized, QR content unbounded, UUIDs unchecked, non-string content could reach the QR library. | Central validation module: email format and max length, username 2–50 chars, password 8–72 chars with a letter and a number, lowercase email, QR content 1–1500 UTF-8 bytes, UUID check before every ID query. |
| 5 | Medium | No rate limiting. Login, registration and QR generation could be brute-forced or abused. | `express-rate-limit`: global API limit (300 / 15 min), auth limit (20 / 15 min), QR limit (60 / min). Tested with `429` responses. |
| 6 | Medium | Missing security headers. Malformed JSON, oversized bodies and unknown routes returned default Express responses; one route returned raw `error.message`. | `helmet()` headers, `x-powered-by` disabled, JSON body limit of `16kb`, central error handler with safe messages, JSON `404`, no stack traces or SQL text in responses. |
| 7 | Medium | JWT verification did not restrict the algorithm; `SECRET_KEY` was not checked at startup. | Sign and verify with `HS256` only; reject tokens without a string `id`; startup validation requires `SECRET_KEY` and enforces 32+ characters in production. Tests cover forged, expired and `alg: none` tokens. |
| 8 | Medium | `/users/me` returned the stored base64 `qrImage` for every QR, and `qrImage` was a `VARCHAR(255)` that cannot hold a PNG data URL reliably. | `/users/me` returns only QR `id`, `content`, `createdAt`, `updatedAt`. `qrImage` is now `TEXT`; migration SQL is included. |
| 9 | Low | bcrypt cost was 10; user enumeration through response timing was possible on login (missing user returned before bcrypt ran). | bcrypt cost 12; a dummy hash comparison runs when the user does not exist; login errors are generic (`Credenciales inválidas`). |
| 10 | Low | Email uniqueness was enforced only in application code and was case-sensitive. | Emails are trimmed and lowercased. `User.email` is `VARCHAR(254)` with a unique index. Registration also handles `SequelizeUniqueConstraintError`. |
| 11 | Low | `sequelize.sync({ alter: true })` ran on every start. Schema changes on boot can be destructive and slow. | Removed `alter`. Startup authenticates and runs plain `sync()`. Existing databases use the manual migration file. |

## Detailed findings

### 1. Broken access control on QR updates (Critical)

**Before**

```js
router.put("/dynamic/update/:id", async (req, res) => {
  const qrRecord = await DynamicQRCode.findByPk(id);
  qrRecord.content = newContent;
  await qrRecord.save();
});
```

There was no `authenticateUser` middleware, and the query did not include the owner. The only requirement was knowledge of a QR UUID.

**After**

```js
router.put("/dynamic/update/:id", authenticateUser, async (req, res) => {
  const qrRecord = await DynamicQRCode.findOne({
    where: { id, ownerId: req.user.id },
  });
  if (!qrRecord) {
    return res.status(404).json({ error: "QR no encontrado" });
  }
  // update content and regenerate qrImage
});
```

Returning `404` for both “does not exist” and “belongs to another user” avoids leaking whether an ID exists. The update also regenerates `qrImage`, keeping the stored image consistent with the content.

**Tests:** `impide que un usuario actualice un QR de otro usuario`, `actualiza solo un QR propio y regenera la imagen`.

### 2. Session token exposed to JavaScript (High)

**Before:** `loginUser` returned `{ token, user }`; `Login.jsx` saved the token in `localStorage` under `tokenqruser`; other pages read it back and built `Authorization` headers by hand.

**After**

- `loginUser` signs the JWT with `HS256`, sets it in the `qr_token` cookie (`HttpOnly`, `SameSite`, `Secure` in production, `Path=/`) and returns only the public user fields.
- `authenticateUser` reads the cookie first and still accepts `Authorization: Bearer <token>` for non-browser clients and existing integrations.
- `POST /users/logout` clears the cookie.
- The frontend uses one Axios client with `withCredentials: true`; it no longer reads or stores tokens. An `AuthProvider` loads the session from `/users/me`.

**Production cookie note:** when the frontend and API are on different sites (for example Vercel frontend and Render API), browsers require `SameSite=None` and `Secure`. The defaults do this when `NODE_ENV=production`. If both are on the same site, set `COOKIE_SAME_SITE=lax` and `COOKIE_SECURE=true`.

### 3. CORS and cross-site request forgery (High)

**Before:** `cors({ origin: 'http://localhost:5173', credentials: true })`, which broke production and did not define a deliberate allowlist.

**After**

- `CORS_ORIGINS` is a comma-separated allowlist. Requests without an `Origin` header (server-to-server, curl) are allowed; browser origins are checked against the list.
- A second middleware rejects unsafe methods whose `Origin` header is not in the allowlist, even if a cookie would be sent. Combined with `SameSite`, this blocks cross-site state changes.
- Registration and login use the same JSON API. No HTML is served by the backend, so there is no form-based HTML injection surface.

**Tests:** preflight from allowed and blocked origins; `POST /users/login` with a foreign origin returns `403`.

### 4. Input validation (High)

**Before:** `registerUser` only checked that three fields were truthy. Any string was accepted as a password and email. QR content was checked with `if (!content)` and then sent to `qrcode`; oversized content produced a `500`. Unknown UUIDs produced database errors.

**After:** `backend/utils/validation.js` holds the rules:

- Username: trimmed, 2–50 characters.
- Email: trimmed, lowercased, 254 characters max, basic address format.
- Password: 8–72 characters, at least one letter and one digit. The upper bound matches bcrypt’s 72-byte limit.
- QR content: string, non-empty after trim, at most 1500 UTF-8 bytes (enforced in the API and shown as a live byte counter in the UI).
- IDs: UUID v1–v8 pattern; invalid IDs return `400` before any database call.

### 5. Rate limiting (Medium)

`backend/app.js` creates three limiters:

| Limiter | Default | Applies to |
|---------|---------|------------|
| Global | 300 requests / 15 min | `/users/*`, `/qr/*` |
| Auth | 20 requests / 15 min | `/users/login`, `/users/register` |
| QR | 60 requests / min | `/qr/generate`, `/qr/dynamic/new` |

Exceeded limits return `429` with a generic JSON message. `trust proxy` is set to `1` because Vercel/Render sit behind a reverse proxy.

**Limitation:** the default store is in memory. Serverless or multi-instance deployments need a shared store (for example Redis/Upstash) to enforce limits across instances.

### 6. Headers, body limits and error leakage (Medium)

- `helmet()` adds `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `X-Frame-Options` and related headers.
- `app.disable("x-powered-by")` removes the framework fingerprint.
- `express.json({ limit: "16kb", strict: true })` rejects large or non-object JSON bodies. `entity.too.large` returns `413`; malformed JSON returns `400` with `JSON inválido`.
- Unknown routes return JSON `404`.
- The central error handler returns only `Error interno del servidor` for unexpected errors. The old `GET /qr/dynamic/:id` handler returned `error.message`, which could expose SQL details; this is removed.

### 7. JWT handling (Medium)

- `jwt.sign` uses `algorithm: "HS256"`; `jwt.verify` uses `algorithms: ["HS256"]`.
- Tokens must decode to an object with a non-empty string `id`.
- `validateConfig()` runs before the server listens. It requires `SECRET_KEY` and requires at least 32 characters when `NODE_ENV=production`.
- Token lifetime is configurable through `JWT_EXPIRES_IN` (default `24h`).

### 8. Sensitive data exposure and schema bug (Medium)

- `/users/me` selected `qrCodes.qrImage` (base64 PNG) and `qrCodes.content`. The frontend never used `qrImage` and redraws the QR from `content`, so the image is no longer returned. The response is smaller and exposes less data.
- `DynamicQRCode.qrImage` changed from `STRING` (`VARCHAR(255)`) to `TEXT`. The previous type was shorter than a typical PNG data URL, so creating dynamic QR codes could fail on strict MySQL configurations.
- `User.email` is now `VARCHAR(254)` with a unique constraint.

### 9. Account enumeration and timing (Low)

- Login returns the same `401` message for an unknown email and a wrong password.
- When the user is missing, the controller still runs `bcrypt.compare` against a valid dummy hash so both paths take similar time.
- Registration still returns `409` for an existing email (needed for usable UX). This is a minor enumeration vector, mitigated by the auth rate limit. A future improvement is email verification with a generic response.

### 10. Remaining risks and follow-ups

| Priority | Item | Recommendation |
|----------|------|----------------|
| High (for multi-instance production) | In-memory rate limiter | Use a shared store such as Redis/Upstash for `express-rate-limit`. |
| Medium | Public `GET /qr/dynamic/:id` returns QR content | Keep only if dynamic QRs are meant to be publicly resolvable. Otherwise require ownership, or return a redirect/slug that does not expose arbitrary content. |
| Medium | No session revocation or refresh tokens | Shorten `JWT_EXPIRES_IN` and add token versioning or a session table for “log out everywhere”. |
| Medium | No email verification or password reset | Add both with single-use, time-limited tokens and rate limits. |
| Medium | Database connection | Use TLS for MySQL in production, a least-privilege DB user, and a managed secret store. |
| Low | No Content-Security-Policy on the frontend host | Configure CSP and other headers at the frontend host (for example `vercel.json` or the CDN). |
| Low | No CAPTCHA or bot protection | Add only if abuse is observed; keep the rate limits first. |
| Low | No automated dependency audit in CI | Run `npm audit --omit=dev` and Dependabot/Renovate regularly. |

## API behavior changes

These are intentional and the new frontend is already updated for them:

1. `POST /users/login` no longer returns `token` in the body. It sets the `qr_token` cookie instead.
2. `POST /users/register` requires a valid email, a username of 2–50 characters, and a password of 8–72 characters containing a letter and a number.
3. `PUT /qr/dynamic/update/:id` requires a session and only works for the owner.
4. `GET /qr/dynamic/:id` and `PUT /qr/dynamic/update/:id` return `400` for invalid UUIDs.
5. QR content is limited to 1500 UTF-8 bytes.
6. `/users/me` no longer includes `qrImage` in each QR.
7. Errors from unexpected failures return generic JSON instead of internal messages.

## Security test coverage

`backend/tests/api.test.js` contains 20 tests across four groups:

- **Registration:** invalid payloads, normalization and password hashing, duplicate email.
- **Authentication:** HttpOnly cookie, no token in body, generic errors, missing/forged/expired/`alg: none` tokens, cookie and Bearer acceptance, sensitive field exclusion, logout cookie clearing.
- **QR codes:** content validation, PNG generation, auth and ownership on create/update, invalid UUIDs, public read shape, safe database errors.
- **API protections:** security headers, CORS allowlist, origin blocking, body size limit, malformed JSON, JSON 404, auth and QR rate limits.

Run with:

```bash
cd backend
npm test
```

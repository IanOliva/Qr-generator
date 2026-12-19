# Roadmap and Delivery Guide

Project: **QR Generator** (Express + Sequelize/MySQL API, React + Vite + Tailwind frontend).

Baseline: upstream commit `bfd7c74` from `https://github.com/IanOliva/Qr-generator.git`.

This delivery has two parts:

1. **Security hardening** of the API, with 20 automated security and regression tests.
2. **UI/UX redesign** with an interactive 3D-style frontend built with CSS 3D and pointer tracking. No heavy 3D library was added.

All changes are split into small git patches so no file has to be copied by hand.

---

## 1. Patch series — apply without copy/paste

The patch files are in [`patches/`](patches/). Each patch is a `git format-patch` file against upstream commit `bfd7c74`.

| Patch | What it changes |
|-------|-----------------|
| `0001-api-security.patch` | Backend hardening: env config, validation, cookie sessions, ownership checks, CORS, Helmet, rate limits, safe errors, models, migration, dependencies. |
| `0002-api-tests.patch` | Adds `backend/tests/api.test.js` with 20 API security and regression tests. |
| `0003-frontend-3d-redesign.patch` | Replaces the UI with the new design system, 3D tilt cards, interactive background, auth context, login/register page, dashboard, generator page, and the Vite `/api` proxy. |
| `0004-docs.patch` | Adds this roadmap, `SECURITY_AUDIT.md`, and updates the frontend README. |
| `0005-security-deps.patch` | Updates backend and frontend lockfiles, upgrades `bcrypt` to v6 and overrides `uuid` to a patched version so `npm audit` reports 0 vulnerabilities in both folders. |
| `0006-vercel-deploy.patch` | Adds the Vercel serverless entry and rewrites for the API, plus the SPA fallback rewrite for the frontend. |
| `0007-fix-click-tilt.patch` | Removes the 3D tilt from cards with controls so buttons and submit actions stay clickable. |
| `0008-retro-terminal-style.patch` | Applies the Retro-terminal / Y2K visual style: CRT scanlines, phosphor green palette, pixel and monospace fonts, hard-edged panels and a new logo. |

### Apply on a fresh clone

```bash
git clone https://github.com/IanOliva/Qr-generator.git
cd Qr-generator

# Copy the patches folder into the repo, or use its absolute path below.
git checkout -b security-and-ui
git am /path/to/patches/0001-api-security.patch \
       /path/to/patches/0002-api-tests.patch \
       /path/to/patches/0003-frontend-3d-redesign.patch \
       /path/to/patches/0004-docs.patch

git log --oneline -5
```

If the patches are already inside the cloned repo:

```bash
git checkout -b security-and-ui
git am patches/000*.patch
```

If a patch stops because of local changes:

```bash
git am --abort                 # cancel the series, keep your work
git status                     # inspect what conflicted
git apply --3way patches/0001-api-security.patch   # optional alternative
```

Do not run `git am` on a branch that already contains commits with the same changes; the patches are only for the upstream baseline or an equivalent branch.

---

## 2. Roadmap at a glance

| Phase | Goal | Output | Status |
|-------|------|--------|--------|
| 0 | Baseline and safety | Clean review of upstream code, dependency install, DB backup plan | Done in the work VM; backup and migration are deployment steps |
| 1 | Close API security gaps | Hardened backend, env example, SQL migration | Done |
| 2 | Prove the fixes | 20 automated API tests | Done — 20/20 pass |
| 3 | Redesign the frontend | New visual system, 3D interactions, auth cookie flow, registration UI, dashboard | Done |
| 4 | Verify and preview | Lint, production build, desktop/mobile visual check, 3D interaction check | Done in the work VM |
| 5 | Deploy safely | Environment variables, DB migration, smoke test, rollback plan | Ready — needs the user's production database and domains |
| 6 | Next improvements | Shared rate-limit store, refresh/session revocation, delete QR, E2E tests, accessibility audit | Planned |

---

## 3. Detailed process

### Phase 0 — Baseline

1. Cloned upstream and reviewed all backend routes, controllers, middleware, models and frontend pages.
2. Installed the existing lockfile dependencies (`npm ci` in `qr-frontend`; `npm install` in `backend` was used only to add the new packages and update `package-lock.json`).
3. Kept the existing public endpoints and response field names where possible. See “Breaking changes” below for the intentional differences.

### Phase 1 — API security

Files changed or added:

- `backend/app.js` — new app factory (`createApp`) with Helmet, CORS allowlist, origin check for unsafe methods, JSON limit, rate limiters, JSON 404 and a central error handler. Exporting the app separately makes it testable without starting a server or connecting to MySQL.
- `backend/index.js` — validates config, authenticates the database, runs plain `sequelize.sync()` (no `alter: true`) and starts the server.
- `backend/config/env.js` — reads environment values for JWT, CORS, cookies and startup validation.
- `backend/config/database.js` — no longer connects on import; connection is handled at startup.
- `backend/utils/validation.js` — shared validation for registration, login, QR content and UUIDs.
- `backend/middleware/auth.js` — reads the `qr_token` cookie or a Bearer header, verifies `HS256` only, rejects malformed payloads.
- `backend/controllers/userController.js` — normalized registration, bcrypt cost 12, dummy-hash timing protection, no token in the response, HttpOnly cookie, logout handler, `/users/me` without `qrImage`.
- `backend/routes/userRoutes.js` — router factory with an optional auth limiter and the new logout route.
- `backend/routes/qrRoutes.js` — router factory with optional QR limiter, validated inputs, safe errors, authenticated owner-only update with regenerated image, margin 4 for reliable scans.
- `backend/models/User.js`, `backend/models/DynamicQRCode.js` — email length and unique constraint; `qrImage` changed to `TEXT`.
- `backend/migrations/001_security_hardening.sql` — manual SQL for existing databases.
- `backend/.env.example` — documented environment variables.
- `backend/package.json` / `package-lock.json` — added `helmet`, `express-rate-limit`, and dev dependency `supertest`; scripts are now `start` (`node index.js`), `dev` (`nodemon index.js`) and `test`.

Details of every finding are in [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md).

### Phase 2 — API tests

`backend/tests/api.test.js` uses Node’s built-in test runner and Supertest. Sequelize model methods are stubbed, so the tests need **no MySQL server**.

Coverage:

- Registration validation, normalization, hashing and duplicate email.
- Cookie flags, token removed from the response body, generic login errors, missing, forged, expired and `alg: none` tokens, Bearer support, logout.
- `/users/me` field filtering.
- QR validation, PNG output, auth and ownership on create/update, public read shape, safe error responses.
- Security headers, CORS, origin blocking, body size, malformed JSON, JSON 404, auth and QR rate limits.

Run:

```bash
cd backend
npm ci
npm test
```

Expected result: **20 tests, 20 pass, 0 fail**.

### Phase 3 — Frontend redesign and 3D interactions

Design direction: deep navy background, cyan/indigo/violet gradients, glass panels, Space Grotesk headings with Manrope body text, and large rounded controls. The UI text stays in Spanish to match the original app.

New building blocks:

- `qr-frontend/src/index.css` — Tailwind v4 plus a component layer with the design tokens, background, glass surfaces, buttons, form fields, auth tabs, 3D tilt, preview card, scan line, skeleton loader and reveal animations. Includes `prefers-reduced-motion` fallbacks and hides floating chips on small screens.
- `qr-frontend/src/components/TiltCard.jsx` — pointer-driven 3D tilt (`rotateX`/`rotateY`) with a moving highlight and reset on pointer leave. Touch pointers are ignored.
- `qr-frontend/src/components/Background.jsx` — perspective grid, three blurred gradient orbs and pointer parallax using CSS variables. The animation is disabled for reduced-motion users.
- `qr-frontend/src/lib/api.js` — single Axios client with `withCredentials`, `/api` default base URL and a safe error-message helper.
- `qr-frontend/src/context/` + `qr-frontend/src/hooks/useAuth.js` — session context loaded from `/users/me`, plus `login`, `register`, `logout` and `refreshUser`.
- `qr-frontend/src/components/Icons.jsx`, `LogoMark.jsx`, `Navbar.jsx` — inline SVG icons, a gradient QR logo, glass navbar, active links, mobile menu and logout.

Pages:

- **Generator (`/`)** — hero, accessible form with live byte counter and error state, 3D preview card with a placeholder QR, loading scan line, generated QR image, PNG download and “Guardar en mi cuenta” when logged in.
- **Login (`/login`)** — login/register tabs, username field for registration, show/hide password, client-side hints, server errors shown inline and as toasts, 3D tilt card, responsive left feature panel.
- **Dashboard (`/dashboard`)** — skeleton loading, session-expired panel, summary cards, empty state with a call to action, responsive grid of saved QR cards with copy and PNG download actions. Each card uses a lighter 3D tilt.

Other frontend changes:

- `qr-frontend/vite.config.js` — `/api` proxy to `http://localhost:3000` (override with `VITE_PROXY_TARGET`), plus optional `VITE_ALLOWED_HOSTS` for hosted previews. No hard-coded production URLs remain in page code.
- `qr-frontend/index.html` — Spanish `lang`, title, description, theme color, QR favicon and font links.
- `qr-frontend/public/qr-mark.svg` — new favicon.
- `qr-frontend/.env.example` — `VITE_API_URL`.
- `qr-frontend/eslint.config.js` — disables `react/prop-types` (the project uses plain JS without PropTypes).

Why CSS 3D instead of a 3D engine: the interaction is smooth with pointer tilt, depth layers, parallax orbs and a perspective grid; it adds no large dependency, works on low-end phones and respects reduced-motion settings.

### Phase 4 — Verification

Commands run:

```bash
cd backend && npm test
# 20 tests, 20 pass, 0 fail

cd qr-frontend && npm run lint
# exit 0, no warnings

cd qr-frontend && npm run build
# vite build OK
```

Visual checks performed in the preview browser:

- Generator, login and dashboard pages at 1440×1000.
- Mobile layout at 390×844 on the generator and dashboard: no horizontal overflow (`scrollWidth <= innerWidth`).
- Login flow with the local preview API stub: Enter submits, session loads, dashboard renders.
- Dashboard with zero and with two saved QR codes.
- 3D tilt: pointer movement over the preview card changed `--rx` to `4.50deg`, `--ry` to `5.40deg`, applied a `matrix3d(...)` transform and set the active class.

Not verified in this workspace:

- Real MySQL integration, because no database credentials or server were available. The API tests stub Sequelize models.
- Production deployment on Vercel/Render and real cross-site cookie behavior, because no production domains or secrets were available.
- Saving a QR through the UI against the real API; the preview used a local stub server only for visual checks. The API save and ownership paths are covered by backend tests.

### Phase 5 — Deploy safely

#### Deploy on Vercel (two projects, same repository)

Create two Vercel projects from the same repo: one for `backend/` and one for `qr-frontend/`. Do not set a custom root for both at the same time; set the **Root Directory** in each project.

**Backend project**

- Root Directory: `backend`. Framework preset: Other / Node.js.
- Entry: `backend/api/index.js` connects once per cold start and forwards every request to the Express app. `backend/vercel.json` rewrites all paths to `/api`.
- Environment variables (Production):
  - `NODE_ENV=production`
  - `DATABASE`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_DIALECT=mysql` (a MySQL reachable from the internet; `localhost` does not work on Vercel)
  - `SECRET_KEY` (random, 32+ characters), `JWT_EXPIRES_IN=24h`
  - `CORS_ORIGINS=https://<frontend-project>.vercel.app`
  - Leave `COOKIE_SAME_SITE` and `COOKIE_SECURE` unset: in production they default to `none` and `true`.
- After deploy, test `https://<backend-project>.vercel.app/health`.

**Frontend project**

- Root Directory: `qr-frontend`. Framework preset: Vite. Output directory: `dist`.
- Environment variable (Production): `VITE_API_URL=https://<backend-project>.vercel.app` (no trailing slash). Vercel reads it at build time, so redeploy after changing it.
- `qr-frontend/vercel.json` rewrites unknown paths to `/index.html` so `/login` and `/dashboard` work on refresh.
- Optional: proxy the API through the frontend project (`/api/*` rewrite to the backend URL) and keep `VITE_API_URL=/api` so the cookie is first-party. This avoids browsers that block third-party cookies. Add the frontend origin to `CORS_ORIGINS` in either case.

**After both deploys**

- Update `CORS_ORIGINS` in the backend project if the frontend URL changes, then redeploy the backend.
- Run the smoke test below. The in-memory rate limits are per serverless instance; plan the shared store (Redis) from the future roadmap for real limits.

Order of operations:

1. **Back up the database.**
2. **Run the migration** on existing databases (new databases can rely on `sequelize.sync()`):
   ```bash
   mysql -h "$DB_HOST" -u "$DB_USER" -p "$DATABASE" < backend/migrations/001_security_hardening.sql
   ```
   Resolve duplicate emails first if the unique index fails. Check that `DynamicQRCodes.qrImage` became `TEXT`.
3. **Set backend environment variables** (Vercel/Render/host dashboard; do not commit `.env`):
   | Variable | Example / rule |
   |----------|----------------|
   | `NODE_ENV` | `production` |
   | `PORT` | usually provided by the host |
   | `DATABASE`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_DIALECT` | existing MySQL settings |
   | `SECRET_KEY` | new random value, 32+ characters |
   | `JWT_EXPIRES_IN` | `24h` or shorter, for example `2h` |
   | `CORS_ORIGINS` | comma-separated frontend origins, for example `https://your-app.vercel.app` |
   | `COOKIE_SAME_SITE` | omit in production (defaults to `none`); set `lax` if frontend and API share a site |
   | `COOKIE_SECURE` | omit in production (defaults to `true`); must be `true` when `SameSite=None` |
4. **Set frontend environment variable**: `VITE_API_URL=https://your-api-host` (no trailing slash).
5. **Deploy the backend**, then the frontend.
6. **Smoke test** from the browser:
   - Register and log in; confirm the `qr_token` cookie is `HttpOnly; Secure; SameSite=None` (or `Lax` for same-site).
   - Generate a QR and download it.
   - Save it, refresh the dashboard, open it in a second browser or incognito tab and confirm the session persists only when logged in.
   - Confirm a request from an unlisted origin gets no CORS headers and unsafe requests get `403`.
   - Confirm login attempts are limited with `429` after the configured threshold.
7. **Monitor** logs for `Error no controlado` entries and 4xx spikes.

If the frontend is served from a different site and you cannot use `SameSite=None; Secure`, serve the API on the same site as the frontend or use the Vite proxy/reverse proxy so cookies remain first-party.

#### Rollback

- Code: revert the merge/deploy to the previous commit; no server-side migration was destructive except the column widening and unique index, which are backward compatible.
- If the unique index on `Users.email` must be removed: `ALTER TABLE Users DROP INDEX users_email_unique;`.
- Keep the old `SECRET_KEY` only if old JWTs must stay valid; rotating the secret invalidates all sessions.

---

## 4. Breaking changes for existing clients

| Change | Old behavior | New behavior |
|--------|--------------|--------------|
| Login response | `{ token, user, message }` | `{ user, message }` plus `qr_token` cookie |
| Registration password | any non-empty string | 8–72 characters, letter + number |
| QR content | no length limit | 1500 UTF-8 bytes |
| QR update | public, any ID | requires session, owner only |
| Dynamic QR read/update IDs | any string hit the database | invalid UUID returns `400` |
| `/users/me` QR items | included `qrImage` | no `qrImage`; includes `id`, `content`, `createdAt`, `updatedAt` |
| Unexpected errors | sometimes internal messages | generic safe JSON |

The frontend in patch `0003` already uses the new contract.

---

## 5. Future roadmap

| Priority | Item | Why |
|----------|------|-----|
| P1 | Shared rate-limit store (Redis/Upstash) | In-memory limits reset per instance and do not work across serverless instances. |
| P1 | Delete a saved QR (API + dashboard button) | Users can create and save but not remove codes yet. |
| P1 | Real database + browser E2E test in CI | The current 20 tests stub Sequelize; add a MySQL service and a small Playwright smoke test. |
| P2 | Refresh/session revocation | “Log out everywhere”, shorter access tokens and a session table or token version. |
| P2 | Email verification and password reset | Reduces registration enumeration and improves account recovery. |
| P2 | Dynamic QR routing model | Clarify whether `GET /qr/dynamic/:id` should stay public; consider a short slug redirect so the QR points to a stable URL when the target changes. |
| P2 | Accessibility audit and keyboard tests | Check contrast, focus order, screen-reader labels and reduced-motion behavior with a real audit tool. |
| P3 | Optional 3D engine (Three.js/react-three-fiber) | Only if a richer 3D scene is wanted; the current CSS 3D version is lighter and already interactive. |
| P3 | More QR options | Colors, logo, error-correction level, PNG/SVG export, and history. |

---

## 6. Quick local start

```bash
# Terminal 1 — API
cd backend
cp .env.example .env    # fill in MySQL credentials and a long SECRET_KEY
npm ci
npm run dev             # http://localhost:3000

# Terminal 2 — Frontend
cd qr-frontend
npm ci
npm run dev             # http://localhost:5173, proxies /api to http://localhost:3000
```

API tests do not need a database:

```bash
cd backend && npm test
```

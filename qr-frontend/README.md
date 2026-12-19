# QR Manager — Frontend

React 19 + Vite + Tailwind CSS v4 frontend for the QR Generator app.

## Features

- Generate a QR code from any link or text and download it as PNG.
- Save QR codes to an account and manage them from a dashboard (copy content, download PNG).
- Login and registration with an HttpOnly cookie session.
- Interactive 3D-style cards, pointer-parallax background and reduced-motion support.

## Run locally

```bash
npm ci
npm run dev
```

The dev server runs at `http://localhost:5173` and proxies `/api/*` to the backend at `http://localhost:3000`.

Optional environment variables (see `.env.example`):

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_API_URL` | `/api` | Base URL used by the browser for API requests. Set it to the public backend URL in production. |
| `VITE_PROXY_TARGET` | `http://localhost:3000` | Backend target for the Vite dev proxy. |
| `VITE_ALLOWED_HOSTS` | — | Comma-separated extra hosts allowed by the Vite dev server (for hosted previews). |

## Scripts

```bash
npm run dev       # start Vite
npm run lint      # ESLint
npm run build     # production build to dist/
npm run preview   # preview the production build
```

## API contract notes

- Login sets the `qr_token` cookie; the frontend does not store JWTs in `localStorage`.
- All requests use a single Axios client with `withCredentials: true` (`src/lib/api.js`).
- QR content is limited to 1500 UTF-8 bytes.
- The dashboard redraws saved QRs from their content with `qrcode.react`; the API no longer returns stored base64 images in `/users/me`.

See the repository root for `ROADMAP.md` and `SECURITY_AUDIT.md`.

# CMUL Life Web

The white-surface React 18 + Vite + Tailwind + PWA client for **CMUL Life**, an unofficial educational campus and LUTH wayfinding life-sim set in Idi-Araba, Lagos.

> **Educational only.** Not medical advice, not an official CMUL or LUTH product, not endorsed by either institution. All characters, patients, cases, buildings, fees and routes are fictional or marked as sample data.

The API lives in a separate repository: [markeyz-code/cmul-life-api](https://github.com/markeyz-code/cmul-life-api).

![CMUL Life landing](docs/screenshots/landing.png)

![Full-screen mobile menu](docs/screenshots/landing-mobile-menu.png)

![Full landing page](docs/screenshots/landing-full.png)

![Stacked scroll view](docs/screenshots/landing-stack.png)

![Sample houses](docs/screenshots/houses.png)

## Nuxt landing app

`landing/` is a separate Nuxt 3 landing page and playable map demo. It does not replace the React app in `apps/web`. It is intended to run as its own Railway service.

It has no image or audio files. Art is inline SVG, sound uses the Web Audio API, and the PWA shell is generated from the Nuxt app.

```bash
cd landing
pnpm install
pnpm dev
```

Open `http://localhost:3210`.

The Nuxt app's README covers the editable sample data, the gameplay rules, disabling the demo account and the later phases. Its demo login and sign-up links point back at the existing app. Set `NUXT_PUBLIC_APP_URL` to change that destination.

To deploy it, create a second Railway service from this repo and set its root directory to `landing`. Use `landing/Dockerfile` and the existing `landing/railway.json`. Do not point the existing React web service at `landing`.

The landing also hosts `/survey`, with separate pages for students, staff, patients and caregivers, and department content owners. Submissions are proxied to the API's survey endpoint and are closed by default. Set `NUXT_PUBLIC_SURVEY_OPEN=true` only when the API service has `SURVEY_OPEN=true` and a matching `SURVEY_INGEST_KEY`/`NUXT_SURVEY_INGEST_KEY`. The landing README has the full survey notes and admin export commands.

## Deploy on Railway

This repo is configured for **Railway** with `railway.json`, a `Dockerfile` (Nginx + Vite build) and runtime API URL injection.

1. In Railway, create a project and choose **Deploy from GitHub repo**.
2. Select `markeyz-code/cmul-life-web`.
3. Add a service variable:

```text
VITE_API_URL=https://<your-cmul-life-api>.up.railway.app
```

   This is read at container startup; the image does not need rebuilding when the API domain changes.
4. Generate a Railway public domain for the web service (`Settings → Networking → Generate Domain`).
5. Copy that web URL into the API service as `WEB_ORIGIN`.

Railway injects `PORT`; the Nginx template listens on it automatically. The included `railway.json` uses the Dockerfile builder and `/` as the health check.

### Railway service variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | yes | Public HTTPS origin of the separate API service, no trailing slash |
| `VITE_CONTACT_EMAIL` | recommended | Contact email shown on the privacy page (runtime) |

Do not set `PORT` manually; let Railway provide it. `VITE_API_URL` must be an `https://` origin: the container CSP allows remote API calls over HTTPS/WSS only (Railway public domains use HTTPS). If `VITE_API_URL` is missing, the client tries same-origin `/api` and the separate web service cannot serve the API.

### Local development

```bash
pnpm install
cp .env.example .env.local
# start the API in the cmul-life-api repo (default http://localhost:4310)
pnpm dev
```

Open `http://localhost:5173`.

```bash
pnpm build          # shared contracts + Vite production build
pnpm typecheck
pnpm test           # shared + web unit tests
pnpm test:e2e       # requires the API repo running separately
```

`pnpm test:e2e` starts the Vite server and expects the API at `http://localhost:4310`; run the API repo first. The web-only GitHub CI runs typecheck, unit tests and the production build.

### Local Docker

```bash
docker build -t cmul-life-web .
docker run --rm -p 8080:8080 -e VITE_API_URL=http://localhost:4310 cmul-life-web
```

Open `http://localhost:8080`.

## Features

- Four playable modes: Student, Patient, Visitor/Caregiver and Practitioner.
- Custom Canvas 2D campus map with A* wayfinding, cutaway hospital rooms, ambient cast, zoom, minimap and mobile tap-to-move.
- Dark editorial landing redesign with a yellow safety strip, oversized CMUL LIFE wordmark, original skyline, lime stats strip, color-coded run cards, cream learning section and lavender demo panel.
- Game-like scroll layer: sticky stacked panels, staggered reveal choreography, hero parallax, pointer-tilt run cards and a live Landing Quest HUD that can jump to the next zone.
- Full-screen mobile route menu that overlays the page, locks body scroll and uses large numbered links instead of pushing content down.
- **White page/card surfaces** across the authenticated app, rounded cards, pill navigation, lime/lilac accents and soft shadows.
- Detailed original house exteriors — roofs, windows, doors, porches, balconies, water tanks, generators, fences, gates and compounds — for five residential zones.
- Student desk, quizzes, exams, attendance, postings, clerkship, OSCE, journeys, shifts, social, leaderboard, quests and achievements.
- Optional local-only portrait crop: images are resized in the browser, stored in `localStorage` and never uploaded.
- PWA with offline shell, offline banner, low-bandwidth mode and reduced-motion support.
- Persistent safety bar across public and authenticated pages.
- Public guide, sourced Medilag history page, privacy/terms and admin CMS views.

## Runtime API URL

The container writes `/runtime-config.js` at startup from `VITE_API_URL` and `VITE_CONTACT_EMAIL`. The client reads `window.__CMUL_CONFIG__.apiUrl` before falling back to the build-time Vite value. This file is excluded from the service-worker precache and served with `no-store`, so changing the API domain on Railway does not require a rebuild or a PWA cache reset.

## Shared contracts

`packages/shared` is vendored into both deployable repos so each can install independently. Keep the two copies in sync when changing shared types; the API remains the validation authority.

## Testing

- 14 browser end-to-end checks (Playwright) live in `apps/web/tests/e2e` and exercise the full stack with the separate API repo running.
- Unit tests cover shared logic and React components via Vitest/Testing Library.
- Latest full-project verification: 14 unit tests, 13 API e2e tests and 14 browser e2e checks, plus typecheck and production build.

## Safety and data

- No real patient data; local portraits never leave the browser.
- Fictional Naira is not withdrawable or exchangeable.
- Verify all real CMUL/LUTH navigation on site; this is a sample world.
- Documentation: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/CMUL_CONTEXT.md](docs/CMUL_CONTEXT.md), [docs/LICENCES.md](docs/LICENCES.md), [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Licence

MIT. See [LICENSE](LICENSE).

# CMUL Life Web

The white-surface React 18 + Vite + Tailwind + PWA client for **CMUL Life**, an unofficial educational campus and LUTH wayfinding life-sim set in Idi-Araba, Lagos.

> **Educational only.** Not medical advice, not an official CMUL or LUTH product, not endorsed by either institution. All characters, patients, cases, buildings, fees and routes are fictional or marked as sample data.

The API lives in a separate repository: [markeyz-code/cmul-life-api](https://github.com/markeyz-code/cmul-life-api).

![CMUL Life landing](docs/screenshots/landing.png)

![Sample houses](docs/screenshots/houses.png)

## Features

- Four playable modes: Student, Patient, Visitor/Caregiver and Practitioner.
- Custom Canvas 2D campus map with A* wayfinding, cutaway hospital rooms, ambient cast, zoom, minimap and mobile tap-to-move.
- **White page/card surfaces**, rounded cards, pill navigation, lime/lilac accents and soft shadows.
- Detailed original house exteriors — roofs, windows, doors, porches, balconies, water tanks, generators, fences, gates and compounds — for five residential zones.
- Student desk, quizzes, exams, attendance, postings, clerkship, OSCE, journeys, shifts, social, leaderboard, quests and achievements.
- Optional local-only portrait crop: images are resized in the browser, stored in `localStorage` and never uploaded.
- PWA with offline shell, offline banner, low-bandwidth mode and reduced-motion support.
- Persistent safety bar across public and authenticated pages.
- Public guide, sourced Medilag history page, privacy/terms and admin CMS views.

## Quick start

Requires Node 20+ and pnpm 10.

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

## Configuration

Copy `.env.example` to `.env.local` or set these in your host dashboard:

- `VITE_API_URL` — base URL of the separate API deployment, no trailing slash, e.g. `https://cmul-life-api.onrender.com`
- `VITE_CONTACT_EMAIL` — public contact shown on the privacy page

When the API is on another origin, set the API's `WEB_ORIGIN` to this site's exact origin. The client uses that URL for both REST and Socket.IO.

## Deploy

### Vercel

This repo has a root `vercel.json` that builds the shared package and web app into `apps/web/dist`, with SPA rewrites. In the Vercel project:

- Root directory: repository root
- Install command: `pnpm install --frozen-lockfile`
- Build command: `pnpm --filter @cmul/shared build && pnpm --filter @cmul/web build`
- Output directory: `apps/web/dist`
- Environment: `VITE_API_URL=https://<your-api-host>`

### Netlify

`netlify.toml` is included. Set `VITE_API_URL` in Site settings → Build & deploy → Environment.

### Docker

```bash
docker build --build-arg VITE_API_URL=https://<your-api-host> -t cmul-life-web .
docker run -p 8080:80 cmul-life-web
```

The included Nginx config allows API calls over HTTPS/WSS; tighten the `connect-src` directive to your exact API origin.

## Shared contracts

`packages/shared` is vendored into both deployable repos so each can install independently. Keep the two copies in sync when changing shared types; the API remains the validation authority.

## Testing

- 12 browser end-to-end checks (Playwright) live in `apps/web/tests/e2e` and exercise the full stack with the separate API repo running.
- Unit tests cover shared logic and React components via Vitest/Testing Library.
- Latest full-project verification: 14 unit tests, 13 API e2e tests and 12 browser e2e checks, plus typecheck and production build.

## Safety and data

- No real patient data; local portraits never leave the browser.
- Fictional Naira is not withdrawable or exchangeable.
- Verify all real CMUL/LUTH navigation on site; this is a sample world.
- Documentation: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/CMUL_CONTEXT.md](docs/CMUL_CONTEXT.md), [docs/LICENCES.md](docs/LICENCES.md), [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Licence

MIT. See [LICENSE](LICENSE).

# CMUL Life landing page and playable demo

A standalone Nuxt 3 + TypeScript landing page and playable navigation demo for CMUL and LUTH, set in Idi-Araba. The tone is plain and friendly. The map and characters are sample data.

This is an unofficial educational project. It is not endorsed by CMUL or LUTH. Map routes, fees, timetables, cases and procedures are editable sample data. There is no real patient data. Game Naira is fictional and cannot be withdrawn.

The existing React/Vite CMUL Life app and NestJS API are not changed by this project. The demo login and sign up links point at that existing app.

## Run it

Requirements: Node 20 or newer and pnpm 10.9. The app was checked with Node 22 and pnpm 10.9.0.

```bash
cd cmul-life-landing
pnpm install
pnpm dev
```

The dev server runs at `http://localhost:3210`.

```bash
pnpm typecheck   # Vue and TypeScript check
pnpm build       # production server in .output
pnpm preview     # preview the production server
pnpm generate    # static output in .output/public
```

Copy `.env.example` to `.env` if you need a different login destination.

```bash
NUXT_PUBLIC_APP_URL=https://cmul-life-web.up.railway.app
```

`NUXT_PUBLIC_APP_URL` is used for `Sign up free`, `Open demo login`, Privacy and Terms.

## What is in the page

The sections are in this order, with one component each:

1. `SiteTopStrip.vue`: yellow safety strip.
2. `SiteHeader.vue`: sticky nav, anchor links, Sign up free, and the lime page-progress bar.
3. `HeroSection.vue` and `HeroScene.vue`: 880px illustrated campus scene with parallax, animated art, Pause, Sound and scroll progress.
4. `PlayableMap.vue`: the playable map, HUD, quest chain, buttons and arrows.
5. `CampusVitals.vue`: ECG monitor and four sample counts.
6. `TickerBar.vue`: lime scrolling ticker.
7. `InsideGame.vue`: phone HUD and quest log, both reading the live game store.
8. `CharacterSelect.vue` and `CharacterArt.vue`: four-character stage with stats and Select buttons.
9. `StoryPin.vue` and `StoryScene.vue`: pinned clipboard story with four scene illustrations.
10. `DailyLoop.vue`: Rx prescription pad with four doses.
11. `DemoPass.vue`: swinging lanyard badge with the demo login.
12. `HazardNotice.vue`: striped unofficial and emergency notice.
13. `SiteFooter.vue`: Story, Privacy and Terms.

The game state lives in `composables/useGame.ts`. Sound is in `useSound.ts`, motion pause is in `useMotion.ts`, and page progress is in `usePageProgress.ts`.

All art is inline SVG. There are no image files and no audio files. Fonts are loaded from Google Fonts with system fallbacks. The PWA uses `public/manifest.webmanifest` and `public/sw.js`. The service worker registers only in production. The manifest icons are inline SVG data URLs.

## How the map works

The map is drawn in a 520 by 380 viewBox. The horizontal road is at y=190 and the vertical road is at x=250. The player starts at the Gate at (250, 350). The door positions on the horizontal road are Library 60, Records 320, OPD 370, Pharmacy 430 and Food 475.

The store auto-walks at 6px every 40ms. If the player is on the vertical road, auto-walk goes to y=190 first and then along x. Reaching the Gate goes to x=250 first and then down. Arrow buttons move in 20px steps and only along roads. Any other movement says `Stay on the roads. Use the junction.`

Each step adds 0.2 minutes, removes 0.1 hunger and removes 0.05 energy. The starting state is 06:45, hunger 62, energy 80, hygiene 90, social 40, XP 0 and 4,500 Game Naira. Food costs 300 and gives hunger +30 and 5 XP. The Library gives 15 XP and costs 10 energy. A bar turns orange below 25.

`prefers-reduced-motion` makes the player jump to the target instead of walking. The timer only runs on the client. The map does not persist state. Reloading resets the run.

## How to edit the sample data

Everything editable is in `data/sample.ts`.

### Places

`PLACES` holds each stop:

- `id` must be one of the `PlaceId` values.
- `label` is the full name. `short` is the button label.
- `x` and `y` are the door coordinates. Service stops use y=190. The Gate uses (250, 350).
- `kind` is `gate`, `service` or `side`.
- `block` is the drawn building: x, y, width, height, fill and the label inside the block. Scenery blocks in `MAP_SCENERY` are not stops.

If you add a new place, add it to `PlaceId`, add it to `PLACES`, give it a block, and add any quest or special effect for it in `useGame.ts` if the stop needs one. The place button appears automatically because the component renders `PLACES`. A new side effect needs a branch in `arrive()`.

The route logic still assumes the two roads in `MAP` (roadX 250 and roadY 190). If you move the roads, update `MAP` and the route helpers in `useGame.ts`.

### Quests and fees

`QUESTS` is the active chain, in order:

1. Reach the OPD: 40 XP.
2. Pay at records: 30 XP and the fee in `FEES.records`.
3. Collect drugs from the pharmacy: 50 XP.

The active quest is `QUESTS[questIndex]`. Edit the labels, place IDs, XP and fees there. If you change the Records fee, edit `FEES.records`, which the quest reads. Food cost is `FEES.food`.

The current store has one shared chain. To add more chains later, keep the quest objects data-driven and select a chain from `selectedCharacter` or another state value.

### Characters and stats

`CHARACTERS` holds player number, tag, name, blurb, background color and three stats. If you add a new character ID, also extend `CharacterId` and add a matching illustration branch in `components/CharacterArt.vue`.

The character illustration is not the selected player's avatar in the game yet. `selectedCharacter` is stored so later role quests and avatars can use it.

### Counts, ticker, story and doses

Also in `data/sample.ts`:

- `VITALS` is the four monitor readouts.
- `TICKER_ITEMS` is the reward ticker.
- `STORY_ITEMS` is the clipboard story text.
- `DAILY_DOSES` is the Rx pad text.

The four monitor readouts come from `VITALS` and render in the page order.

## Disable the demo account before public deployment

This landing page does not create accounts or seed users. The demo pass links to the existing CMUL Life app.

The demo account belongs to the existing API:

```bash
# in the existing cmul-life-api service
SEED_DEMO_PLAYERS=false
```

Also disable or delete any previously seeded demo users in the database. Do not leave the seeded account active on a public deployment.

If you also want to remove the visible demo pass, remove `DemoPass.vue` from `app.vue` and remove the `Demo` nav link. This is an editorial decision. The seeded-account warning is already on the page.

## Sound and motion

Sound is Web Audio API only. It is muted on load. The Sound button in the hero starts the AudioContext and begins three ambient loops: soft pentatonic notes every 750ms, a bird chirp every 4 seconds and a bus horn every 16 seconds. The same AudioContext plays click, footstep, eating, wrong-stop buzz, quest jingle and story tick effects.

Pause freezes CSS ambient animation and leaves scroll-driven reveals and the game timer alone. `prefers-reduced-motion` disables animation and makes the player jump to its target.

## PWA and low-bandwidth notes

- The page has no image or audio files. Art is inline SVG and sound is generated in the browser.
- `public/sw.js` caches same-origin GET requests and falls back to the cached page for navigations. Bump `CACHE` when you make a significant asset change.
- The service worker is registered by `plugins/pwa.client.ts` only in production.
- `manifest.webmanifest` uses inline SVG data URL icons so no image file is required. Some browsers may not show an install icon from data URLs; the app is still a valid web app shell.
- Google Fonts are the only third-party request. `Space Grotesk` and `Space Mono` have local fallbacks.

## What is not in this build

This phase is the landing page and the self-contained demo. It does not include:

- Account system, auth flows or server persistence for this landing page. The demo login links back to the existing app.
- Leaderboard or server-backed XP.
- Real multiplayer presence or chat.
- CMS or persistence for the sample data.
- Official CMUL/LUTH approval, official maps, official fees or official clinical content.
- Real patient data or staff photos.

## Notes for the next phases

- **Auth:** point the login and sign up links at the existing app now. For a future integration, prefer the existing API sessions instead of adding a second account system. Keep the demo account out of public builds.
- **Leaderboard:** send only the minimum fields (player ID, XP, safe quest outcomes, no clinical free text). Keep server-side validation. The local store already exposes `xp` and `questIndex` for later scoring.
- **Freshers orientation quests:** add a `gate` or `admin` stop, an ID collection stop and a lecture hall stop to `PLACES`; add the quest steps to `QUESTS`; add a clock check for the 8:00 deadline. The route engine supports new service stops, but any new side effect needs a branch in `arrive()` in `useGame.ts`. The map geometry assumes the two-road layout, so a multi-road map needs a new path helper.
- **Lecture mini-game and attendance:** add a lecture hall place, a small question component, answer checks in the store and attendance XP. Keep the lecture content sample data and verify any real teaching content before publishing.
- **Role quests:** `selectedCharacter` is already in the store. Split the quest chain by character ID and swap the chain when a character is selected. Keep role stats cosmetic until a later phase unless they change game rules.
- **Multiplayer:** the existing API already has Socket.IO presence and chat. If this page is merged with it later, keep the local demo state separate from the server session and add moderation, reporting and rate limiting.
- **Shared map:** if you want the full version, move the sample places into the existing app's content model and keep one source of truth. Until then this demo remains a self-contained preview.

## Checks run

- `pnpm typecheck` passes.
- `pnpm build` passes.
- Production browser smoke checks at 1440×1000 and 390×844 pass with no console errors.
- The quest chain completes: OPD, Records, Pharmacy, then Replay resets the run. The final state showed XP 120, Game Naira 4,000 and level 3.
- Character Select marks one card selected and keeps the Select button stable while the art idles.
- The story ticks all four items in order on scroll. At a 1500px tall viewport it unpins and shows the static completed state.
- Reduced motion reaches the OPD in one jump. The service worker registers in production.
- Production transfer was about 200KB for HTML, CSS, JavaScript and the font stylesheet before font files. The production build reported 573KB gzip total. No image or audio files are present.

## Reference

The design reference used for the illustration and layout is the supplied four page PDF `CMUL Life landing redesign.pdf`. The character and campus art are simplified original SVG drawings. No official crest is copied.


## Deploy on Railway

Build this app with its Dockerfile. When it lives inside the `cmul-life-web` repo, create a separate Railway service and set its root directory to `landing`. Do not point the existing React web service at `landing`.

Service settings:

- Builder: Dockerfile
- Root directory: `landing` (for the monorepo copy) or the repo root (for the standalone copy)
- Healthcheck path: `/`
- Variable: `NUXT_PUBLIC_APP_URL=https://cmul-life-web.up.railway.app` (or the current app URL)
- Do not set `PORT`; Railway injects it.

The image builds `.output`, starts `node .output/server/index.mjs`, and serves the PWA from the same port. The existing React web service and the API repo stay unchanged.

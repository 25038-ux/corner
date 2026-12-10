# Hangout

A map-first social web app: pick a spot, make a plan, meet friends and new people.

## Run

Requires Node.js 22 or newer (24 recommended).

```sh
npm ci
npm run dev
```

`npm test` runs the preview-mode data tests with Node's built-in test runner.
`npm run build` checks TypeScript and builds the Vercel-ready app into `dist/`.
GitHub Actions runs the tests and production build on every push and pull request.

## Mobile app (Capacitor 9)

The native shell wraps the same React app. Android builds on Windows; iOS needs macOS/Xcode
(or a macOS GitHub Actions runner). The app ID is `com.hangout.app`.

```sh
npm run cap:sync          # build + sync Android
npm run android           # sync + open Android Studio
npm run cap:sync:ios      # build + sync iOS (macOS only)
npm run ios               # sync + open Xcode (macOS only)
```

Native permissions and the `com.hangout.app://auth/callback` deep link are already
configured. Add the Supabase project values to `.env.local` before syncing so the native
bundle points at the real backend.

## Languages

English, French, and Arabic ship in `src/i18n/`. The language switcher is in the header;
Arabic switches the document to RTL and uses IBM Plex Sans Arabic. Translation keys live
in `src/i18n/en.json`, `fr.json`, and `ar.json`; keep the three files in sync.

## Supabase: three integrated services

1. **Auth** — Google and Apple OAuth, email/password fallback, email confirmation, login, password reset, session management.
2. **Database** — profiles and customizable avatars, map plans, participant limits,
   friendship requests, and unique check-ins. Row-level security protects data.
3. **Realtime** — authenticated Postgres Changes subscriptions refresh map plans,
   participants, profiles, friendships, and check-ins across connected clients.

Create a Supabase project, then apply all files in `supabase/migrations/` in filename
order using the Supabase SQL editor or migration workflow. Copy `.env.example` to
`.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
Never use a secret or service-role key in this browser app.

Configure Google and Apple providers in Supabase Auth, then add these redirect URLs:
`http://localhost:5173`, `https://<your-vercel-domain>/auth/callback`, and
`com.hangout.app://auth/callback`. The step-by-step account setup is in
`docs/account-setup.md`.

Set the Auth Site URL and redirect allowlist to the deployed application URL. Use
two different signed-in accounts to verify live plans, friend requests, and
Realtime updates. SQL verification guidance is in `supabase/schema-contract.md`.

Without those environment values, the app explicitly runs in **preview mode**
with fictional people and sample Lisbon plans stored on the current device. Preview
mode is useful for UI testing; it does not prove live Supabase service usage.

## Map and interaction

The real street map uses MapLibre GL and OpenFreeMap with OpenStreetMap data.
Attribution remains visible. Location access is requested only after clicking
Locate me. Hot-spot counts are unique participant check-ins, not passive tracking.
Demo check-in counts are labeled sample activity.

All app visual values come from `src/design/tokens.ts`. The approved design uses
reference #7's red/lime direction, Outfit headings, Manrope body type, and four
custom SVG avatar styles. Reduced motion disables nonessential transitions.

## Deploy to Vercel

Import this repository with the Vite preset. The build command is `npm run build`
and output directory is `dist`. Set the two Supabase environment values in Vercel
before deploying with live data. `vercel.json` supplies routing and build settings.

## Buildathon scope and verification

This is a focused prototype, not a production social network. Check-ins are
self-reported; moderation, reporting, account recovery, and location verification
are not implemented. Database migrations must be applied and tested in a real
Supabase project before claiming the three services are active.

The production build and preview-mode data tests pass in CI. Live backend verification
still requires applying the migrations and configuring a Supabase project.
The Git history records actual commits as work is completed; preparation work
must be disclosed according to the event's rules.

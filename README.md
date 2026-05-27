# Mobile App Template (v0.1.0)

Source-of-truth scaffold for new cross-platform mobile apps (Expo + React Native + TypeScript). Used by the AntiGravity Project Space `/mobile-app` workflow.

## What's in here

- **Expo SDK 56** (blank-typescript) — `App.tsx`, `app.json`, `tsconfig.json`, `package.json`
- **State** — `src/state/Context.tsx` (React Context + AsyncStorage persistence)
- **Network** — `src/api/client.ts` (axios + 5xx retry + `useApi()` hook)
- **Local DB** — `src/db/schema.sql` + `src/db/migrate.ts` (expo-sqlite + `PRAGMA user_version` migrations)
- **Build** — `eas.json` (development / preview / production profiles)
- **Config** — `.env.example`, `.template-version`

## How to use

Don't clone this template directly. The bootstrap script handles slug
rewriting, registry insertion, and per-app git init:

```
py execution/mobile_apps/bootstrap_mobile_app.py <app-slug>
```

(Run from the AntiGravity Project Space workspace.)

## Local dev (after bootstrap)

```
cd C:\Users\deban\dev\mobile-apps\<app-slug>
npm install
npx expo start
```

Then scan the QR code with the Expo Go app on your phone, or press `w` for web.

## Builds (cloud only — no Xcode needed)

```
eas login
eas build --platform ios --profile preview
eas build --platform android --profile preview
```

See the `directives/mobile_apps/` directory in the workspace for the full
phase-by-phase build SOP (`phase1_local_standalone.md` through
`phase5a_openrouter_routing.md`, plus deploy directives).

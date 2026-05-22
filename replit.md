# SafeHer AI

AI-powered women safety and real-time risk monitoring app for Android (React Native Expo + TypeScript).

## Run & Operate

- `pnpm --filter @workspace/safeher-ai run dev` — run the Expo dev server
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- Scan the QR code in the Expo dev server URL bar with Expo Go to test on device

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: React Native (Expo ~54), Expo Router (file-based routing)
- Maps: react-native-maps@1.18.0 (pinned — only version compatible with Expo Go)
- State: React Context + AsyncStorage
- Fonts: Inter (400/500/600/700)
- AI Analytics: DBSCAN-like grid clustering, risk scoring, heatmaps
- Backend: Express 5 (api-server artifact)

## Where things live

- `artifacts/safeher-ai/` — Expo mobile app
- `artifacts/safeher-ai/app/(tabs)/` — 5 main tab screens (Home, Map, Report, Analytics, Emergency)
- `artifacts/safeher-ai/context/SafetyContext.tsx` — global safety state (incidents, SOS, contacts)
- `artifacts/safeher-ai/utils/dataset.ts` — 50 seed incidents + 200-record generator around Howrah Maidan
- `artifacts/safeher-ai/utils/clustering.ts` — grid-based DBSCAN clustering (300m cells)
- `artifacts/safeher-ai/utils/riskUtils.ts` — risk color/score calculation helpers
- `artifacts/safeher-ai/components/SOSButton.tsx` — animated pulsing emergency button
- `artifacts/safeher-ai/mocks/react-native-maps.js` — web stub for react-native-maps
- `artifacts/safeher-ai/metro.config.js` — Metro resolver: stubs react-native-maps on web
- `lib/api-spec/openapi.yaml` — API contract

## Architecture decisions

- react-native-maps pinned to 1.18.0 — only version compatible with Expo Go on Android
- Platform-specific routes: `map.native.tsx` (full map) + `map.tsx` (web fallback). Metro's `resolveRequest` stubs react-native-maps on web.
- All persistence via AsyncStorage (emergency contacts, user reports) — no backend DB in first build
- Dataset generation is done at app startup (200 records) rather than from an external API
- Grid-based clustering (0.003° cells ≈ 300m) instead of full DBSCAN for performance at 20k+ scale
- Dark-only theme: `userInterfaceStyle: "dark"` in app.json; both `light` and `dark` keys in colors.ts are identical dark palette

## Product

- 5 screens: Home (SOS + nearby hospitals/police), Live Map (risk clusters + heatmaps), Incident Report (camera + risk level), Analytics Dashboard (charts + danger zones), Emergency (one-tap SOS + all helplines)
- Pre-loaded with 50 real incidents around Howrah Maidan (22.5726°N, 88.3399°E)
- Hospitals: Howrah District Hospital, SSKM Hospital, Shyamdaspur PHC
- Police: Howrah PS, Shibpur PS, Maidan Outpost
- Emergency numbers: 100 (Police), 108 (Ambulance), 1091 (Women Helpline), 101 (Fire), 1078 (Disaster)

## User preferences

- Dark futuristic safety UI with neon red (#FF3B5C), yellow (#FFB800), green (#00E676) risk highlights
- App is Android-focused but runs on iOS/web too

## Gotchas

- NEVER add react-native-maps to app.json plugins — it crashes the app
- NEVER change react-native-maps version from 1.18.0 without testing in Expo Go
- useNativeDriver animations don't work on web — AnimatedValue with `useNativeDriver: true` silently falls back to JS on web
- The metro.config.js resolver stub is essential for web builds — do not remove it
- Platform-specific routes (.native.tsx) are still bundled by Expo Router's require.context on web; the Metro stub handles this

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for Expo-specific guidelines

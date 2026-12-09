# Technical Context

## Core Stack (Verified from `package.json`)

- **Expo**: `~57.0.31` (Expo Router `~57.0.29`, `expo/metro-config` with `.webp` enabled by default)
- **React / React Native**: `react 19.2.3`, `react-native 0.86.3`, `typescript ~6.0.3`
- **Graphics & Animation**:
  - `react-native-reanimated 4.5.1` & `react-native-worklets 0.10.1`
  - `react-native-gesture-handler ~2.32.0`
  - `@shopify/react-native-skia 2.6.2`
  - `react-native-svg 15.15.4`
  - `matter-js ^0.20.0`
- **Media & Feedback**:
  - `expo-image ~57.0.5`, `expo-linear-gradient ~57.0.2`
  - `expo-audio ~57.0.5`, `expo-video ~57.0.5`, `expo-speech ~57.0.3`, `expo-speech-recognition ^56.0.1`
  - `expo-haptics ~57.0.3`, `expo-font ~57.0.4` (`LilitaOne`, `@expo-google-fonts/mogra` `Mogra`), `expo-screen-orientation ~57.0.3`
- **State & Data**: `zustand ^5.0.14`, `@react-native-async-storage/async-storage 2.2.0`, `@tanstack/react-query ^5.101.1`, `axios ^1.18.1`

## TypeScript Path Aliases (`tsconfig.json`)

- `@/*` → `./src/*`
- `@assets/*` → `./src/assets/*`
- `@components/*`, `@constants/*`, `@engine/*`, `@hooks/*`, `@providers/*`, `@services/*`, `@store/*`, `@theme/*`, `@types/*`, `@utils/*`, `@worlds/*`

## Verification Commands

- **Typecheck**: `npx tsc --noEmit`
- **Lint (targeted)**: `npx eslint <file1> <file2>`
  - Note: `npm run lint` (`expo lint`) may fail in restricted sandboxes with `EPERM` when Expo CLI telemetry writes to `~/.expo/state.json.*`; running `npx eslint` directly avoids telemetry.
- **Formatting**: Prettier + ESLint (`eslint-config-expo`, `eslint-plugin-prettier`, pre-commit `husky` + `lint-staged`).
- **Add Letter Sprite CLI**: `npm run add-sprite` / `yarn add-sprite` (`scripts/add-letter-sprite.js`) — interactive detector/registrar for new letter sprite sheets & audio files.

## Testing Policy (CRITICAL)

- Do **not** create any test cases or run any test commands (`npm test`, `jest`, etc.) unless the user explicitly writes:
  `"THIS IS THE COMMEND TO START WORKING ON NATUREL FLOW OF TEST"`

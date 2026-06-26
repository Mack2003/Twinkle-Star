# Twinkle Star - Educational Game Platform

This is the production-ready frontend architecture for the Twinkle Star Educational Game Platform built with React Native and Expo.

## Tech Stack
- React Native / Expo
- TypeScript
- State: Zustand
- Local Storage: MMKV
- API: Axios + React Query
- 2D Rendering/Graphics: React Native Skia, React Native SVG
- Physics: Matter.js
- Animation: React Native Reanimated
- Navigation: Expo Router

## Setup
1. `yarn install`
2. `npx expo start`

## Scripts
- `yarn start` - Start Expo development server
- `yarn android` - Run on Android emulator/device
- `yarn ios` - Run on iOS simulator/device
- `yarn lint` - Run ESLint checks
- `yarn test` - Run Jest test suite

## Architecture
The `src/` directory contains the application's source code:
- `app/` - Expo Router file-based routing.
- `assets/` - Static assets (images, fonts).
- `audio/` - Managers for music, SFX, and volume.
- `components/` - Reusable UI components organized by category (buttons, cards, dialogs, common).
- `constants/` - Static game and configuration data.
- `engine/` - Game engine core (Renderer, Physics, Systems, Input, Camera, GameLoop).
- `hooks/` - Custom React hooks.
- `providers/` - Global context providers (QueryProvider, ThemeProvider, GameProvider).
- `services/` - External services (API calls, storage abstractions).
- `store/` - Zustand global state stores.
- `theme/` - Design system variables (colors, spacing, typography).
- `types/` - TypeScript type definitions.
- `utils/` - Helper functions and utilities.
- `worlds/` - Level/world specific data and configurations.

## Development Workflow
All commits will trigger a pre-commit hook that runs ESLint and Prettier on staged files via `lint-staged`.

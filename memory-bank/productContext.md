# Product Context

## Experience & Design Philosophy

- **Visual-First Navigation**: Young children may not read fluently yet; every card, toggle, and control pairs clear typography with expressive character artwork (cow, teddy bear, robot, brush, star) and iconic cues.
- **Immediate Tactile & Audio Feedback**: Every primary interaction triggers gentle haptics and tap SFX via `triggerInteraction` (`src/utils/vibrationControl.ts`) respecting user preferences in `useSettingsStore`.
- **Encouraging, Safe Loops**: Learning flows celebrate progress (stars, win sound effects, animations) and offer forgiving retries rather than punitive failure screens.

## Dual-Language Model (Critical Distinction)

Twinkle Star separates **two independent language concepts**:

| Concept                            | Store & Field                         | Values                   | Purpose                                                                                                                                                                                                                                 |
| :--------------------------------- | :------------------------------------ | :----------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Mother Tongue (UI)**             | `useUserStore().motherTongue`         | `'en' \| 'bn'`           | Translates UI labels, greetings, settings, and prompts via `useTranslation()` (`src/utils/i18n.ts`). Set during onboarding (`src/app/index.tsx`) and changeable in Settings (`src/app/(tabs)/settings.tsx`).                            |
| **Learning Language (Curriculum)** | `useSettingsStore().learningLanguage` | `'english' \| 'bengali'` | Selects which subject curriculum and localized character artwork are active (e.g., home screen cow/bear card imagery, `learn-alphabets`, `learn-abcd`, `games/*`). Controlled directly on the Home screen via `LearningLanguageToggle`. |

Changing `learningLanguage` MUST NOT mutate `motherTongue`, and vice versa.

## Primary User Flows

1. **Onboarding (`src/app/index.tsx`)**: Choose Mother Tongue (`en` / `bn`), enter name & age, then redirect to `/(tabs)/home`.
2. **Home Hub (`src/app/(tabs)/home.tsx`)**: Greet learner, switch Learning Language (`ABC` vs `বাংলা` sliding toggle), and pick from 5 full-width ~1:1 visual cards (`Learn Alphabets`, `Learn Numbers`, `Drawing Fun`, `Poetry & Games`, `Word Explorer`), plus Weekly Star Progress.
3. **Alphabet Hub (`src/app/learn-alphabets.tsx`)**: Choose between `Learn ABCD / Bengali Vowels`, `Alphabet Games`, `Alphabet Poems`, and `Draw & Practice`.
4. **Interactive Lessons & Mini-Games**: `learn-abcd`, `games/trace-letter`, `games/physics-word-builder`, `games/pop-baloon-to-make-word`, and Skia canvas playground (`(tabs)/game`).

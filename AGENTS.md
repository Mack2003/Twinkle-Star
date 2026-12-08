# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## Project Memory Bank (`memory-bank/`)

Before starting any non-trivial feature, refactor, or UI change, read the structured Memory Bank in order:

1. `memory-bank/projectbrief.md`
2. `memory-bank/productContext.md`
3. `memory-bank/systemPatterns.md`
4. `memory-bank/techContext.md`
5. `memory-bank/activeContext.md`
6. `memory-bank/progress.md`
7. `memory-bank/decisions.md`

After completing meaningful work, update `memory-bank/activeContext.md`, `memory-bank/progress.md`, and (for architectural/UX decisions) `memory-bank/decisions.md`.

## Non-Negotiable Guardrails

- **Dual-Language Separation**: `useUserStore().motherTongue` (`'en' | 'bn'`) is ONLY for UI translations (`useTranslation`). `useSettingsStore().learningLanguage` (`'english' | 'bengali'`) is for curriculum content, localized card artwork, and learning routes.
- **Test Freeze Policy**: Do **not** create or run test cases unless the user explicitly sends the exact command `"THIS IS THE COMMEND TO START WORKING ON NATUREL FLOW OF TEST"`.
- **Workspace Skills**: Use the specialized skills under `.agents/skills/` for kids-friendly UI (`kids-interactive-ui`), bilingual curricula (`bilingual-learning-curriculum`), 2D mini-games (`educational-mini-game`), WebP/media pipelines (`asset-and-performance-pipeline`), and memory updates (`memory-bank-sync`).

# Twinkle Star Memory Bank

This directory is the structured long-term memory for **Twinkle Star**, designed so any engineer or AI agent can quickly understand the product, architecture, active state, and past decisions across sessions.

## File Map & Reading Order

Read these files at the start of any non-trivial task:

1. [`projectbrief.md`](./projectbrief.md) — Core purpose, target audience, scope, and non-negotiable constraints.
2. [`productContext.md`](./productContext.md) — Child-friendly UX philosophy, dual-language model, and user journeys.
3. [`systemPatterns.md`](./systemPatterns.md) — Codebase patterns, state persistence, UI components, audio/animation rules.
4. [`techContext.md`](./techContext.md) — Stack versions, tooling, aliases, and lint/typecheck/test rules.
5. [`activeContext.md`](./activeContext.md) — Current work focus, recent changes, and immediate next steps.
6. [`progress.md`](./progress.md) — Implemented features vs placeholders and known technical debt.
7. [`decisions.md`](./decisions.md) — Chronological Architectural Decision Records (ADRs).

## Maintenance Rules

- **Keep it factual**: Only record verified file paths, symbol names, versions, and observed behavior.
- **Update on meaningful changes**: Whenever a feature, architectural pattern, store shape, or asset pipeline changes, update `activeContext.md`, `progress.md`, and (for architectural/UX choices) append an ADR to `decisions.md`.
- **Keep `AGENTS.md` lean**: `AGENTS.md` stays a concise entry point; detailed context lives here so always-on context stays small.

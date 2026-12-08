---
name: memory-bank-sync
description: >-
  Synchronizes the project memory bank (memory-bank/) with codebase reality before
  starting major work and after completing features, refactors, or architectural decisions.
  Use at session start for complex tasks or after meaningful edits.
---

# Memory Bank Synchronization

Keep Twinkle Star's `memory-bank/` accurate, concise, and strictly grounded in observed files and tool output.

## Before Starting Non-Trivial Work

1. Read `memory-bank/activeContext.md` and `memory-bank/progress.md` first.
2. Read `memory-bank/systemPatterns.md`, `memory-bank/productContext.md`, or `memory-bank/decisions.md` if the task touches architecture, state, language routing, or UX patterns.

## After Completing Meaningful Changes

1. **Update `memory-bank/activeContext.md`**:
   - Summarize what changed (exact file paths and key symbol names).
   - List any remaining placeholders, follow-ups, or active considerations.
2. **Update `memory-bank/progress.md`**:
   - Move newly implemented modules from "Placeholder / Pending" to "Completed & Working" when applicable.
3. **Append to `memory-bank/decisions.md`** (if a design/architecture choice was made):
   - Add an `ADR-NNN` entry with **Date**, **Context**, **Decision**, and **Consequences**.
4. **Accuracy Rule**:
   - Never record unverified assumptions, unrun check results, or placeholder guesses as facts.

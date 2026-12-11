---
name: kid-centric-psychology
description: >-
  Guides child-centered developmental UX, fine-motor ergonomics, trust-preserving
  undo/eraser mechanics, bounded autonomy, scaffolded challenge, and attention
  retention for early learners (ages 3-7) in Twinkle Star. Use when designing
  or updating interactive screens, drawing/tracing tools, error feedback, or
  reward loops.
---

# Kid-Centric Psychology & Engagement

Design every interactive feature in Twinkle Star around how young children (ages 3–7) actually think, feel, move their hands, and sustain focus—combining **fine-motor accommodation**, **psychological tool trust**, **Self-Determination Theory (SDT)**, and **Vygotsky's Zone of Proximal Development**.

## 1. Developmental Foundations (Quick Rules)

1. **Fine-Motor Safety**:
   - Young fingers overshoot tight targets and rest near canvas edges. Keep interactive targets generous (`>= 48–56dp` for actions; keep high-risk buttons separated from frequent taps like top color swatches).
   - Never require millimeter precision or forced unistroke ("never lift your finger") gestures when drawing multi-part Bengali or English letters.
2. **Tool Trust & Error Safety (Crucial for Drawing/Tracing)**:
   - **Accidental 1-Tap Wipeout Breaks Trust**: Losing multiple good strokes due to a stray tap triggers frustration and _learned helplessness_.
   - **Prefer Reversible, Partial Correction**: Always pair any canvas tool with an effortless **Undo Last Stroke** (`1`-tap step back) or **Partial Portion Eraser**, and separate/protect full-board **Clear All** with a deliberate visual gap, confirmation/long-press, or unmistakable icon cue.
   - **Preserve Partial On-Track Effort**: When a child is mid-letter (`অ`, `আ`, `ই`, `ক`), keep accurate partial strokes intact on finger lift rather than wiping good work. Reset only on clear off-path scribbles or failed explicit verification.
3. **Attention Retention Without Sensory Junk**:
   - **Action-Tied Motion > Flashing Distractions**: Anchor animations to the child's action (character encouragement, chalk emergence, synced letter sprite reward) rather than idle flashing elements that steal working memory.
   - **Active Agency Over Passive Watching**: Require touch, tracing, dragging, or speaking every few seconds with short, joyful micro-loops (`5–15s` per letter/step).
4. **Motivation & Reward Calibration (SDT + ZPD)**:
   - **Autonomy**: Offer bounded, visual choices (color swatches, jumping to any letter in the grid, switching curriculum language) without overwhelming open menus.
   - **Competence & Healthy Friction**: Do not auto-pass incomplete (`10–20%` missing) or wrong work—unearned wins erode frustration tolerance and curiosity. Keep ~80% mastery gates paired with encouraging, actionable mother-tongue audio hints.
   - **Relatedness**: Deliver guidance and retries through warm character tutors (Teddy, Baby Cow) in the child's mother tongue—never harsh red error dialogs.

## 2. Pre-Implementation Checklist

Before implementing or modifying any child-facing flow, read [child-ux-patterns.md](./references/child-ux-patterns.md) and verify:

1. Are destructive actions separated from frequent taps, and is partial progress reversible (`Undo` / partial erase / preserved partial strokes)?
2. Are hit targets tactile and forgiving for developing fingers?
3. Are visual/audio rewards proportional (milestone celebration vs. subtle tap SFX) so dopamine fatigue does not numb learning?
4. Do error states coach kindly in `motherTongue` without shaming or dead-ending the child?
5. Validate final changes with `npx tsc --noEmit` and `npx eslint <changed-files>`.

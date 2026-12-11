# Child UX & Attention Psychology Patterns

Evidence-backed behavioral patterns for designing trusted, high-retention educational experiences for ages 3–7 in **Twinkle Star**.

---

## 1. The Tool Trust Model (Eraser, Undo & Clear All)

| Pattern                                     | Fine-Motor & Cognitive Reality (Ages 3–7)                                                                | Psychological Impact                                                                                                                                  | Implementation Rule                                                                                                                                                                                    |
| :------------------------------------------ | :------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Raw 1-Tap Clear All** (near active tools) | High risk of stray thumb/finger hits when picking colors or leaning on the screen.                       | Erodes trust in app safety; causes sudden grief after multi-stroke effort on curved Bengali glyphs (`অ`, `ঈ`, `ক্ষ`).                                 | Never place an unguarded Clear All tightly beside top-hit palette targets without clear physical spacing or a distinct warning silhouette; prefer **Long-Press / 2-Step Gate** when placed near tools. |
| **Chunky Partial / Portion Eraser**         | Matches physical mental model (_"rub out just the bad line"_), though tiny tips cause scrubbing fatigue. | Builds trust ("my good part stays safe!") when eraser width matches brush size (`>= 20–28px`) and erases cleanly.                                     | If offering a canvas eraser brush, erase touched segments smoothly _under_ the stroke layer without harming the static letter stencil overlay.                                                         |
| **1-Tap Stroke Undo**                       | Lowest motor demand (`1` simple tap), zero scrubbing required.                                           | Highest psychological safety (Piaget: learning through fearless experimentation). Children willingly try harder shapes knowing mistakes undo cleanly. | Always expose a clear **Undo Last Stroke** control on multi-stroke canvases (`disabled` gracefully when empty).                                                                                        |

---

## 2. Attention Retention & Cognitive Load Limits

Young learners have limited working memory and brief orienting spans. Retain sustained engagement through **meaningful interaction**, not constant visual noise:

1. **Coherent Focal Anchor**: Keep one primary focal object per view (e.g., Target Letter + Drawing Slate; or Bear + Chalkboard + Reward Sprite). Avoid competing bouncing animations around the screen while the child concentrates on tracing.
2. **Short Feedback Latency (`< 100ms` tactile, `< 500ms` completion)**: Tap SFX (`triggerInteraction`), live 60fps Skia ink, and crisp press depth reassure children immediately that the app heard them.
3. **Variable Character Delights at Milestones**: Reserve big multi-sensory celebrations (reward sprite animations + paired audio, confetti, fanfare) for genuine mastery (~80% accurate completion or pronunciation success), using light tactile clicks for routine navigation.

---

## 3. Bounded Autonomy & Healthy Friction (ZPD + SDT)

1. **Bounded Choice Fuels Intrinsic Drive**:
   - Let kids pick brush color (4–6 curated cheerful colors), pick any starting letter from the 3-column grid, or explore freely between listening, speaking, and tracing.
   - Too many controls (sliders, font selectors, nested toolbars) overload working memory—keep choices visual, concrete, and immediate.
2. **Scaffolded Failure > Free Auto-Pass**:
   - Never lower accuracy thresholds so far that scribbles or `10–20%` incomplete letters pass automatically; cheap wins teach kids to game gestures instead of learning letter shapes.
   - Keep strokes intact while the child is on-track (`> 68%` fit), speak warm bilingual hints if strokes go clearly off-path, and let **Undo / Eraser** recover gracefully without feeling punished.

---

## 4. Bilingual Emotional Safety

- **Familiar Warmth for Instructions, Novelty for Targets**: Using `motherTongue` (`bn` by default) via a friendly character persona lowers anxiety when practicing new English or complex Bengali letter shapes.
- **Keep Spoken Prompts Crisp (`1–2` short clauses)**: Long sentences exceed toddler listening memory before they even lift a finger to draw.

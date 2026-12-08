# Kids UI Patterns & Tokens Reference

## Tactile Color & Shadow Pairing

- **Primary Playful Palette**:
  - Yellow: `#FFD13B` (Alphabets / Banner accents)
  - Sky Blue: `#0099FF` / `#E6F4FE` (Numbers / Active Pill)
  - Green: `#00B55B` (Drawing Fun)
  - Red: `#FF3333` (Poetry & Games)
  - Purple: `#A32CC4` (Word Explorer)
- **3D Shadow Calculation**: Use `adjustColor(color, 0.25)` (positive = darker in `src/utils/color.ts`) for bottom 3D lip/shadow.

## Card Image + Gradient Overlay Recipe

- Outer `Button3D`: `borderRadius={28}`, `depth={6}`, `padding: 6`.
- Inner `imageWrapper`: `borderRadius: 22` (concentric: `28 - 6`), `overflow: 'hidden'`, `flex: 1`, `width: '100%'`.
- `LinearGradient` anchored at `bottom: 0, left: 0, right: 0`:
  - `colors={['transparent', 'rgba(0, 0, 0, 0.28)', 'rgba(0, 0, 0, 0.68)', 'rgba(0, 0, 0, 0.88)']}`
  - `locations={[0, 0.35, 0.72, 1]}`
  - `paddingTop: 64` ensures zero hard line at the top edge of the scrim.

## Sliding Pill Indicator Recipe (Reanimated 4)

- Measure container width in `onLayout`, store `pillWidth` in state (for layout width) and `pillWidthShared` in `useSharedValue` (for UI-thread `translateX`).
- Animate `progress = useSharedValue(isSecond ? 1 : 0)` inside `useEffect` with `withSpring(..., { damping: 18, stiffness: 210, mass: 0.8 })`.
- Combine `StyleSheet.absoluteFill` directly in `style={[StyleSheet.absoluteFill, ...]}` rather than spreading `StyleSheet.absoluteFillObject`.

# Lava Room Visual Product Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Lava Room, a standalone full-screen cylindrical lava lamp product at `/?product=lava-room`.

**Architecture:** Keep Lava Room isolated under `src/lava`. `src/App.tsx` remains the existing Detroit techno visualizer, while `src/main.tsx` chooses between the existing app and Lava Room based on `product=lava-room`. The lava effect uses a new Three.js shader inspired by `thermal-fluid`, with two-color palettes, compact controls, and responsive CSS.

**Tech Stack:** Vite, React 18, TypeScript, Vitest, Testing Library, Three.js, CSS.

## Global Constraints

- First version uses only a cylindrical lamp body.
- The lava effect uses the existing `thermal-fluid` shader as the visual reference, but does not copy shader code.
- Each color combination contains exactly two user-facing colors.
- The default color pair is molten red and cyan-green.
- `/` keeps the existing Detroit techno visualizer.
- `/?product=lava-room` renders Lava Room.
- No music generation, Strudel controls, AI rewrite settings, audio reactivity, accounts, sharing, export, or marketing landing page.

---

## File Structure

- Create `src/lava/lavaPalettes.ts`: typed two-color palette definitions and default palette id.
- Create `src/lava/lavaShaders.ts`: new vertex and fragment shader sources for Lava Room.
- Create `src/lava/LavaLampStage.tsx`: Three.js renderer lifecycle and shader uniforms.
- Create `src/lava/LavaRoom.tsx`: product UI, control state, randomize, pause/resume.
- Create `src/lava/LavaRoom.test.tsx`: UI smoke tests and control behavior.
- Create `src/lava/lavaShaders.test.ts`: shader and palette guardrails.
- Modify `src/main.tsx`: URL-level product switch.
- Modify `src/styles.css`: Lava Room layout, controls, responsive states, focus, reduced motion.

## Task 1: Palette And Shader Guardrails

**Files:**
- Create: `src/lava/lavaPalettes.ts`
- Create: `src/lava/lavaShaders.ts`
- Test: `src/lava/lavaShaders.test.ts`

**Interfaces:**
- Produces: `DEFAULT_LAVA_PALETTE_ID`, `LAVA_PALETTES`, `LAVA_PALETTE_BY_ID`, `type LavaPaletteId`
- Produces: `lavaVertexShader`, `lavaFragmentShader`

- [ ] **Step 1: Write failing shader and palette tests**

```ts
import { describe, expect, it } from 'vitest';
import { fragmentShaders } from '../visuals/shaders';
import { DEFAULT_LAVA_PALETTE_ID, LAVA_PALETTES } from './lavaPalettes';
import { lavaFragmentShader } from './lavaShaders';

describe('lava room palettes and shader', () => {
  it('uses molten red and cyan-green as the default two-color pair', () => {
    const defaultPalette = LAVA_PALETTES.find((palette) => palette.id === DEFAULT_LAVA_PALETTE_ID);
    expect(defaultPalette?.colors).toEqual(['#ff1f12', '#00d1b8']);
  });

  it('keeps every user-facing palette to exactly two colors', () => {
    expect(LAVA_PALETTES.length).toBeGreaterThan(1);
    for (const palette of LAVA_PALETTES) {
      expect(palette.colors).toHaveLength(2);
    }
  });

  it('exports a lava room shader distinct from thermal fluid', () => {
    expect(lavaFragmentShader).toContain('uPrimaryColor');
    expect(lavaFragmentShader).toContain('uSecondaryColor');
    expect(lavaFragmentShader).toContain('cylinderMask');
    expect(lavaFragmentShader).not.toBe(fragmentShaders['thermal-fluid']);
  });
});
```

- [ ] **Step 2: Run red test**

Run: `npm test -- src/lava/lavaShaders.test.ts`

Expected: FAIL because `src/lava` modules do not exist.

- [ ] **Step 3: Implement palettes and shader exports**

Create typed palette data with exactly two colors per palette and a fragment shader that declares `uPrimaryColor`, `uSecondaryColor`, and `cylinderMask`.

- [ ] **Step 4: Run green test**

Run: `npm test -- src/lava/lavaShaders.test.ts`

Expected: PASS.

## Task 2: Lava Room UI And Stage

**Files:**
- Create: `src/lava/LavaRoom.tsx`
- Create: `src/lava/LavaLampStage.tsx`
- Test: `src/lava/LavaRoom.test.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: palette and shader exports from Task 1.
- Produces: `LavaRoom` React component.

- [ ] **Step 1: Write failing UI tests**

Cover:
- Lava Room renders a labeled `Cylindrical lava lamp visual stage`.
- The color pair control defaults to molten red/cyan-green.
- Speed, viscosity, and glow controls update values.
- Randomize keeps values in valid ranges.
- Pause toggles between pause and resume.

- [ ] **Step 2: Run red test**

Run: `npm test -- src/lava/LavaRoom.test.tsx`

Expected: FAIL because components do not exist.

- [ ] **Step 3: Implement stage and UI**

Use Three.js lifecycle patterns from `VisualStage`, but use new Lava Room shader/uniforms and independent controls.

- [ ] **Step 4: Add CSS**

Add full-screen cylindrical lamp layout, compact bottom controls, visible focus, mobile behavior, and reduced-motion adjustments.

- [ ] **Step 5: Run green test**

Run: `npm test -- src/lava/LavaRoom.test.tsx`

Expected: PASS.

## Task 3: Product Entry Switch

**Files:**
- Modify: `src/main.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: `LavaRoom` from Task 2.

- [ ] **Step 1: Write failing app entry test**

Add a test that sets `window.history` to `/?product=lava-room`, renders `App` or the entry chooser if extracted, and expects Lava Room content without Strudel controls.

- [ ] **Step 2: Run red test**

Run: `npm test -- src/App.test.tsx src/lava/LavaRoom.test.tsx`

Expected: FAIL because the product switch is not wired.

- [ ] **Step 3: Implement URL switch**

Keep `/` unchanged. Render Lava Room when `new URLSearchParams(window.location.search).get('product') === 'lava-room'`.

- [ ] **Step 4: Run green test**

Run: `npm test -- src/App.test.tsx src/lava/LavaRoom.test.tsx`

Expected: PASS.

## Task 4: Full Verification

**Files:**
- Verify only.

- [ ] **Step 1: Run focused tests**

Run: `npm test -- src/lava/lavaShaders.test.ts src/lava/LavaRoom.test.tsx src/App.test.tsx`

Expected: PASS.

- [ ] **Step 2: Run full tests**

Run: `npm test`

Expected: PASS.

- [ ] **Step 3: Run production build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 4: Start local dev server**

Run: `npm run dev -- --host 127.0.0.1`

Open: `http://127.0.0.1:5173/?product=lava-room`

- [ ] **Step 5: Browser check**

Confirm desktop and mobile viewports load nonblank canvas, controls do not overlap the lamp, and `/` still shows the existing visualizer.

## Self-Review

- Spec coverage: cylindrical body, `thermal-fluid` visual reference, two-color default, product switch, accessibility, responsive controls, and verification are covered.
- Placeholder scan: no TBD/TODO placeholders remain.
- Type consistency: palette and component names are consistent across tasks.

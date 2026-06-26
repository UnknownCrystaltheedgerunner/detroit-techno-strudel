# Thermal Fluid Only Visual Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove `assembly-ghost` and `signal-organism` so only the lava-like `thermal-fluid` visual mode remains in both active project versions.

**Architecture:** Apply the same source cleanup in the current workspace and the MIDI.js Soundfont trial worktree. The visual mode type becomes a single literal, the controls no longer offer alternate visual choices, and tests stop selecting removed modes.

**Tech Stack:** Vite, React 18, TypeScript, Vitest, Three.js shader rendering.

## Global Constraints

- Apply the same cleanup to `/Users/shengchangmao/Documents/musicvisual`.
- Apply the same cleanup to `/private/tmp/musicvisual-midi-js-soundfont-local-trial`.
- The only remaining visual mode is `thermal-fluid` / `Thermal Fluid`.
- Remove `assembly-ghost` / `Assembly Ghost` from code, UI, and tests.
- Remove `signal-organism` / `Signal Organism` from code, UI, and tests.
- Do not change the Thermal Fluid shader appearance.
- Do not remove music generation, Strudel, or MIDI.js Soundfont audition features.
- Do not rework generated music rules beyond using the remaining visual mode.
- Do not revert unrelated user changes in the current workspace.

---

## File Structure

- Modify `src/types/music.ts`: narrow `VisualModeId`.
- Modify `src/visuals/shaders.ts`: keep only the `thermal-fluid` fragment shader.
- Modify `src/visuals/VisualStage.tsx`: keep only the Thermal Fluid label.
- Modify `src/ui/Controls.tsx`: remove alternate visual mode `<option>` elements.
- Modify `src/App.test.tsx`: stop selecting `signal-organism`; assert Thermal Fluid remains.
- Modify `src/music/generators.test.ts`: replace removed mode inputs with `thermal-fluid`.
- Modify the same files in both active worktrees where present.

---

### Task 1: Current Workspace Visual Cleanup

**Files:**
- Modify: `/Users/shengchangmao/Documents/musicvisual/src/types/music.ts`
- Modify: `/Users/shengchangmao/Documents/musicvisual/src/visuals/shaders.ts`
- Modify: `/Users/shengchangmao/Documents/musicvisual/src/visuals/VisualStage.tsx`
- Modify: `/Users/shengchangmao/Documents/musicvisual/src/ui/Controls.tsx`
- Modify: `/Users/shengchangmao/Documents/musicvisual/src/App.test.tsx`
- Modify: `/Users/shengchangmao/Documents/musicvisual/src/music/generators.test.ts`

**Interfaces:**
- Produces: `VisualModeId = 'thermal-fluid'`
- Produces: `fragmentShaders` with only `thermal-fluid`
- Produces: controls with one visual option, `Thermal Fluid`

- [ ] **Step 1: Update tests to describe the remaining behavior**

Change `/Users/shengchangmao/Documents/musicvisual/src/App.test.tsx` test `generates code and switches visual modes` to:

```tsx
  it('generates code and keeps the Thermal Fluid visual mode', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Generate' }));
    expect((screen.getByLabelText('Strudel code') as HTMLTextAreaElement).value).toContain('arrangement: 45s');
    expect(screen.getByLabelText('Thermal Fluid visual stage')).toBeInTheDocument();
    expect(screen.getByLabelText('Visual mode')).toHaveDisplayValue('Thermal Fluid');
  });
```

In `/Users/shengchangmao/Documents/musicvisual/src/music/generators.test.ts`, replace every test input using `visualMode: 'assembly-ghost'` or `visualMode: 'signal-organism'` with `visualMode: 'thermal-fluid'`.

- [ ] **Step 2: Run tests and verify they fail before implementation**

Run:

```bash
npm test -- src/App.test.tsx src/music/generators.test.ts
```

Expected: FAIL because source still exposes removed visual modes or tests no longer match current UI assumptions.

- [ ] **Step 3: Narrow the visual type**

Change `/Users/shengchangmao/Documents/musicvisual/src/types/music.ts`:

```ts
export type VisualModeId = 'thermal-fluid';
```

- [ ] **Step 4: Remove unused shaders**

Change `/Users/shengchangmao/Documents/musicvisual/src/visuals/shaders.ts` so `fragmentShaders` contains only the existing `thermal-fluid` shader entry. Keep `vertexShader` unchanged. Delete the `assembly-ghost` and `signal-organism` shader string entries.

- [ ] **Step 5: Remove unused labels**

Change `/Users/shengchangmao/Documents/musicvisual/src/visuals/VisualStage.tsx` labels to:

```ts
const labels: Record<VisualModeId, string> = {
  'thermal-fluid': 'Thermal Fluid',
};
```

- [ ] **Step 6: Remove unused visual options**

Change `/Users/shengchangmao/Documents/musicvisual/src/ui/Controls.tsx` visual select to keep only:

```tsx
          <option value="thermal-fluid">Thermal Fluid</option>
```

- [ ] **Step 7: Verify current workspace**

Run:

```bash
npm test -- src/App.test.tsx src/visuals/VisualStage.test.tsx src/visuals/shaders.test.ts src/music/generators.test.ts
npm test
npm run build
rg "assembly-ghost|signal-organism" src
```

Expected: tests and build PASS; final `rg` exits 1 with no source matches.

- [ ] **Step 8: Commit current workspace cleanup only**

Stage only files touched by this task:

```bash
git add src/types/music.ts src/visuals/shaders.ts src/visuals/VisualStage.tsx src/ui/Controls.tsx src/App.test.tsx src/music/generators.test.ts
git commit -m "feat: keep only Thermal Fluid visual mode"
```

---

### Task 2: MIDI.js Soundfont Worktree Visual Cleanup

**Files:**
- Modify: `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/types/music.ts`
- Modify: `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/visuals/shaders.ts`
- Modify: `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/visuals/VisualStage.tsx`
- Modify: `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/ui/Controls.tsx`
- Modify: `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/App.test.tsx`
- Modify: `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/music/generators.test.ts`

**Interfaces:**
- Produces: MIDI.js trial branch with the same single visual mode behavior.
- Preserves: MIDI.js Soundfont audition components and parser fixes.

- [ ] **Step 1: Apply the same test edits in the MIDI.js worktree**

In `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/App.test.tsx`, use this test body:

```tsx
  it('generates code and keeps the Thermal Fluid visual mode', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Generate' }));
    expect((screen.getByLabelText('Strudel code') as HTMLTextAreaElement).value).toContain('arrangement: 45s');
    expect(screen.getByLabelText('Thermal Fluid visual stage')).toBeInTheDocument();
    expect(screen.getByLabelText('Visual mode')).toHaveDisplayValue('Thermal Fluid');
  });
```

In `/private/tmp/musicvisual-midi-js-soundfont-local-trial/src/music/generators.test.ts`, replace every `visualMode: 'assembly-ghost'` or `visualMode: 'signal-organism'` with `visualMode: 'thermal-fluid'`.

- [ ] **Step 2: Run tests and verify they fail before implementation**

Run:

```bash
npm test -- src/App.test.tsx src/music/generators.test.ts
```

Expected: FAIL because source still exposes removed visual modes or tests no longer match current UI assumptions.

- [ ] **Step 3: Apply the same source cleanup**

Make the same source edits as Task 1:

```ts
export type VisualModeId = 'thermal-fluid';
```

Keep only `fragmentShaders['thermal-fluid']`.

Keep only this label map:

```ts
const labels: Record<VisualModeId, string> = {
  'thermal-fluid': 'Thermal Fluid',
};
```

Keep only this visual select option:

```tsx
          <option value="thermal-fluid">Thermal Fluid</option>
```

- [ ] **Step 4: Verify MIDI.js worktree**

Run:

```bash
npm test -- src/App.test.tsx src/visuals/VisualStage.test.tsx src/visuals/shaders.test.ts src/music/generators.test.ts
npm test
npm run build
rg "assembly-ghost|signal-organism" src
```

Expected: tests and build PASS; final `rg` exits 1 with no source matches.

- [ ] **Step 5: Commit MIDI.js worktree cleanup**

Stage only files touched by this task:

```bash
git add src/types/music.ts src/visuals/shaders.ts src/visuals/VisualStage.tsx src/ui/Controls.tsx src/App.test.tsx src/music/generators.test.ts
git commit -m "feat: keep only Thermal Fluid visual mode"
```

---

### Task 3: Cross-Worktree Final Check

**Files:**
- No new files expected.

**Interfaces:**
- Verifies both active versions no longer expose removed visual modes.

- [ ] **Step 1: Confirm source cleanup in current workspace**

Run:

```bash
rg "assembly-ghost|signal-organism" src
```

Expected: no output, exit code 1.

- [ ] **Step 2: Confirm source cleanup in MIDI.js worktree**

Run:

```bash
rg "assembly-ghost|signal-organism" src
```

from `/private/tmp/musicvisual-midi-js-soundfont-local-trial`.

Expected: no output, exit code 1.

- [ ] **Step 3: Report remaining historical docs references**

Run:

```bash
rg "assembly-ghost|signal-organism" docs
```

Expected: matches may remain in historical specs/plans only. Do not edit historical docs unless the user asks.

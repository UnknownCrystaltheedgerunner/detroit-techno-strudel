# Thermal Fluid Only Visual Mode Design

## Goal

Remove the two non-lava visual modes from the app and keep only the lava-like Thermal Fluid visual mode.

## Scope

Apply the same cleanup to both active versions of the project:

- Current workspace: `/Users/shengchangmao/Documents/musicvisual`
- MIDI.js Soundfont trial worktree: `/private/tmp/musicvisual-midi-js-soundfont-local-trial`

The only remaining visual mode is:

- `thermal-fluid` / `Thermal Fluid`

Remove these visual modes from code, UI, and tests:

- `assembly-ghost` / `Assembly Ghost`
- `signal-organism` / `Signal Organism`

## Behavior

The visual stage should always render the Thermal Fluid shader. The app should no longer offer alternate visual mode choices in the controls. Any generated music metadata that needs a visual mode should use `thermal-fluid`.

## Code Changes

Expected cleanup:

- Narrow `VisualModeId` to only `'thermal-fluid'`.
- Remove the two unused fragment shaders from `src/visuals/shaders.ts`.
- Remove alternate visual mode labels from `src/visuals/VisualStage.tsx`.
- Remove alternate visual mode options from `src/ui/Controls.tsx`.
- Update app tests that previously selected `signal-organism` or used `assembly-ghost`.
- Keep the Thermal Fluid shader test.

## Out of Scope

- Changing the Thermal Fluid shader appearance.
- Removing music generation, Strudel, or MIDI.js Soundfont audition features.
- Reworking generated music rules beyond using the remaining visual mode.

## Verification

For each active worktree:

- Run the relevant visual/app tests.
- Run the full test suite if local dependencies are available.
- Run the production build if feasible.
- Confirm no source references remain for `assembly-ghost` or `signal-organism` outside historical docs.

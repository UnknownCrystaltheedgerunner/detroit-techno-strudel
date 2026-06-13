# Detroit Techno Strudel Visualizer Design

## Goal

Build a browser-based audiovisual generator for short Detroit Techno pieces. The first screen is the actual instrument: a large visual stage, a Strudel-powered code console, and controls for generating or loading 45-second works.

The first version will use Strudel directly for music playback and editing. Music generation will be local and rule-based, with templates as an alternate starting point. The architecture must leave a clean path for a later AI code generation or AI rewrite mode.

## Core Experience

The user lands on a visual stage, chooses a visual mode, and chooses one of two music modes:

- Automatic generation: create a new Detroit Techno Strudel sketch from rules.
- Template variation: load a curated Detroit Techno sketch and optionally apply small variations.

Both modes write editable Strudel code into the same console. The user can run, stop, edit, regenerate, and switch visual modes. The page prioritizes live performance and exploration over exporting. Audio/video export is out of scope for the first version.

## Music Direction

Generated pieces should be complete 45-second miniatures rather than endless loops. They should retain a live-coding feel while having a short arrangement arc:

- 0-8s: intro with pulse, low-frequency pressure, sparse noise or hats.
- 8-18s: groove with kick, bassline, and hats established.
- 18-30s: peak with stabs, syncopation, acid-leaning or metallic motifs.
- 30-38s: break with kick removal, filtering, or reduced density.
- 38-45s: outro with decay, density reduction, hard cut, or reverb tail.

Detroit Techno traits to encode in the generator:

- Tight kick-forward rhythm.
- Repetitive but evolving bass or synth motifs.
- Mechanical syncopation.
- Sparse melodic stabs.
- Parameter motion through filters, decay, room, delay, or density.
- Hypnotic repetition with controlled variation.

## Visual Direction

The visuals should feel like experimental stage imagery rather than retro UI. Detroit Techno is the musical root, but the image language should be forward-looking, physical, and strange.

Initial visual modes:

- Thermal Fluid: thermal-imaging color fields, liquid heat maps, flow noise, and temperature-like blooms. Low frequencies push broad heat waves; high frequencies add granular shimmer.
- Assembly Ghost: abstract machine and city skeletons assemble and dissolve on the beat. It should feel like industrial memory or an autonomous structure rebuilding itself.
- Signal Organism: a hybrid of electronic signal and living tissue. Pulses travel through fibrous paths; motifs cause growth, contraction, and branching.

The user can choose a visual mode on entry and switch modes during playback.

## Architecture

Use a small Vite + React + TypeScript application.

Primary layers:

- Generation Layer: produces Strudel code and metadata for a 45-second piece.
- Strudel Layer: embeds Strudel via the official REPL/embed package and owns play, stop, and code editing.
- Timeline Layer: tracks duration, current time, BPM, section, energy, and playback state.
- Visual Layer: renders the selected visual mode from timeline and audio-derived state.
- UI Layer: exposes mode selection, generate/template controls, playback controls, and the Strudel console.

## Strudel Integration

Use the official Strudel web component package as the first integration path. The generator writes code into the embedded Strudel editor. This keeps the first version close to Strudel's existing runtime and reduces custom audio-engine risk.

If the embedded component limits state access, the app should still treat Strudel code as the source of truth and keep visual timing in the app timeline. Deeper Strudel runtime integration can be added later if needed.

## Generation Interfaces

The first version should define stable generator interfaces before implementing specific generators:

```ts
export interface GenerationInput {
  seed: string;
  bpm: number;
  visualMode: VisualModeId;
  intensity: number;
  templateId?: string;
}

export interface GeneratedPiece {
  id: string;
  title: string;
  durationSeconds: 45;
  bpm: number;
  strudelCode: string;
  sections: ArrangementSection[];
  visualHints: VisualHint[];
}

export interface MusicGenerator {
  generate(input: GenerationInput): Promise<GeneratedPiece>;
}
```

First-version implementations:

- RuleBasedDetroitGenerator: creates fresh Strudel code from rhythm, bassline, stab, and arrangement rules.
- TemplateVariantGenerator: loads curated sketches and applies small parameter or pattern variations.

Future implementation:

- AIRewriteGenerator or AIGenerator: uses prompts or user text to generate or rewrite Strudel code while returning the same `GeneratedPiece` shape.

## Visual Data Flow

The visual system should not depend on parsing every Strudel event in the first version. It reads:

- Timeline section.
- Current playback time.
- BPM and beat phase.
- Energy curve.
- Generated visual hints.
- Optional browser audio analysis if available.

This makes the visuals reliable even if Strudel code changes. Later versions can add deeper Strudel event hooks.

## UI Layout

The screen should be stage-first:

- Full-window visual canvas as the dominant surface.
- Compact top or side controls for visual mode, music mode, generate, template, play, and stop.
- Strudel console as a lower or side overlay that can expand, collapse, and remain editable.
- No marketing hero page.
- No instructional card-heavy layout.

The interface should feel like an instrument, not a documentation page.

## Out of Scope for Version 1

- Audio export.
- Video export.
- User accounts.
- Cloud storage.
- Full AI generation.
- Full arrangement timeline editor.
- Precise Strudel event extraction.

## Testing and Verification

Minimum verification:

- App builds successfully.
- The main page loads without runtime errors.
- The Strudel editor appears and can receive generated code.
- Generate mode and template mode both populate code.
- Playback controls are wired to the Strudel component as far as the chosen API allows.
- All three visual modes render nonblank animated visuals.
- The 45-second timeline advances and section labels change at the expected times.
- Desktop and mobile layouts do not overlap critical controls.

## Implementation Decisions

- The first visual renderer will use Three.js with shader-driven full-screen visuals. This best matches the desired forward-looking stage aesthetic.
- On mobile, the Strudel console starts collapsed and can be expanded from a fixed control.
- Initial templates:
  - Warehouse Vector: kick-forward, metallic, peak-time warehouse pressure.
  - Subsurface Relay: deeper bass pulse, sparse stabs, hypnotic motion.
  - Acid Memory: restrained acid motif with filtered movement and clipped machine funk.
  - Minimal Pressure: reduced drum density, strong negative space, tense pulse.

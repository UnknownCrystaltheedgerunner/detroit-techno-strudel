# MIDI.js Soundfont Local Trial Design

## Goal

Add a small local trial of MIDI.js Soundfonts so the app can test richer synth and instrument tones without replacing the current Strudel visualizer. The trial should answer one question: do browser-loadable SoundFont samples improve the musical feel enough to justify a larger synth-plus-visual redesign?

## Scope

Use the MIDI.js Soundfonts repository as the source and start with the FluidR3_GM set because its CC-BY 3.0 license is simpler than CC-BY-SA sources. Download only a focused subset of instruments into the project instead of vendoring the full soundfont collection.

Initial instrument candidates:

- `synth_bass_1`
- `synth_bass_2`
- `lead_1_square`
- `lead_2_sawtooth`
- `pad_2_warm`
- `fx_3_crystal`
- `electric_piano_1`
- `synth_drum`

The exact downloaded files should match the naming and format available in the upstream FluidR3_GM browser soundfont build.

## Local Assets

Place downloaded files under:

```text
public/samples/midi-js-soundfonts/FluidR3_GM/
```

Add a local attribution file next to the assets:

```text
public/samples/midi-js-soundfonts/ATTRIBUTION.md
```

The attribution must identify MIDI.js Soundfonts, FluidR3_GM, the upstream repository URL, and the CC-BY 3.0 license requirement.

## Playback Trial

Keep Strudel as the existing music system for this experiment. Add a separate lightweight SoundFont playback layer that can:

- Load one local MIDI.js soundfont instrument file.
- Trigger a few test notes through Web Audio.
- Expose enough state for the visual layer to react to note-on activity.
- Fail gracefully if an instrument file cannot be loaded.

The trial does not need a full sequencer, MIDI input, export, or deep Strudel integration.

## UI

Add a compact soundfont audition control to the existing app shell. It should not replace the current generate/play workflow. The control should let the user select an instrument and trigger a short phrase or note test.

The UI should feel like part of the existing instrument surface: small, performance-oriented, and overlaid on the visual stage.

## Data Flow

The soundfont layer owns asset loading and note triggering. The app owns the selected instrument and exposes note activity to visuals.

```text
UI control -> selected instrument -> soundfont loader -> Web Audio playback
                                              |
                                              v
                                      visual note pulse
```

## Error Handling

If a soundfont file fails to load, show a concise status in the audition control and keep the rest of the app usable. Do not block Strudel playback or visual rendering.

## Testing and Verification

Minimum verification:

- The app builds successfully.
- The downloaded soundfont files exist locally.
- The attribution file is present.
- The audition control renders without breaking the existing controls.
- At least one instrument can be loaded and triggered from the browser.
- Missing or failed soundfont loads produce a visible non-fatal status.
- Existing Strudel generation and playback controls remain available.

## Out of Scope

- Downloading the full MIDI.js Soundfonts repository.
- Replacing Strudel.
- Full MIDI file playback.
- Browser MIDI controller support.
- Saving user presets.
- Audio or video export.

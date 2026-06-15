# Built-In Techno Kit and Mac App Design

## Goal

Upgrade the project from a browser Strudel sketch generator with thin default sounds into a self-contained techno instrument. The app will ship with a curated Detroit and industrial techno sample kit, use that kit from generated Strudel code, and keep a clean path toward a standalone Mac app.

The sound direction is Detroit 909 pressure plus industrial club weight: dry, fast, mechanical 909 drive with heavier rumble, distortion, metallic percussion, and dark room pressure.

## Product Direction

The user should not need to find, download, or connect sample packs before the app sounds good. The first playable experience should already feel like a tuned instrument.

The app will keep Strudel as the first music runtime. Strudel remains valuable for pattern language, live editing, and fast generation. The upgrade is the sound source and the vocabulary used by the generators.

## Built-In Techno Kit v1

The first internal kit should be small, curated, and role-based. Target size is 40-80 samples, enough to make the generator sound materially better without creating a large asset-management project.

Sample roles:

- `kicks`: dry 909, hard 909, distorted kick, short punch kick.
- `rumbles`: tuned low rumble, kick-tail rumble, sub drone.
- `hats`: tight closed hat, metallic closed hat, open hat, ride.
- `snaresClaps`: dry clap, industrial clap, rim, short snare.
- `percussion`: metal hit, machine tick, noise shot, syncopated accent.
- `stabs`: minor chord stab, atonal stab, filtered stab, alarm or bell hit.
- `fx`: riser, impact, noise sweep, short reverb hit.

The kit should favor fewer strong sounds over many weak choices. Every sample included in v1 should be useful in generated pieces without extra user editing.

## Licensing and Source Strategy

Because the kit will be bundled and redistributed with the app, samples must be safe to redistribute. General "free sample pack" licenses are not enough unless they explicitly permit redistribution of the raw sample files inside software.

Allowed source paths:

- Self-generated samples made with local synthesis and processing.
- CC0 or public-domain samples with recorded attribution metadata.
- Samples with explicit licenses permitting redistribution inside a software application.

Rejected source paths:

- Free sample packs that only allow use in music productions.
- Packs that prohibit resale, repackaging, or redistribution of raw samples.
- Links to remote sample packs as the primary app experience.

The implementation should keep a `samples/techno-kit/README.md` or manifest field with source and license notes for every included sample.

## File and Manifest Shape

The sample kit should live under a stable public asset path so both the browser build and later Mac app can serve it consistently.

Expected layout:

```text
public/
  samples/
    techno-kit/
      strudel.json
      manifest.json
      kicks/
      rumbles/
      hats/
      snares-claps/
      percussion/
      stabs/
      fx/
```

`strudel.json` is the map Strudel can load from generated code. `manifest.json` is the app's richer metadata source, including role, intensity, tonal center where relevant, license, and tags such as `dry`, `distorted`, `metallic`, `dark`, `peak`, or `break`.

Generated Strudel code should load the local map:

```js
samples('/samples/techno-kit/strudel.json')
```

Generated patterns should use semantic sample names such as `kick_hard`, `hat_metal`, `rumble_c`, `stab_dark`, and `clap_industrial` rather than default `bd`, `hh`, `sn`, and `cp`.

## Generator Changes

The generator should move from instrument-name randomness to role-aware arrangement.

Arrangement behavior:

- Intro: kick ghost, low rumble, sparse metal ticks, minimal hats.
- Groove: dry or hard kick, hat grid, rim or snare fracture.
- Peak: hard or distorted kick, ride pressure, industrial clap, stab or alarm accent.
- Break: remove kick, retain rumble, filter motion, noise, and room pressure.
- Return: hard kick return with short stab, alarm hit, or metallic accent.

The generator should choose sounds by role and energy, not by raw sample name. This keeps future sample-kit expansion from forcing generator rewrites.

Suggested app-side abstraction:

```ts
interface SampleRoleChoice {
  role: string;
  preferredTags: string[];
  section: 'intro' | 'groove' | 'peak' | 'break' | 'outro';
  intensity: number;
}
```

The generated Strudel remains editable by the user. Comments should still explain musical roles, but they should refer to the built-in kit instead of the default Dirt sample library.

## Templates

Existing templates should be rewritten to use the built-in kit. The first four template personalities should become:

- Dry Machine Pressure: Detroit 909 drive, minimal rumble, fast hats.
- Black Room Rumble: heavier industrial low end and denser ride pressure.
- Metallic Return: syncopated percussion, alarm stabs, hard return after break.
- Substructure Break: deep rumble, sparse kick, larger negative space.

Each template should still produce a 45-second miniature with the current app timeline.

## Strudel Runtime Decision

Strudel remains the music runtime for this phase. The project should not rewrite the audio engine until there is clear evidence that Strudel cannot support the desired sample loading, timing, or app packaging.

The implementation should keep the Strudel layer isolated behind the existing `StrudelConsole` boundary. If a later native audio engine is needed, it should replace that layer without changing the visual layer or generator interfaces.

## Mac App Direction

The standalone Mac app should bundle the same built browser app and sample assets. The app must work offline and should not depend on GitHub-hosted sample libraries for the core sound.

Recommended first packaging path: Electron.

Reasons:

- Current app is Vite, React, Strudel, and WebAudio-friendly.
- Local assets and app-bundled files are straightforward.
- Future file import, export, and local project saving are easier.
- Browser behavior is predictable for Strudel's web component.

Tauri remains a possible later optimization if app size becomes a major issue, but Electron is the lower-risk first path.

## Out of Scope

- Full sample browser.
- User sample import.
- Audio export.
- Video export.
- Replacing Strudel with a custom audio engine.
- Large commercial-grade sample library.
- Remote sample-pack marketplace or downloader.

## Testing and Verification

Minimum verification for the sample-kit phase:

- App builds successfully.
- Tests pass.
- Generated Strudel code references `/samples/techno-kit/strudel.json`.
- Generated code does not depend on `github:tidalcycles/dirt-samples`.
- The app can load the local sample map in the browser.
- Generate, template, play, and stop still work.
- The 45-second timeline still advances and stops playback.
- Existing visuals remain nonblank and responsive.

Minimum verification for the Mac app phase:

- The packaged app launches on macOS.
- The app can play built-in samples while offline.
- Sample asset paths resolve inside the packaged app.
- App controls remain usable at the default Mac window size.

## Open Implementation Notes

The implementation plan should start with a minimal kit and manifest, then update generator code and templates. The Mac packaging work should come after local browser playback is verified with the built-in sample map.

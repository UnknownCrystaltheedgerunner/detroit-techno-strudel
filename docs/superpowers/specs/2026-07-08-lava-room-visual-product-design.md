# Lava Room Visual Product Design

## Goal

Create a new standalone visual product called Lava Room: a full-screen digital lava lamp webpage inspired by the existing thermal fluid visual language, without copying the current shader implementation or extending the Detroit techno music generator.

## Product Shape

Lava Room is a pure visual experience. The first screen is the product: an animated full-viewport lava lamp with slow rising wax forms, soft fusion between blobs, glassy depth, white-hot inner highlights, and a dark ambient room around it.

The page should feel like a controllable ambient object rather than a landing page. It should not include music generation, Strudel controls, AI rewrite settings, or explanatory marketing sections.

## Visual Direction

Use the existing Thermal Fluid mode only as a reference for mood:

- Deep near-black field.
- Hot molten cores.
- Teal or cool shadow contrast.
- Blooming transitions between cold, warm, and white-hot zones.
- Slow organic motion.

The new implementation should have its own composition:

- A central vertical glass lamp silhouette or vessel area.
- Wax-like metaball forms that drift upward and merge.
- A subtle glass rim, internal haze, and base glow.
- Controls that sit quietly over the scene without becoming the main subject.

## Interaction

The default experience should run immediately on load.

Controls:

- Theme: choose between a small set of color palettes.
- Speed: adjust animation speed.
- Viscosity: adjust blob softness and merging behavior.
- Glow: adjust bloom intensity.
- Pause or resume.
- Randomize: generate a new lamp mood from the existing control ranges.

Controls should be compact, visible, and usable on desktop and mobile. The page should remain visually satisfying even if the user never touches the controls.

## Architecture

Keep Lava Room isolated from the existing music visualizer surface.

Expected code boundaries:

- `src/lava/LavaRoom.tsx`: top-level product experience and control state.
- `src/lava/LavaLampStage.tsx`: Three.js mount, renderer lifecycle, uniforms, resize handling.
- `src/lava/lavaShaders.ts`: new shader source for the lamp effect.
- `src/lava/lavaPalettes.ts`: typed palette/control presets.
- `src/lava/LavaRoom.test.tsx`: UI smoke coverage.
- `src/lava/lavaShaders.test.ts`: guardrails for shader source and palette coverage.

The existing `src/visuals` Thermal Fluid code should stay in place for the current music app unless the implementation intentionally adds a route or entry toggle.

## Entry Strategy

Use a URL-level product switch so the new product can coexist with the current app:

- `/` keeps the existing Detroit techno visualizer.
- `/?product=lava-room` renders Lava Room.

This avoids removing existing functionality and keeps the new product easy to open during development. A future router can replace this switch if the app grows.

## Accessibility And Responsiveness

- The canvas host should have an accessible label.
- Icon or compact controls need readable labels or titles.
- Buttons and form controls need visible focus states.
- Respect reduced motion by lowering animation speed and intensity rather than leaving a blank screen.
- Mobile layout should keep the lamp as the dominant surface and place controls in a bottom sheet or compact bottom bar.

## Testing

Automated checks:

- Lava Room renders its labeled visual stage.
- Main controls render with expected labels and update state.
- Randomize keeps values inside valid ranges.
- Shader source exports a lava-room fragment shader distinct from the existing thermal-fluid shader.
- Palette definitions include all themes exposed by the UI.

Manual checks:

- Production build succeeds.
- Local page opens at `/?product=lava-room`.
- Canvas is nonblank on desktop and mobile.
- Controls do not overlap or obscure the lamp.
- Reduced-motion mode remains usable.

## Out Of Scope

- Replacing the existing Detroit techno visualizer.
- Adding audio reactivity.
- Adding user accounts, saving, sharing, or export.
- Copying the existing thermal-fluid shader code.
- Building a marketing landing page.

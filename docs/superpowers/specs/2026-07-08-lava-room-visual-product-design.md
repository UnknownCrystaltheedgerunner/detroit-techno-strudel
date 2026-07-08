# Lava Room Visual Product Design

## Goal

Create a new standalone visual product called Lava Room: a full-screen digital lava lamp webpage inspired by the existing thermal fluid visual language, without copying the current shader implementation or extending the Detroit techno music generator.

## Product Shape

Lava Room is a pure visual experience. The first screen is the product: an animated full-viewport cylindrical lava lamp with slow rising wax forms, soft fusion between blobs, glassy depth, white-hot inner highlights, and a dark ambient room around it.

The page should feel like a controllable ambient object rather than a landing page. It should not include music generation, Strudel controls, AI rewrite settings, or explanatory marketing sections.

The first version uses only a cylindrical lamp body. Other vessel shapes are explicitly future work.

## Visual Direction

Use the existing `thermal-fluid` shader as the primary visual reference for the lava effect:

- Deep near-black field.
- Hot molten cores that push from ember into white-hot highlights.
- Teal or cool shadow contrast around the hot areas.
- Blooming transitions between cold, warm, and white-hot zones.
- Slow organic motion built from layered fluid-like fields.
- Heat pressure that feels dense and liquid instead of bubbly or cartoon-like.

Color is deliberately constrained. Each color combination may contain only two user-facing colors. The default combination is the `thermal-fluid` reference pairing: molten red and cyan-green. White-hot highlights, black glass, haze, and alpha falloff may be derived rendering tones, but they are not exposed as separate palette colors.

The new implementation should have its own composition:

- A central vertical cylindrical glass lamp body.
- Wax-like thermal-fluid forms that drift upward and merge inside the cylinder.
- A subtle cylindrical glass rim, internal haze, and base glow.
- Controls that sit quietly over the scene without becoming the main subject.

The visual effect should be clearly inspired by the current project's Thermal Fluid look, but the shader code and scene composition must be rewritten for Lava Room rather than copied.

## Interaction

The default experience should run immediately on load.

Controls:

- Color pair: choose between a small set of two-color combinations.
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
- `src/lava/lavaPalettes.ts`: typed two-color palette/control presets, with molten red and cyan-green as the default.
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
- Palette definitions include all color pairs exposed by the UI.
- Every palette definition contains exactly two user-facing colors.
- The default palette is molten red and cyan-green, matching the `thermal-fluid` visual reference.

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
- Shipping non-cylindrical lamp bodies in the first version.
- Building a marketing landing page.

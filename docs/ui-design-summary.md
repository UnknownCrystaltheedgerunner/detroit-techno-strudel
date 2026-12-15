# Dark Instrument UI Design Summary

## Scope

This document defines a reusable visual UI direction. It is intentionally limited to interface design: layout, typography, colors, control styling, icon usage, responsive behavior, and interaction states. It does not describe product logic, data flow, rendering algorithms, or application architecture.

Use this as a portable style brief for any project that needs a dark, technical, high-control interface layered over a strong primary visual, tool surface, live preview, creative canvas, data view, or real-time system.

## Design Character

The UI should feel like a professional control surface, visual instrument, or live performance panel rather than a conventional website or SaaS dashboard.

Keywords:

- Dark field.
- Translucent controls.
- Monospaced typography.
- Compact information density.
- Square edges.
- Low-opacity borders.
- High-contrast primary visual.
- Controls serve the content instead of becoming the content.

Good fits:

- Music visualizers.
- Real-time generative art.
- Creative tools.
- Video or image control surfaces.
- AI creation panels.
- Experimental visual products.
- Parameter-heavy interfaces.
- Data or system monitoring surfaces.

## Layout Principles

The primary experience should own the first layer.

The UI should sit over or beside the main experience, not wrap it in decorative cards. On first glance, the user should see the actual object, canvas, state, tool, or system, not explanatory marketing copy.

Recommended structure:

- Full-screen or full-bleed primary surface.
- Identity or title fixed near the top-left.
- Controls fixed at the top edge, bottom edge, or a disciplined side rail.
- Secondary panels attached to viewport edges.
- Controls arranged in compact grids.
- Stable dimensions for repeated controls.

Avoid:

- Marketing hero sections.
- Putting the primary experience inside a large card.
- Decorative section stacking.
- Long explanatory text in the first viewport.
- Floating controls with no structural alignment.

## Typography

Use a monospaced font as the primary UI typeface.

Recommended stack:

```css
font-family: "IBM Plex Mono", "Azeret Mono", monospace;
```

Rules:

- Use monospace for labels, values, buttons, inputs, captions, and code-like surfaces.
- Keep labels small, uppercase, and muted.
- Keep letter spacing at `0`; avoid decorative tracking.
- Button copy should be short and literal.
- Numeric controls should use tabular numbers.
- Titles may be larger and heavier, but should still feel controlled.
- Text inside controls must not clip, overlap, or resize the layout unpredictably.

Suggested scale:

- Labels: `10px` to `12px`.
- Control values: `14px` to `18px`.
- Tool or product title: `24px` to `72px`, responsive to viewport.
- Helper text: `11px` to `13px`.

## Color System

Use near-black as the dominant base.

Recommended tokens:

```css
--bg: #020204;
--surface: rgba(2, 2, 4, 0.62);
--surface-strong: rgba(5, 5, 6, 0.72);
--text: #f7f1e7;
--text-muted: rgba(247, 241, 231, 0.58);
--border: rgba(247, 241, 231, 0.18);
```

Use accent color sparingly. Most interfaces in this style should expose only one or two dominant accents.

Recommended accent logic:

- One hot accent for energy, activity, warning, creation, or active state.
- One cool accent for technical contrast, outlines, hover states, and secondary glow.

Example:

```css
--accent-hot: #ff1f12;
--accent-cool: #00d1b8;
```

Avoid large rainbow palettes, arbitrary gradients, or many simultaneous accent colors unless the product is explicitly a color editor or visual palette tool.

## Surfaces

Panels should feel like glass, HUD overlays, or device readouts.

Recommended base panel:

```css
background: rgba(2, 2, 4, 0.62);
border: 1px solid rgba(247, 241, 231, 0.18);
backdrop-filter: blur(18px);
border-radius: 0;
```

Rules:

- Panels should be translucent but readable.
- Borders should be thin and quiet.
- Avoid heavy drop shadows.
- Avoid soft, rounded SaaS-style cards.
- Do not nest cards inside cards.
- Use grid or flex layouts with predictable spacing.
- Let the primary visual or tool provide the drama; keep the UI chrome disciplined.

## Controls

Controls should feel like instrument parameters, not generic web forms.

Recommended control structure:

```html
<label class="field">
  <span>Speed</span>
  <input type="number" />
</label>
```

Control rules:

- A control block contains a small label and a clear value/input.
- Labels sit above values.
- Use stable heights, usually `48px` to `56px`.
- Keep backgrounds translucent and borders thin.
- Strip native inputs and selects visually: transparent background, no inner border.
- Preserve native affordances where useful, especially for selects and number inputs.
- Use `font-variant-numeric: tabular-nums` for numeric values.
- Do not use large pill controls unless the product specifically calls for them.

Recommended control CSS:

```css
.field {
  min-height: 56px;
  display: grid;
  gap: 6px;
  padding: 8px 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  backdrop-filter: blur(18px);
}

.field span:first-child {
  color: var(--text-muted);
  font-size: 11px;
  text-transform: uppercase;
}

.field input,
.field select {
  min-width: 0;
  width: 100%;
  border: 0;
  color: var(--text);
  background: transparent;
  outline: 0;
}
```

## Buttons And Icons

Prefer icon plus text for explicit commands.

Icon rules:

- Use one consistent icon library, such as Lucide.
- Use `16px` icons for compact controls.
- Do not hand-draw custom SVGs for common actions if a library icon exists.
- Icons support recognition; they should not replace necessary text for important commands.
- If adjacent text names the action, set the icon to `aria-hidden="true"`.

Recommended button CSS:

```css
button {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 14px;
  border: 1px solid var(--border);
  color: var(--text);
  background: var(--surface);
  cursor: pointer;
}
```

Common icon mapping:

- Play: start playback or run.
- Pause: pause motion or process.
- Square: stop.
- Shuffle: randomize.
- Wand2: generate.
- Sliders: adjust parameters.
- Settings: configure.
- Save: save.
- Download: export.

## Interaction States

State feedback should be clear but restrained.

Recommended feedback:

- Hover: brighten border color.
- Focus: show an explicit outline.
- Active: deepen background or strengthen accent color.
- Disabled: reduce text opacity and suppress hover emphasis.
- Selected: use an accent border, small swatch, or compact indicator.

Focus must remain visible over dark and animated backgrounds:

```css
:focus-visible {
  outline: 2px solid var(--accent-hot);
  outline-offset: 2px;
}
```

Avoid loud transitions, bouncing controls, or decorative animation on UI chrome unless the UI itself is the product.

## Responsive Behavior

Desktop:

- Keep the primary surface full-screen or full-bleed.
- Use fixed overlays for key controls.
- Arrange controls horizontally or in a disciplined side rail.
- Preserve compact information density.
- Avoid scroll if the primary experience is spatial or real-time.

Mobile:

- Convert dense controls into a two-column grid.
- Let the most important control span all columns.
- Keep the primary surface visible.
- Avoid covering the core interaction area when possible.
- Ensure text never clips inside controls.
- Preserve stable control heights.

Recommended mobile pattern:

```css
.controls {
  grid-template-columns: 1fr 1fr;
}

.primary-control {
  grid-column: 1 / -1;
}
```

## Copy Style

Interface text should read like equipment labels.

Use short, direct nouns and verbs:

- Speed
- Glow
- Density
- Randomize
- Pause
- Resume
- Output
- Mode
- Source
- Save
- Export

Avoid:

- Marketing copy.
- Long onboarding sentences inside the main interface.
- Clever labels that obscure what the control does.
- Generic button text like "Submit" when a specific action exists.

## Accessibility

The style is dark and compact, so accessibility must be deliberate.

Rules:

- Maintain visible keyboard focus.
- Use labels for all form controls.
- Keep icon-only controls rare; when used, provide accessible names.
- Do not rely on color alone to show state.
- Preserve text contrast over animated or translucent surfaces.
- Ensure controls remain usable with reduced motion settings.
- Keep hit targets large enough on mobile, even when the visual style is compact.

## Do And Do Not

Do:

- Keep controls compact and readable.
- Use a consistent monospaced font stack.
- Use translucent dark panels over strong visuals.
- Use a single icon system.
- Keep accent colors minimal and intentional.
- Preserve visible focus states.
- Let the main visual, tool, or data surface carry the emotional weight.

Do not:

- Use rounded, card-heavy UI by default.
- Turn a tool or visual product into a marketing landing page.
- Add decorative gradient blobs, bokeh, or unrelated background ornaments.
- Use too many fonts.
- Use too many accent colors.
- Add meaningless numbered decoration.
- Put long explanatory copy on top of the main experience.
- Replace familiar library icons with custom icons for common commands.

## One-Sentence Summary

This UI system is dark, monospaced, translucent, instrument-like, low-decoration, and high-control: the main experience carries emotion and energy, while the interface provides precise, restrained, readable control.

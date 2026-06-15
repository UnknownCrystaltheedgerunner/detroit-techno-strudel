# Detroit Techno Strudel Visualizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a first playable browser instrument that generates 45-second Detroit Techno Strudel sketches and drives forward-looking Three.js visuals.

**Architecture:** Use a Vite + React + TypeScript app. Keep music generation, timeline state, Strudel embedding, and visual rendering in separate modules so a future AI generator can implement the same `MusicGenerator` interface without changing the UI or Strudel layer.

**Tech Stack:** Vite, React, TypeScript, Three.js, Vitest, Testing Library, `@strudel/repl`.

---

## File Map

- `package.json`: scripts and dependencies.
- `index.html`: app root and document metadata.
- `src/main.tsx`: React entry point.
- `src/App.tsx`: top-level state wiring and layout.
- `src/styles.css`: stage-first responsive interface.
- `src/types/music.ts`: generation, arrangement, visual mode, and template types.
- `src/music/sections.ts`: canonical 45-second arrangement sections and energy curve.
- `src/music/templates.ts`: curated Detroit Techno template definitions.
- `src/music/ruleBasedGenerator.ts`: seeded rule-based Strudel code generator.
- `src/music/templateGenerator.ts`: template variation generator.
- `src/strudel/StrudelConsole.tsx`: Strudel web component wrapper and fallback editable code panel.
- `src/timeline/usePieceTimeline.ts`: 45-second playback timeline hook.
- `src/visuals/VisualStage.tsx`: Three.js stage mount and renderer selection.
- `src/visuals/shaders.ts`: shader source strings for the three visual modes.
- `src/ui/Controls.tsx`: visual mode, music mode, template, generate, play, and stop controls.
- `src/test/setup.ts`: Vitest DOM setup.
- `src/**/*.test.ts` / `src/**/*.test.tsx`: focused unit and component tests.

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/test/setup.ts`

- [ ] **Step 1: Create package metadata and scripts**

```json
{
  "name": "detroit-techno-strudel-visualizer",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@strudel/repl": "^1.2.0",
    "@vitejs/plugin-react": "^5.0.0",
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.179.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.8",
    "@testing-library/react": "^16.0.1",
    "@testing-library/user-event": "^14.5.2",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@types/three": "^0.179.0",
    "typescript": "^5.6.3",
    "vite": "^7.0.0",
    "vitest": "^3.2.0"
  }
}
```

- [ ] **Step 2: Create Vite and TypeScript config**

`vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
});
```

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2020"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

`tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 3: Create the app shell**

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Detroit Techno Strudel Visualizer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

`src/App.tsx`:

```tsx
export function App() {
  return (
    <main className="app-shell">
      <section className="stage-placeholder">Detroit Techno Strudel Visualizer</section>
    </main>
  );
}
```

`src/styles.css`:

```css
:root {
  color: #f3f0e8;
  background: #050506;
  font-family: "IBM Plex Mono", "Azeret Mono", monospace;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  overflow: hidden;
}

button,
select,
textarea {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  background: #050506;
}

.stage-placeholder {
  display: grid;
  min-height: 100vh;
  place-items: center;
  color: #f3f0e8;
  letter-spacing: 0;
}
```

`src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 5: Verify scaffold**

Run: `npm test`

Expected: exits successfully with no tests or a pass summary.

Run: `npm run build`

Expected: TypeScript and Vite build complete without errors.

- [ ] **Step 6: Commit scaffold**

```bash
git add package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts src
git commit -m "feat: scaffold Strudel visualizer app"
```

---

### Task 2: Music Types, Sections, and Generators

**Files:**
- Create: `src/types/music.ts`
- Create: `src/music/sections.ts`
- Create: `src/music/templates.ts`
- Create: `src/music/ruleBasedGenerator.ts`
- Create: `src/music/templateGenerator.ts`
- Create: `src/music/generators.test.ts`

- [ ] **Step 1: Write generator tests**

`src/music/generators.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { ARRANGEMENT_SECTIONS, getSectionAtTime } from './sections';
import { RuleBasedDetroitGenerator } from './ruleBasedGenerator';
import { TemplateVariantGenerator } from './templateGenerator';

describe('arrangement sections', () => {
  it('cover exactly 45 seconds', () => {
    expect(ARRANGEMENT_SECTIONS[0].start).toBe(0);
    expect(ARRANGEMENT_SECTIONS.at(-1)?.end).toBe(45);
  });

  it('returns the expected section for a timestamp', () => {
    expect(getSectionAtTime(4).id).toBe('intro');
    expect(getSectionAtTime(22).id).toBe('peak');
    expect(getSectionAtTime(44.9).id).toBe('outro');
  });
});

describe('RuleBasedDetroitGenerator', () => {
  it('returns deterministic 45-second Strudel code for the same seed', async () => {
    const generator = new RuleBasedDetroitGenerator();
    const input = { seed: 'motor-city', bpm: 136, visualMode: 'thermal-fluid' as const, intensity: 0.8 };

    const first = await generator.generate(input);
    const second = await generator.generate(input);

    expect(first).toEqual(second);
    expect(first.durationSeconds).toBe(45);
    expect(first.strudelCode).toContain('setcps');
    expect(first.strudelCode).toContain('arrangement: 45s');
    expect(first.visualHints.length).toBeGreaterThan(0);
  });
});

describe('TemplateVariantGenerator', () => {
  it('loads a known template and preserves the generator contract', async () => {
    const generator = new TemplateVariantGenerator();
    const piece = await generator.generate({
      seed: 'sub',
      bpm: 132,
      visualMode: 'signal-organism',
      intensity: 0.6,
      templateId: 'subsurface-relay',
    });

    expect(piece.title).toContain('Subsurface Relay');
    expect(piece.durationSeconds).toBe(45);
    expect(piece.strudelCode).toContain('Subsurface Relay');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/music/generators.test.ts`

Expected: FAIL because the music modules do not exist.

- [ ] **Step 3: Define music types**

`src/types/music.ts`:

```ts
export type VisualModeId = 'thermal-fluid' | 'assembly-ghost' | 'signal-organism';

export type MusicMode = 'generate' | 'template';

export interface ArrangementSection {
  id: 'intro' | 'groove' | 'peak' | 'break' | 'outro';
  label: string;
  start: number;
  end: number;
  energy: number;
}

export interface VisualHint {
  at: number;
  type: 'heat-bloom' | 'structure-snap' | 'nerve-pulse' | 'density-drop';
  strength: number;
}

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

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  defaultBpm: number;
  code: string;
}
```

- [ ] **Step 4: Implement sections and energy curve**

`src/music/sections.ts`:

```ts
import type { ArrangementSection } from '../types/music';

export const ARRANGEMENT_SECTIONS: ArrangementSection[] = [
  { id: 'intro', label: 'Intro', start: 0, end: 8, energy: 0.28 },
  { id: 'groove', label: 'Groove', start: 8, end: 18, energy: 0.58 },
  { id: 'peak', label: 'Peak', start: 18, end: 30, energy: 0.92 },
  { id: 'break', label: 'Break', start: 30, end: 38, energy: 0.42 },
  { id: 'outro', label: 'Outro', start: 38, end: 45, energy: 0.2 },
];

export function getSectionAtTime(seconds: number): ArrangementSection {
  return (
    ARRANGEMENT_SECTIONS.find((section) => seconds >= section.start && seconds < section.end) ??
    ARRANGEMENT_SECTIONS[ARRANGEMENT_SECTIONS.length - 1]
  );
}

export function getEnergyAtTime(seconds: number): number {
  const section = getSectionAtTime(seconds);
  return section.energy;
}
```

- [ ] **Step 5: Implement templates**

Note: these original template examples were superseded by the built-in techno kit plan. Keep local sample-map usage here so future readers do not copy the old remote Dirt sample dependency.

`src/music/templates.ts`:

```ts
import type { TemplateDefinition } from '../types/music';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'warehouse-vector',
    name: 'Warehouse Vector',
    description: 'Kick-forward warehouse pressure with metallic stabs.',
    defaultBpm: 138,
    code: `// Warehouse Vector - arrangement: 45s
setcps(138/60/4)
samples('/samples/techno-kit/strudel.json')
stack(
  s("kick_hard*4").gain(.95),
  s("[~ hat_metal]*8").gain(.35).room(.15),
  s("<~ snare_snap ~ snare_snap>*2").gain(.5),
  s("<rumble_c ~ rumble_tail ~>*2").lpf(sine.range(420, 900).slow(8)).gain(.32),
  s("<~ stab_dark ~ alarm_bell>*2").delay(.18).room(.4).gain(.22)
)`,
  },
  {
    id: 'subsurface-relay',
    name: 'Subsurface Relay',
    description: 'Deep bass pulse, sparse stabs, hypnotic motion.',
    defaultBpm: 132,
    code: `// Subsurface Relay - arrangement: 45s
setcps(132/60/4)
samples('/samples/techno-kit/strudel.json')
stack(
  s("kick_dry*4").gain(.9),
  s("hat_tight*8").gain(.22).pan(sine.slow(6)),
  s("<rumble_c rumble_c ~ sub_drone>*4").clip(.7).gain(.5),
  s("<~ stab_minor ~ stab_filtered>").lpf(900).delay(.25).gain(.18)
)`,
  },
  {
    id: 'acid-memory',
    name: 'Acid Memory',
    description: 'Restrained acid motif with filtered machine funk.',
    defaultBpm: 136,
    code: `// Acid Memory - arrangement: 45s
setcps(136/60/4)
samples('/samples/techno-kit/strudel.json')
stack(
  s("kick_hard*4").gain(.88),
  s("[hat_tight hat_metal hat_open hat_tight]*2").gain(.25),
  s("<rumble_tail rumble_c rumble_tail sub_drone>*4").lpf(perlin.range(450, 1800).slow(5)).resonance(.7).gain(.34),
  s("<~ alarm_bell ~ stab_filtered>*2").delay(.16).gain(.16)
)`,
  },
  {
    id: 'minimal-pressure',
    name: 'Minimal Pressure',
    description: 'Reduced drum density, negative space, tense pulse.',
    defaultBpm: 130,
    code: `// Minimal Pressure - arrangement: 45s
setcps(130/60/4)
samples('/samples/techno-kit/strudel.json')
stack(
  s("kick_short ~ kick_hard kick_hard").gain(.86),
  s("<~ hat_tight ~ hat_metal>*2").gain(.2),
  s("<rumble_c ~ ~ sub_drone>*2").lpf(700).gain(.32),
  s("<~ ~ stab_dark ~>").room(.7).gain(.14)
)`,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}
```

- [ ] **Step 6: Implement seeded rule-based generator**

`src/music/ruleBasedGenerator.ts`:

```ts
import { ARRANGEMENT_SECTIONS } from './sections';
import type { GeneratedPiece, GenerationInput, MusicGenerator, VisualHint } from '../types/music';

function hashSeed(seed: string): number {
  return [...seed].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 2166136261);
}

function pick<T>(items: T[], seed: number, offset: number): T {
  return items[(seed + offset) % items.length];
}

export class RuleBasedDetroitGenerator implements MusicGenerator {
  async generate(input: GenerationInput): Promise<GeneratedPiece> {
    const seed = hashSeed(input.seed);
    const kick = pick(['kick_hard*4', 'kick_dry ~ kick_hard kick_hard', 'kick_short*3 [~ kick_hard]'], seed, 1);
    const hats = pick(['[~ hat_metal]*8', 'hat_tight*8', '[hat_tight hat_metal hat_open hat_tight]*2'], seed, 3);
    const rumble = pick(['<rumble_c ~ rumble_tail>*2', '<rumble_tail rumble_c sub_drone>*4', '<rumble_c rumble_c ~ sub_drone>*4'], seed, 5);
    const stab = pick(['<~ stab_dark ~ alarm_bell>*2', '<~ stab_minor ~ stab_filtered>', '<~ alarm_bell ~ stab_dark>*2'], seed, 7);
    const title = pick(['Machine Bloom', 'Vector Heat', 'Civic Pulse', 'Night Assembly'], seed, 11);
    const bpm = Math.round(input.bpm);
    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: input.intensity },
      { at: 18, type: 'structure-snap', strength: Math.min(1, input.intensity + 0.15) },
      { at: 30, type: 'density-drop', strength: 0.65 },
      { at: 38, type: 'nerve-pulse', strength: 0.45 },
    ];

    const strudelCode = `// ${title} - arrangement: 45s
// visual: ${input.visualMode}
setcps(${bpm}/60/4)
samples('/samples/techno-kit/strudel.json')
stack(
  s("${kick}").gain(.92),
  s("${hats}").gain(.28).room(.18),
  s("<~ snare_snap ~ snare_snap>*2").gain(.42),
  s("${rumble}").lpf(perlin.range(420, 1200).slow(6)).gain(.4),
  s("${stab}").delay(.2).room(.45).gain(.2)
)`;

    return {
      id: `rule-${seed}`,
      title,
      durationSeconds: 45,
      bpm,
      strudelCode,
      sections: ARRANGEMENT_SECTIONS,
      visualHints,
    };
  }
}
```

- [ ] **Step 7: Implement template generator**

`src/music/templateGenerator.ts`:

```ts
import { ARRANGEMENT_SECTIONS } from './sections';
import { getTemplate } from './templates';
import type { GeneratedPiece, GenerationInput, MusicGenerator, VisualHint } from '../types/music';

export class TemplateVariantGenerator implements MusicGenerator {
  async generate(input: GenerationInput): Promise<GeneratedPiece> {
    const template = getTemplate(input.templateId ?? 'warehouse-vector');
    const bpm = Math.round(input.bpm || template.defaultBpm);
    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: 0.55 },
      { at: 18, type: 'structure-snap', strength: input.intensity },
      { at: 30, type: 'density-drop', strength: 0.7 },
    ];

    return {
      id: `template-${template.id}-${input.seed}`,
      title: `${template.name} Variation`,
      durationSeconds: 45,
      bpm,
      strudelCode: template.code.replace(/setcps\((\d+)\/60\/4\)/, `setcps(${bpm}/60/4)`),
      sections: ARRANGEMENT_SECTIONS,
      visualHints,
    };
  }
}
```

- [ ] **Step 8: Run generator tests**

Run: `npm test -- src/music/generators.test.ts`

Expected: PASS.

- [ ] **Step 9: Commit music layer**

```bash
git add src/types src/music
git commit -m "feat: add Detroit techno music generators"
```

---

### Task 3: Timeline Hook

**Files:**
- Create: `src/timeline/usePieceTimeline.ts`
- Create: `src/timeline/usePieceTimeline.test.ts`

- [ ] **Step 1: Write timeline tests**

`src/timeline/usePieceTimeline.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { getTimelineSnapshot } from './usePieceTimeline';

describe('getTimelineSnapshot', () => {
  it('maps elapsed seconds to normalized progress and section', () => {
    const snapshot = getTimelineSnapshot(22, 45);

    expect(snapshot.progress).toBeCloseTo(22 / 45);
    expect(snapshot.section.id).toBe('peak');
    expect(snapshot.beatPhase).toBeGreaterThanOrEqual(0);
    expect(snapshot.beatPhase).toBeLessThanOrEqual(1);
  });

  it('clamps after the piece duration', () => {
    const snapshot = getTimelineSnapshot(80, 45);

    expect(snapshot.time).toBe(45);
    expect(snapshot.progress).toBe(1);
    expect(snapshot.section.id).toBe('outro');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/timeline/usePieceTimeline.test.ts`

Expected: FAIL because the timeline module does not exist.

- [ ] **Step 3: Implement timeline hook and pure snapshot helper**

`src/timeline/usePieceTimeline.ts`:

```ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { getEnergyAtTime, getSectionAtTime } from '../music/sections';

export interface TimelineSnapshot {
  time: number;
  duration: number;
  progress: number;
  beatPhase: number;
  energy: number;
  section: ReturnType<typeof getSectionAtTime>;
}

export function getTimelineSnapshot(seconds: number, duration = 45, bpm = 136): TimelineSnapshot {
  const time = Math.min(Math.max(seconds, 0), duration);
  const beatsPerSecond = bpm / 60;
  return {
    time,
    duration,
    progress: duration === 0 ? 0 : time / duration,
    beatPhase: (time * beatsPerSecond) % 1,
    energy: getEnergyAtTime(time),
    section: getSectionAtTime(time),
  };
}

export function usePieceTimeline(duration = 45, bpm = 136) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [snapshot, setSnapshot] = useState(() => getTimelineSnapshot(0, duration, bpm));
  const startedAtRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    startedAtRef.current = null;
    setIsPlaying(false);
    setSnapshot(getTimelineSnapshot(0, duration, bpm));
  }, [bpm, duration]);

  const play = useCallback(() => {
    startedAtRef.current = performance.now() - snapshot.time * 1000;
    setIsPlaying(true);
  }, [snapshot.time]);

  useEffect(() => {
    if (!isPlaying) return undefined;

    let frame = 0;
    const tick = () => {
      const startedAt = startedAtRef.current ?? performance.now();
      const next = getTimelineSnapshot((performance.now() - startedAt) / 1000, duration, bpm);
      setSnapshot(next);
      if (next.time >= duration) {
        setIsPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [bpm, duration, isPlaying]);

  return { snapshot, isPlaying, play, stop };
}
```

- [ ] **Step 4: Run timeline tests**

Run: `npm test -- src/timeline/usePieceTimeline.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit timeline**

```bash
git add src/timeline
git commit -m "feat: add 45 second piece timeline"
```

---

### Task 4: Strudel Console Wrapper

**Files:**
- Create: `src/strudel/StrudelConsole.tsx`
- Create: `src/strudel/StrudelConsole.test.tsx`
- Modify: `src/types/music.ts`

- [ ] **Step 1: Add custom element typing**

Append to `src/types/music.ts`:

```ts
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'strudel-editor': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        code?: string;
      };
    }
  }
}
```

- [ ] **Step 2: Write console tests**

`src/strudel/StrudelConsole.test.tsx`:

```tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StrudelConsole } from './StrudelConsole';

describe('StrudelConsole', () => {
  it('shows editable generated code in fallback editor', () => {
    render(<StrudelConsole code={'s("bd*4")'} onCodeChange={vi.fn()} isOpen />);

    expect(screen.getByLabelText('Strudel code')).toHaveValue('s("bd*4")');
  });

  it('emits edited code', () => {
    const onCodeChange = vi.fn();
    render(<StrudelConsole code={'s("bd*4")'} onCodeChange={onCodeChange} isOpen />);

    fireEvent.change(screen.getByLabelText('Strudel code'), { target: { value: 's("hh*8")' } });

    expect(onCodeChange).toHaveBeenCalledWith('s("hh*8")');
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test -- src/strudel/StrudelConsole.test.tsx`

Expected: FAIL because the component does not exist.

- [ ] **Step 4: Implement Strudel console**

`src/strudel/StrudelConsole.tsx`:

```tsx
import { useEffect, useRef } from 'react';
import '@strudel/repl';

interface StrudelConsoleProps {
  code: string;
  isOpen: boolean;
  onCodeChange: (code: string) => void;
}

export function StrudelConsole({ code, isOpen, onCodeChange }: StrudelConsoleProps) {
  const editorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.setAttribute('code', code);
    }
  }, [code]);

  return (
    <aside className={isOpen ? 'strudel-console open' : 'strudel-console'}>
      <div className="console-header">
        <span>Strudel Console</span>
        <span>45s sketch</span>
      </div>
      <div className="strudel-embed" aria-hidden={!isOpen}>
        <strudel-editor ref={editorRef} code={code} />
      </div>
      <textarea
        aria-label="Strudel code"
        className="code-fallback"
        spellCheck={false}
        value={code}
        onChange={(event) => onCodeChange(event.target.value)}
      />
    </aside>
  );
}
```

- [ ] **Step 5: Run console tests**

Run: `npm test -- src/strudel/StrudelConsole.test.tsx`

Expected: PASS.

- [ ] **Step 6: Commit Strudel wrapper**

```bash
git add src/types/music.ts src/strudel
git commit -m "feat: wrap Strudel editor console"
```

---

### Task 5: Three.js Visual Stage

**Files:**
- Create: `src/visuals/shaders.ts`
- Create: `src/visuals/VisualStage.tsx`
- Create: `src/visuals/VisualStage.test.tsx`

- [ ] **Step 1: Write visual stage smoke test**

`src/visuals/VisualStage.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisualStage } from './VisualStage';

describe('VisualStage', () => {
  it('renders a labeled canvas host for the selected mode', () => {
    render(
      <VisualStage
        mode="thermal-fluid"
        snapshot={{ time: 12, duration: 45, progress: 12 / 45, beatPhase: 0.3, energy: 0.58, section: { id: 'groove', label: 'Groove', start: 8, end: 18, energy: 0.58 } }}
      />,
    );

    expect(screen.getByLabelText('Thermal Fluid visual stage')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/visuals/VisualStage.test.tsx`

Expected: FAIL because the component does not exist.

- [ ] **Step 3: Add shader sources**

`src/visuals/shaders.ts`:

```ts
export const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const fragmentShaders = {
  'thermal-fluid': `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform float uEnergy;
    uniform float uBeat;
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float wave = sin((p.x + uTime * .18) * 8.0) + cos((p.y - uTime * .12) * 10.0);
      float heat = smoothstep(-.4, 1.2, wave * .25 + uEnergy + uBeat * .35 - length(p) * .3);
      vec3 cold = vec3(0.02, 0.04, 0.11);
      vec3 mid = vec3(0.0, 0.72, 0.68);
      vec3 hot = vec3(1.0, 0.14, 0.02);
      vec3 color = mix(cold, mid, heat);
      color = mix(color, hot, pow(heat, 3.0));
      gl_FragColor = vec4(color, 1.0);
    }
  `,
  'assembly-ghost': `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform float uEnergy;
    uniform float uBeat;
    void main() {
      vec2 grid = abs(fract(vUv * (10.0 + uEnergy * 10.0)) - .5);
      float line = 1.0 - smoothstep(.02, .06, min(grid.x, grid.y));
      float scan = step(.96, sin((vUv.y + uTime * .18) * 90.0));
      vec3 base = vec3(0.015, 0.016, 0.018);
      vec3 signal = vec3(0.82, 0.92, 0.78) * (line * (.25 + uBeat) + scan * .18);
      gl_FragColor = vec4(base + signal, 1.0);
    }
  `,
  'signal-organism': `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform float uEnergy;
    uniform float uBeat;
    void main() {
      vec2 p = vUv - .5;
      float radial = sin(length(p) * 46.0 - uTime * 3.0);
      float fiber = sin((p.x * 24.0) + cos(p.y * 18.0 + uTime));
      float pulse = smoothstep(.25, 1.0, radial * fiber + uEnergy + uBeat * .5);
      vec3 base = vec3(0.025, 0.008, 0.018);
      vec3 color = mix(base, vec3(0.08, 0.95, 0.55), pulse);
      color += vec3(0.6, 0.03, 0.38) * pow(pulse, 4.0);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
} as const;
```

- [ ] **Step 4: Implement Three.js visual stage**

`src/visuals/VisualStage.tsx`:

```tsx
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { VisualModeId } from '../types/music';
import type { TimelineSnapshot } from '../timeline/usePieceTimeline';
import { fragmentShaders, vertexShader } from './shaders';

interface VisualStageProps {
  mode: VisualModeId;
  snapshot: TimelineSnapshot;
}

const labels: Record<VisualModeId, string> = {
  'thermal-fluid': 'Thermal Fluid',
  'assembly-ghost': 'Assembly Ghost',
  'signal-organism': 'Signal Organism',
};

export function VisualStage({ mode, snapshot }: VisualStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: snapshot.energy },
      uBeat: { value: snapshot.beatPhase },
    }),
    [],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: fragmentShaders[mode],
      uniforms,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);
    host.appendChild(renderer.domElement);

    const resize = () => {
      renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    resize();
    window.addEventListener('resize', resize);

    let frame = 0;
    const animate = () => {
      uniforms.uTime.value = performance.now() / 1000;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      material.dispose();
      mesh.geometry.dispose();
      renderer.domElement.remove();
    };
  }, [mode, uniforms]);

  useEffect(() => {
    uniforms.uEnergy.value = snapshot.energy;
    uniforms.uBeat.value = snapshot.beatPhase;
  }, [snapshot.beatPhase, snapshot.energy, uniforms]);

  return <div ref={hostRef} className="visual-stage" aria-label={`${labels[mode]} visual stage`} />;
}
```

- [ ] **Step 5: Run visual stage tests**

Run: `npm test -- src/visuals/VisualStage.test.tsx`

Expected: PASS.

- [ ] **Step 6: Commit visuals**

```bash
git add src/visuals
git commit -m "feat: add shader visual stage"
```

---

### Task 6: Controls and App Wiring

**Files:**
- Create: `src/ui/Controls.tsx`
- Create: `src/App.test.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Write app integration test**

`src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('generates code and switches visual modes', async () => {
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(screen.getByLabelText('Strudel code')).toHaveValue(expect.stringContaining('arrangement: 45s'));

    await userEvent.selectOptions(screen.getByLabelText('Visual mode'), 'signal-organism');
    expect(screen.getByLabelText('Signal Organism visual stage')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.tsx`

Expected: FAIL because controls and wiring do not exist.

- [ ] **Step 3: Implement controls**

`src/ui/Controls.tsx`:

```tsx
import { Play, Square, Wand2 } from 'lucide-react';
import { TEMPLATES } from '../music/templates';
import type { MusicMode, VisualModeId } from '../types/music';

interface ControlsProps {
  visualMode: VisualModeId;
  musicMode: MusicMode;
  templateId: string;
  sectionLabel: string;
  isPlaying: boolean;
  onVisualModeChange: (mode: VisualModeId) => void;
  onMusicModeChange: (mode: MusicMode) => void;
  onTemplateChange: (id: string) => void;
  onGenerate: () => void;
  onPlay: () => void;
  onStop: () => void;
}

export function Controls({
  visualMode,
  musicMode,
  templateId,
  sectionLabel,
  isPlaying,
  onVisualModeChange,
  onMusicModeChange,
  onTemplateChange,
  onGenerate,
  onPlay,
  onStop,
}: ControlsProps) {
  return (
    <nav className="controls" aria-label="Instrument controls">
      <div className="brand-lockup">
        <span>Detroit Strudel</span>
        <strong>{sectionLabel}</strong>
      </div>
      <label>
        Visual mode
        <select value={visualMode} onChange={(event) => onVisualModeChange(event.target.value as VisualModeId)}>
          <option value="thermal-fluid">Thermal Fluid</option>
          <option value="assembly-ghost">Assembly Ghost</option>
          <option value="signal-organism">Signal Organism</option>
        </select>
      </label>
      <label>
        Music mode
        <select value={musicMode} onChange={(event) => onMusicModeChange(event.target.value as MusicMode)}>
          <option value="generate">Automatic</option>
          <option value="template">Template</option>
        </select>
      </label>
      <label>
        Template
        <select value={templateId} disabled={musicMode !== 'template'} onChange={(event) => onTemplateChange(event.target.value)}>
          {TEMPLATES.map((template) => (
            <option key={template.id} value={template.id}>
              {template.name}
            </option>
          ))}
        </select>
      </label>
      <button type="button" onClick={onGenerate}>
        <Wand2 size={16} aria-hidden="true" />
        Generate
      </button>
      <button type="button" onClick={isPlaying ? onStop : onPlay}>
        {isPlaying ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {isPlaying ? 'Stop' : 'Play'}
      </button>
    </nav>
  );
}
```

- [ ] **Step 4: Wire the app**

`src/App.tsx`:

```tsx
import { useMemo, useState } from 'react';
import { RuleBasedDetroitGenerator } from './music/ruleBasedGenerator';
import { TemplateVariantGenerator } from './music/templateGenerator';
import { TEMPLATES } from './music/templates';
import { StrudelConsole } from './strudel/StrudelConsole';
import { usePieceTimeline } from './timeline/usePieceTimeline';
import type { GeneratedPiece, MusicMode, VisualModeId } from './types/music';
import { Controls } from './ui/Controls';
import { VisualStage } from './visuals/VisualStage';

const ruleGenerator = new RuleBasedDetroitGenerator();
const templateGenerator = new TemplateVariantGenerator();

export function App() {
  const [visualMode, setVisualMode] = useState<VisualModeId>('thermal-fluid');
  const [musicMode, setMusicMode] = useState<MusicMode>('generate');
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [piece, setPiece] = useState<GeneratedPiece | null>(null);
  const [code, setCode] = useState('// Click Generate to create a 45s Detroit Techno Strudel sketch.');
  const timeline = usePieceTimeline(piece?.durationSeconds ?? 45, piece?.bpm ?? 136);

  const seed = useMemo(() => `${Date.now()}-${Math.random().toString(16).slice(2)}`, []);

  const generate = async () => {
    const generator = musicMode === 'template' ? templateGenerator : ruleGenerator;
    const nextPiece = await generator.generate({
      seed: `${seed}-${performance.now()}`,
      bpm: musicMode === 'template' ? TEMPLATES.find((template) => template.id === templateId)?.defaultBpm ?? 136 : 136,
      visualMode,
      intensity: 0.78,
      templateId,
    });
    setPiece(nextPiece);
    setCode(nextPiece.strudelCode);
    timeline.stop();
  };

  return (
    <main className="app-shell">
      <VisualStage mode={visualMode} snapshot={timeline.snapshot} />
      <Controls
        visualMode={visualMode}
        musicMode={musicMode}
        templateId={templateId}
        sectionLabel={timeline.snapshot.section.label}
        isPlaying={timeline.isPlaying}
        onVisualModeChange={setVisualMode}
        onMusicModeChange={setMusicMode}
        onTemplateChange={setTemplateId}
        onGenerate={generate}
        onPlay={timeline.play}
        onStop={timeline.stop}
      />
      <StrudelConsole code={code} onCodeChange={setCode} isOpen />
    </main>
  );
}
```

- [ ] **Step 5: Replace CSS with stage-first layout**

`src/styles.css` should include the scaffold styles plus these classes:

```css
.visual-stage {
  position: fixed;
  inset: 0;
  overflow: hidden;
}

.visual-stage canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.controls {
  position: fixed;
  top: 16px;
  left: 16px;
  right: 16px;
  z-index: 5;
  display: grid;
  grid-template-columns: minmax(140px, 1fr) repeat(3, minmax(130px, 180px)) auto auto;
  gap: 8px;
  align-items: end;
  color: #f3f0e8;
}

.brand-lockup,
.controls label,
.controls button {
  min-height: 48px;
  border: 1px solid rgba(243, 240, 232, 0.22);
  background: rgba(5, 5, 6, 0.62);
  backdrop-filter: blur(18px);
}

.brand-lockup {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 8px 10px;
}

.brand-lockup span,
.controls label {
  font-size: 11px;
  text-transform: uppercase;
}

.brand-lockup strong {
  font-size: 16px;
}

.controls label {
  display: grid;
  gap: 4px;
  padding: 6px 8px;
}

.controls select,
.controls button {
  color: #f3f0e8;
}

.controls select {
  min-width: 0;
  border: 0;
  background: transparent;
}

.controls button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 14px;
  cursor: pointer;
}

.strudel-console {
  position: fixed;
  left: 16px;
  right: 16px;
  bottom: 16px;
  z-index: 4;
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 240px;
  border: 1px solid rgba(243, 240, 232, 0.22);
  background: rgba(5, 5, 6, 0.72);
  backdrop-filter: blur(22px);
}

.console-header {
  position: absolute;
  left: 0;
  right: 0;
  top: -32px;
  display: flex;
  justify-content: space-between;
  color: #f3f0e8;
  font-size: 12px;
}

.strudel-embed,
.code-fallback {
  min-width: 0;
  min-height: 240px;
}

.code-fallback {
  resize: none;
  border: 0;
  border-left: 1px solid rgba(243, 240, 232, 0.18);
  padding: 14px;
  color: #f3f0e8;
  background: rgba(0, 0, 0, 0.22);
}

@media (max-width: 860px) {
  .controls {
    grid-template-columns: 1fr 1fr;
    right: 12px;
    left: 12px;
  }

  .brand-lockup {
    grid-column: 1 / -1;
  }

  .strudel-console {
    left: 12px;
    right: 12px;
    bottom: 12px;
    grid-template-columns: 1fr;
    max-height: 42vh;
    overflow: auto;
  }

  .strudel-embed {
    display: none;
  }

  .code-fallback {
    min-height: 220px;
    border-left: 0;
  }
}
```

- [ ] **Step 6: Run app test**

Run: `npm test -- src/App.test.tsx`

Expected: PASS.

- [ ] **Step 7: Run all tests and build**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 8: Commit app wiring**

```bash
git add src
git commit -m "feat: wire audiovisual instrument UI"
```

---

### Task 7: Browser Verification and Polish

**Files:**
- Modify as needed: `src/styles.css`
- Modify as needed: `src/visuals/*`
- Modify as needed: `src/App.tsx`

- [ ] **Step 1: Start the dev server**

Run: `npm run dev`

Expected: Vite prints a local URL, usually `http://localhost:5173/`.

- [ ] **Step 2: Open the app in a browser**

Use the Browser plugin or Playwright to open `http://localhost:5173/`.

Expected:
- The visual stage fills the viewport.
- Controls are visible and do not overlap unreadably.
- The Strudel console is visible on desktop.

- [ ] **Step 3: Verify generation**

In the browser:
- Click `Generate`.
- Switch `Music mode` to `Template`.
- Choose `Acid Memory`.
- Click `Generate`.

Expected:
- The code panel contains `Acid Memory`.
- The code panel contains `arrangement: 45s`.
- No runtime error overlay appears.

- [ ] **Step 4: Verify visuals**

In the browser:
- Switch visual mode to `Thermal Fluid`.
- Switch visual mode to `Assembly Ghost`.
- Switch visual mode to `Signal Organism`.

Expected:
- Each mode renders a nonblank animated canvas.
- The canvas remains full-window after switching.

- [ ] **Step 5: Verify responsive layout**

Use browser viewport widths around 390px and 1280px.

Expected:
- At 390px, controls wrap without text overflow.
- At 1280px, controls sit in one row and console remains usable.
- No essential UI overlaps the code textarea.

- [ ] **Step 6: Apply focused polish fixes**

Only edit the files needed to satisfy the expected results above. Keep the stage-first design, no landing page, no explanatory cards.

- [ ] **Step 7: Final verification**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 8: Commit verified first version**

```bash
git add src package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts
git commit -m "chore: verify first playable visualizer"
```

---

## Self-Review

- Spec coverage: The plan covers a stage-first UI, Strudel embedding, automatic generation, template variation, 45-second arrangement, three visual modes, generator interfaces for future AI, and first-version verification.
- Placeholder scan: No unfinished placeholder markers are used as implementation instructions.
- Type consistency: `VisualModeId`, `MusicMode`, `GeneratedPiece`, `GenerationInput`, `MusicGenerator`, and `TimelineSnapshot` are defined before use and reused consistently.

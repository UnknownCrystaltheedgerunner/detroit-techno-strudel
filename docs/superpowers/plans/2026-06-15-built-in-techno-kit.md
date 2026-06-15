# Built-In Techno Kit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a bundled Detroit/industrial techno sample kit and update generated Strudel code to use it instead of the default Dirt sample library.

**Architecture:** Generate a small redistributable WAV kit from deterministic local synthesis, publish it under `public/samples/techno-kit`, and expose both a Strudel sample map and app metadata manifest. Update the music generators to select semantic sample names by musical role while preserving the existing `GeneratedPiece` contract and 45-second timeline.

**Tech Stack:** Vite, React, TypeScript, Vitest, Node.js scripts, Strudel local sample maps.

---

## Scope

This plan implements the sample-kit phase only. The standalone Mac app is intentionally left for a later plan after local browser playback with the built-in sample map is verified.

## File Map

- Create: `scripts/generate-techno-kit.mjs` - deterministic WAV synthesis script for the bundled kit.
- Create: `public/samples/techno-kit/README.md` - licensing and source notes for the generated samples.
- Create: `public/samples/techno-kit/manifest.json` - app metadata for role, tags, license, and file paths.
- Create: `public/samples/techno-kit/strudel.json` - Strudel sample map loaded by generated code.
- Create: `src/music/technoKit.ts` - TypeScript role helpers and semantic sample-name groups.
- Modify: `src/music/ruleBasedGenerator.ts` - generate role-aware Strudel code using the built-in kit.
- Modify: `src/music/templates.ts` - replace existing templates with built-in kit templates.
- Modify: `src/music/generators.test.ts` - assert built-in kit usage and removal of Dirt dependency.
- Modify: `package.json` - add a `samples:generate` script.

---

### Task 1: Add Deterministic Kit Generation

**Files:**
- Create: `scripts/generate-techno-kit.mjs`
- Modify: `package.json`
- Create after script run: `public/samples/techno-kit/**/*.wav`
- Create after script run: `public/samples/techno-kit/manifest.json`
- Create after script run: `public/samples/techno-kit/strudel.json`
- Create after script run: `public/samples/techno-kit/README.md`

- [ ] **Step 1: Add the npm script**

Edit `package.json` and add `samples:generate` inside `scripts`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "samples:generate": "node scripts/generate-techno-kit.mjs"
  }
}
```

- [ ] **Step 2: Create the sample generation script**

Create `scripts/generate-techno-kit.mjs`:

```js
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kitRoot = join(root, 'public', 'samples', 'techno-kit');
const sampleRate = 44100;

const samples = [
  { name: 'kick_dry', role: 'kicks', seconds: 0.55, tags: ['dry', '909', 'groove'], synth: kick({ drive: 0.8, tail: 0.28, pitch: 55 }) },
  { name: 'kick_hard', role: 'kicks', seconds: 0.62, tags: ['hard', '909', 'peak'], synth: kick({ drive: 1.5, tail: 0.34, pitch: 53 }) },
  { name: 'kick_distorted', role: 'kicks', seconds: 0.7, tags: ['distorted', 'industrial', 'peak'], synth: kick({ drive: 2.4, tail: 0.42, pitch: 50 }) },
  { name: 'kick_short', role: 'kicks', seconds: 0.36, tags: ['short', 'punch', 'intro'], synth: kick({ drive: 1, tail: 0.18, pitch: 60 }) },
  { name: 'rumble_c', role: 'rumbles', seconds: 1.35, tags: ['rumble', 'dark', 'c'], synth: rumble({ frequency: 32.7, drive: 1.6 }) },
  { name: 'rumble_f', role: 'rumbles', seconds: 1.35, tags: ['rumble', 'dark', 'f'], synth: rumble({ frequency: 43.65, drive: 1.5 }) },
  { name: 'rumble_tail', role: 'rumbles', seconds: 1.1, tags: ['kick-tail', 'industrial'], synth: rumble({ frequency: 38, drive: 1.9 }) },
  { name: 'sub_drone', role: 'rumbles', seconds: 1.6, tags: ['sub', 'break'], synth: drone({ frequency: 36 }) },
  { name: 'hat_tight', role: 'hats', seconds: 0.16, tags: ['closed', 'tight', 'groove'], synth: noiseHit({ decay: 0.055, highpass: 8000, tone: 0.4 }) },
  { name: 'hat_metal', role: 'hats', seconds: 0.2, tags: ['closed', 'metallic', 'industrial'], synth: metallicHit({ decay: 0.09, base: 6200 }) },
  { name: 'hat_open', role: 'hats', seconds: 0.55, tags: ['open', 'pressure'], synth: noiseHit({ decay: 0.24, highpass: 6200, tone: 0.65 }) },
  { name: 'ride_pressure', role: 'hats', seconds: 0.7, tags: ['ride', 'peak', 'metallic'], synth: metallicHit({ decay: 0.36, base: 4200 }) },
  { name: 'clap_dry', role: 'snares-claps', seconds: 0.32, tags: ['clap', 'dry'], synth: clap({ industrial: false }) },
  { name: 'clap_industrial', role: 'snares-claps', seconds: 0.42, tags: ['clap', 'industrial', 'peak'], synth: clap({ industrial: true }) },
  { name: 'rim_short', role: 'snares-claps', seconds: 0.16, tags: ['rim', 'fracture'], synth: rim({ frequency: 980 }) },
  { name: 'snare_snap', role: 'snares-claps', seconds: 0.26, tags: ['snare', 'short'], synth: snare() },
  { name: 'metal_hit', role: 'percussion', seconds: 0.42, tags: ['metal', 'accent'], synth: metallicHit({ decay: 0.22, base: 1100 }) },
  { name: 'machine_tick', role: 'percussion', seconds: 0.12, tags: ['tick', 'machine'], synth: rim({ frequency: 2400 }) },
  { name: 'noise_shot', role: 'percussion', seconds: 0.25, tags: ['noise', 'accent'], synth: noiseHit({ decay: 0.11, highpass: 2500, tone: 0.75 }) },
  { name: 'sync_accent', role: 'percussion', seconds: 0.24, tags: ['syncopated', 'accent'], synth: metallicHit({ decay: 0.12, base: 1800 }) },
  { name: 'stab_minor', role: 'stabs', seconds: 0.75, tags: ['minor', 'dark', 'detroit'], synth: chord([261.63, 311.13, 392], 0.48) },
  { name: 'stab_dark', role: 'stabs', seconds: 0.7, tags: ['atonal', 'dark', 'industrial'], synth: chord([130.81, 185, 277.18], 0.55) },
  { name: 'stab_filtered', role: 'stabs', seconds: 0.65, tags: ['filtered', 'break'], synth: chord([196, 233.08, 293.66], 0.38) },
  { name: 'alarm_bell', role: 'stabs', seconds: 0.55, tags: ['alarm', 'bell', 'return'], synth: metallicHit({ decay: 0.32, base: 1320 }) },
  { name: 'fx_riser', role: 'fx', seconds: 1.4, tags: ['riser', 'peak'], synth: sweep({ up: true }) },
  { name: 'fx_impact', role: 'fx', seconds: 0.8, tags: ['impact', 'return'], synth: impact() },
  { name: 'fx_noise_sweep', role: 'fx', seconds: 1.1, tags: ['noise', 'sweep', 'break'], synth: sweep({ up: false }) },
  { name: 'fx_room_hit', role: 'fx', seconds: 0.65, tags: ['room', 'short'], synth: roomHit() },
];

await mkdir(kitRoot, { recursive: true });

const manifest = {
  id: 'built-in-techno-kit-v1',
  name: 'Built-In Techno Kit v1',
  description: 'Self-generated Detroit 909 pressure and industrial club weight sample kit.',
  license: 'Project-owned generated audio; redistributable with this application.',
  sampleRate,
  samples: [],
};
const strudelMap = {};

for (const sample of samples) {
  const dir = join(kitRoot, sample.role);
  const wavPath = join(dir, `${sample.name}.wav`);
  const publicPath = `${sample.role}/${sample.name}.wav`;
  await mkdir(dir, { recursive: true });
  await writeFile(wavPath, encodeWav(render(sample.seconds, sample.synth)));
  manifest.samples.push({
    name: sample.name,
    role: sample.role,
    path: publicPath,
    license: manifest.license,
    tags: sample.tags,
  });
  strudelMap[sample.name] = publicPath;
}

await writeFile(join(kitRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
await writeFile(join(kitRoot, 'strudel.json'), `${JSON.stringify(strudelMap, null, 2)}\n`);
await writeFile(
  join(kitRoot, 'README.md'),
  `# Built-In Techno Kit v1

This kit is generated by \`npm run samples:generate\` from deterministic synthesis code in \`scripts/generate-techno-kit.mjs\`.

The audio files are project-owned generated assets and are redistributable with this application. Do not replace them with third-party sample-pack files unless the license explicitly permits redistribution of raw samples inside software.
`,
);

function render(seconds, synth) {
  const total = Math.max(1, Math.round(seconds * sampleRate));
  const buffer = new Float32Array(total);
  for (let index = 0; index < total; index += 1) {
    const time = index / sampleRate;
    buffer[index] = clamp(synth(time, seconds));
  }
  normalize(buffer, 0.94);
  return buffer;
}

function kick({ drive, tail, pitch }) {
  return (time) => {
    const env = Math.exp(-time / tail);
    const click = Math.exp(-time / 0.006) * noise(time * 999) * 0.24;
    const freq = pitch + 88 * Math.exp(-time / 0.045);
    return saturate(Math.sin(2 * Math.PI * freq * time) * env * 1.25 + click, drive);
  };
}

function rumble({ frequency, drive }) {
  return (time) => {
    const env = Math.exp(-time / 0.9);
    const mod = 0.7 + 0.3 * Math.sin(2 * Math.PI * 3.5 * time);
    return saturate(Math.sin(2 * Math.PI * frequency * time) * env * mod + noise(time * 91) * env * 0.08, drive);
  };
}

function drone({ frequency }) {
  return (time) => {
    const env = Math.exp(-time / 1.2);
    return saturate((Math.sin(2 * Math.PI * frequency * time) + Math.sin(2 * Math.PI * frequency * 1.51 * time) * 0.24) * env, 1.3);
  };
}

function noiseHit({ decay, highpass, tone }) {
  return (time) => {
    const env = Math.exp(-time / decay);
    const carrier = Math.sin(2 * Math.PI * highpass * time) * tone;
    return (noise(time * 16000) * 0.74 + carrier * 0.26) * env;
  };
}

function metallicHit({ decay, base }) {
  const partials = [1, 1.41, 1.73, 2.19, 2.91];
  return (time) => {
    const env = Math.exp(-time / decay);
    return partials.reduce((sum, ratio, partialIndex) => {
      return sum + Math.sin(2 * Math.PI * base * ratio * time) * env * (0.32 / (partialIndex + 1));
    }, noise(time * 6000) * env * 0.06);
  };
}

function clap({ industrial }) {
  return (time) => {
    const burst =
      Math.exp(-Math.abs(time - 0.012) / 0.012) +
      Math.exp(-Math.abs(time - 0.028) / 0.014) +
      Math.exp(-Math.abs(time - 0.046) / 0.018);
    const tail = Math.exp(-time / (industrial ? 0.16 : 0.08));
    return saturate(noise(time * 9500) * (burst * 0.28 + tail * 0.32), industrial ? 2.2 : 1.1);
  };
}

function rim({ frequency }) {
  return (time) => {
    const env = Math.exp(-time / 0.045);
    return Math.sin(2 * Math.PI * frequency * time) * env + noise(time * 12000) * env * 0.15;
  };
}

function snare() {
  return (time) => {
    const env = Math.exp(-time / 0.08);
    return noise(time * 11000) * env * 0.7 + Math.sin(2 * Math.PI * 190 * time) * Math.exp(-time / 0.05) * 0.35;
  };
}

function chord(frequencies, decay) {
  return (time) => {
    const env = Math.exp(-time / decay);
    return saturate(frequencies.reduce((sum, frequency) => sum + Math.sin(2 * Math.PI * frequency * time) * 0.22, 0) * env, 1.7);
  };
}

function sweep({ up }) {
  return (time, seconds) => {
    const progress = Math.min(1, time / seconds);
    const freq = up ? 400 + progress * 5400 : 6200 - progress * 5200;
    const env = Math.sin(Math.PI * progress);
    return noise(time * freq) * env * 0.55;
  };
}

function impact() {
  return (time) => kick({ drive: 2.1, tail: 0.5, pitch: 45 })(time) + noise(time * 2200) * Math.exp(-time / 0.18) * 0.2;
}

function roomHit() {
  return (time) => metallicHit({ decay: 0.24, base: 760 })(time) + noise(time * 2000) * Math.exp(-time / 0.3) * 0.12;
}

function noise(value) {
  const x = Math.sin(value * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function saturate(value, drive) {
  return Math.tanh(value * drive);
}

function clamp(value) {
  return Math.max(-1, Math.min(1, value));
}

function normalize(buffer, target) {
  let peak = 0;
  for (const sample of buffer) peak = Math.max(peak, Math.abs(sample));
  if (peak === 0) return;
  const gain = target / peak;
  for (let index = 0; index < buffer.length; index += 1) buffer[index] *= gain;
}

function encodeWav(samples) {
  const bytesPerSample = 2;
  const blockAlign = bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let index = 0; index < samples.length; index += 1) {
    buffer.writeInt16LE(Math.round(clamp(samples[index]) * 32767), 44 + index * 2);
  }

  return buffer;
}
```

- [ ] **Step 3: Generate the kit**

Run:

```bash
npm run samples:generate
```

Expected: command exits with status 0 and creates `public/samples/techno-kit/strudel.json`, `manifest.json`, `README.md`, and WAV files in each role directory.

- [ ] **Step 4: Inspect generated assets**

Run:

```bash
node -e "const fs=require('fs'); const m=JSON.parse(fs.readFileSync('public/samples/techno-kit/manifest.json','utf8')); const s=JSON.parse(fs.readFileSync('public/samples/techno-kit/strudel.json','utf8')); console.log(m.samples.length, Object.keys(s).length, m.samples[0].name)"
```

Expected:

```text
28 28 kick_dry
```

- [ ] **Step 5: Commit**

```bash
git add package.json scripts/generate-techno-kit.mjs public/samples/techno-kit
git commit -m "feat: add built-in techno sample kit"
```

---

### Task 2: Add Kit Metadata Helpers

**Files:**
- Create: `src/music/technoKit.ts`
- Modify: `src/music/generators.test.ts`

- [ ] **Step 1: Add failing tests for kit constants**

Append these tests to `src/music/generators.test.ts`:

```ts
import { TECHNO_KIT_SAMPLE_MAP_PATH, TECHNO_KIT_SAMPLES, pickKitSample } from './technoKit';

describe('techno kit metadata', () => {
  it('points generated code at the local Strudel sample map', () => {
    expect(TECHNO_KIT_SAMPLE_MAP_PATH).toBe('/samples/techno-kit/strudel.json');
  });

  it('exposes semantic role groups for Detroit and industrial techno', () => {
    expect(TECHNO_KIT_SAMPLES.kicks).toContain('kick_hard');
    expect(TECHNO_KIT_SAMPLES.rumbles).toContain('rumble_c');
    expect(TECHNO_KIT_SAMPLES.hats).toContain('hat_metal');
    expect(TECHNO_KIT_SAMPLES.stabs).toContain('stab_dark');
  });

  it('picks deterministic samples from a role', () => {
    expect(pickKitSample('kicks', 4)).toBe(pickKitSample('kicks', 4));
    expect(TECHNO_KIT_SAMPLES.kicks).toContain(pickKitSample('kicks', 4));
  });
});
```

- [ ] **Step 2: Run the failing tests**

Run:

```bash
npm test -- src/music/generators.test.ts
```

Expected: FAIL because `./technoKit` does not exist.

- [ ] **Step 3: Create `src/music/technoKit.ts`**

```ts
export const TECHNO_KIT_SAMPLE_MAP_PATH = '/samples/techno-kit/strudel.json';

export const TECHNO_KIT_SAMPLES = {
  kicks: ['kick_dry', 'kick_hard', 'kick_distorted', 'kick_short'],
  rumbles: ['rumble_c', 'rumble_f', 'rumble_tail', 'sub_drone'],
  hats: ['hat_tight', 'hat_metal', 'hat_open', 'ride_pressure'],
  snaresClaps: ['clap_dry', 'clap_industrial', 'rim_short', 'snare_snap'],
  percussion: ['metal_hit', 'machine_tick', 'noise_shot', 'sync_accent'],
  stabs: ['stab_minor', 'stab_dark', 'stab_filtered', 'alarm_bell'],
  fx: ['fx_riser', 'fx_impact', 'fx_noise_sweep', 'fx_room_hit'],
} as const;

export type TechnoKitRole = keyof typeof TECHNO_KIT_SAMPLES;
export type TechnoKitSampleName = (typeof TECHNO_KIT_SAMPLES)[TechnoKitRole][number];

export interface SampleRoleChoice {
  role: TechnoKitRole;
  preferredTags: string[];
  section: 'intro' | 'groove' | 'peak' | 'break' | 'outro';
  intensity: number;
}

export function pickKitSample(role: TechnoKitRole, seed: number, offset = 0): TechnoKitSampleName {
  const samples = TECHNO_KIT_SAMPLES[role];
  return samples[Math.abs(seed + offset) % samples.length];
}
```

- [ ] **Step 4: Run tests**

Run:

```bash
npm test -- src/music/generators.test.ts
```

Expected: PASS for techno kit metadata tests and existing tests.

- [ ] **Step 5: Commit**

```bash
git add src/music/technoKit.ts src/music/generators.test.ts
git commit -m "feat: add techno kit metadata helpers"
```

---

### Task 3: Update Rule-Based Generation

**Files:**
- Modify: `src/music/ruleBasedGenerator.ts`
- Modify: `src/music/generators.test.ts`

- [ ] **Step 1: Replace the old role test with built-in kit expectations**

In `src/music/generators.test.ts`, replace the test named `generates high-pressure electro-techno roles instead of a soft loop` with:

```ts
  it('generates role-aware Strudel code using the built-in techno kit', async () => {
    const generator = new RuleBasedDetroitGenerator();
    const piece = await generator.generate({
      seed: 'mills-industrial-pressure',
      bpm: 142,
      visualMode: 'thermal-fluid',
      intensity: 0.9,
    });

    expect(piece.bpm).toBeGreaterThanOrEqual(140);
    expect(piece.strudelCode).toContain("samples('/samples/techno-kit/strudel.json')");
    expect(piece.strudelCode).not.toContain('github:tidalcycles/dirt-samples');
    expect(piece.strudelCode).toContain('style: Detroit 909 pressure + industrial club weight');
    expect(piece.strudelCode).toContain('Engine');
    expect(piece.strudelCode).toContain('Rumble');
    expect(piece.strudelCode).toContain('Fracture');
    expect(piece.strudelCode).toContain('Pressure');
    expect(piece.strudelCode).toMatch(/kick_(dry|hard|distorted|short)/);
    expect(piece.strudelCode).toMatch(/rumble_(c|f|tail)|sub_drone/);
    expect(piece.strudelCode).toMatch(/hat_(tight|metal|open)|ride_pressure/);
    expect(piece.strudelCode).toMatch(/clap_(dry|industrial)|rim_short|snare_snap/);
    expect(piece.strudelCode).toMatch(/stab_(minor|dark|filtered)|alarm_bell/);
  });
```

- [ ] **Step 2: Run the failing test**

Run:

```bash
npm test -- src/music/generators.test.ts
```

Expected: FAIL because the generator still references Dirt samples and old `RobotBass`/`OrbitSignal` roles.

- [ ] **Step 3: Update `src/music/ruleBasedGenerator.ts`**

Replace the imports and Strudel construction with role-aware kit selection:

```ts
import { cloneArrangementSections } from './sections';
import { TECHNO_KIT_SAMPLE_MAP_PATH, pickKitSample } from './technoKit';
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
    const enginePattern = pick(['<~ kick_dry*4 kick_hard*4 ~ kick_hard*4>', '<~ kick_short*4 kick_hard*4 ~ kick_distorted*4>', '<~ kick_dry*4 [kick_hard ~ kick_hard kick_hard] ~ kick_hard*4>'], seed, 1);
    const rumblePattern = pick(['<~ rumble_c ~ rumble_tail ~>', '<~ rumble_f rumble_tail ~ sub_drone>', '<~ sub_drone ~ rumble_c ~>'], seed, 3);
    const hatPattern = pick(['<~ hat_tight*8 ride_pressure*8 ~ ride_pressure*4>', '<~ [hat_tight hat_metal]*4 [hat_open ride_pressure]*4 ~ ride_pressure*4>', '<~ hat_metal*8 [hat_tight ride_pressure]*4 ~ hat_open*4>'], seed, 5);
    const fracturePattern = pick(['<~ rim_short snare_snap ~ rim_short ~ clap_dry rim_short>', '<~ clap_industrial rim_short rim_short snare_snap ~ rim_short clap_dry>', '<~ snare_snap ~ rim_short clap_industrial ~ sync_accent ~>'], seed, 7);
    const stabPattern = pick(['<~ ~ stab_minor ~ alarm_bell ~>', '<~ ~ stab_dark ~ stab_filtered ~>', '<~ ~ alarm_bell ~ stab_dark ~>'], seed, 9);
    const title = pick(['Dry Machine Pressure', 'Black Room Rumble', 'Metallic Return', 'Substructure Break'], seed, 11);
    const bpm = Math.max(140, Math.round(input.bpm));
    const kick = pickKitSample('kicks', seed, 13);
    const rumble = pickKitSample('rumbles', seed, 15);
    const hat = pickKitSample('hats', seed, 17);
    const clap = pickKitSample('snaresClaps', seed, 19);
    const stab = pickKitSample('stabs', seed, 21);
    const fx = pickKitSample('fx', seed, 23);
    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: input.intensity },
      { at: 18, type: 'structure-snap', strength: Math.min(1, input.intensity + 0.15) },
      { at: 30, type: 'density-drop', strength: 0.65 },
      { at: 38, type: 'nerve-pulse', strength: 0.45 },
    ];

    const strudelCode = `// ${title} - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// visual: ${input.visualMode}
// kit: built-in techno kit v1
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// selected voices: ${kick}, ${rumble}, ${hat}, ${clap}, ${stab}, ${fx}
setcps(${bpm}/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine: dry-to-hard 909 pressure with a distorted peak return
  s("${enginePattern}").gain("<.18 .88 1 0 .82>"),
  // Rumble: industrial low room under the kick, removed during the hard break
  s("${rumblePattern}").gain("<.14 .28 .42 .12 .3>").lpf("<420 520 760 280 500>"),
  // Pressure: hats and rides open the room at peak density
  s("${hatPattern}").gain("<.06 .28 .56 .08 .34>").room("<.04 .08 .18 .32 .12>"),
  // Fracture: rim, clap, and snare hits keep the machine off the obvious grid
  s("${fracturePattern}").gain("<0 .38 .58 .28 .24>"),
  // Stabs: dark Detroit/industrial accents, sparse until the return
  s("${stabPattern}").gain("<0 .06 .24 .1 .16>").delay("<0 .04 .1 .16 .08>").room("<.1 .16 .3 .52 .28>"),
  // FX: short pressure moves for break and return punctuation
  s("<~ ~ ${fx} ~ ${fx}>").gain("<0 0 .18 .26 .12>").room("<.12 .2 .38 .62 .34>")
)`;

    return {
      id: `rule-${seed}`,
      title,
      durationSeconds: 45,
      bpm,
      strudelCode,
      sections: cloneArrangementSections(),
      visualHints,
    };
  }
}
```

- [ ] **Step 4: Run tests**

Run:

```bash
npm test -- src/music/generators.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/music/ruleBasedGenerator.ts src/music/generators.test.ts
git commit -m "feat: use built-in techno kit in generator"
```

---

### Task 4: Rewrite Templates Around the Built-In Kit

**Files:**
- Modify: `src/music/templates.ts`
- Modify: `src/music/generators.test.ts`

- [ ] **Step 1: Update template tests**

Replace the two `TemplateVariantGenerator` tests in `src/music/generators.test.ts` with:

```ts
describe('TemplateVariantGenerator', () => {
  it('loads a known built-in kit template and preserves the generator contract', async () => {
    const generator = new TemplateVariantGenerator();
    const piece = await generator.generate({
      seed: 'machine',
      bpm: 144,
      visualMode: 'signal-organism',
      intensity: 0.6,
      templateId: 'dry-machine-pressure',
    });

    expect(piece.title).toContain('Dry Machine Pressure');
    expect(piece.durationSeconds).toBe(45);
    expect(piece.strudelCode).toContain('Dry Machine Pressure');
    expect(piece.strudelCode).toContain("samples('/samples/techno-kit/strudel.json')");
    expect(piece.strudelCode).not.toContain('github:tidalcycles/dirt-samples');
  });

  it('ships Detroit and industrial templates as the curated starting points', async () => {
    const generator = new TemplateVariantGenerator();
    const piece = await generator.generate({
      seed: 'rumble',
      bpm: 144,
      visualMode: 'thermal-fluid',
      intensity: 0.85,
      templateId: 'black-room-rumble',
    });

    expect(piece.title).toContain('Black Room Rumble');
    expect(piece.bpm).toBe(144);
    expect(piece.strudelCode).toContain('style: Detroit 909 pressure + industrial club weight');
    expect(piece.strudelCode).toContain('Rumble');
    expect(piece.strudelCode).toContain('Fracture');
    expect(piece.strudelCode).toContain('hard return');
  });
});
```

- [ ] **Step 2: Run the failing tests**

Run:

```bash
npm test -- src/music/generators.test.ts
```

Expected: FAIL because the template IDs and code still use the old template set.

- [ ] **Step 3: Replace `src/music/templates.ts` contents**

```ts
import { TECHNO_KIT_SAMPLE_MAP_PATH } from './technoKit';
import type { TemplateDefinition } from '../types/music';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'dry-machine-pressure',
    name: 'Dry Machine Pressure',
    description: 'Detroit 909 drive, dry hats, clipped rim fractures, and minimal rumble.',
    defaultBpm: 144,
    code: `// Dry Machine Pressure - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; built-in kit voices stay dry and mechanical.
setcps(144/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_dry*4 kick_hard*4 ~ kick_hard*4>").gain("<.18 .9 1 0 .82>"),
  // Rumble
  s("<~ rumble_c ~ ~ rumble_tail>").gain("<.08 .18 .24 .08 .16>").lpf("<360 420 520 280 440>"),
  // Pressure
  s("<~ hat_tight*8 [hat_tight ride_pressure]*8 ~ ride_pressure*4>").gain("<.06 .28 .54 .08 .32>"),
  // Fracture
  s("<~ rim_short snare_snap ~ rim_short ~ clap_dry rim_short>").gain("<0 .38 .56 .26 .22>"),
  // Stabs
  s("<~ ~ stab_minor ~ alarm_bell ~>").gain("<0 .04 .18 .08 .12>").room("<.08 .14 .26 .48 .24>")
)`,
  },
  {
    id: 'black-room-rumble',
    name: 'Black Room Rumble',
    description: 'Industrial low-end pressure, distorted kick return, and dense ride energy.',
    defaultBpm: 142,
    code: `// Black Room Rumble - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; rumble keeps the room alive through the break.
setcps(142/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_short*4 kick_hard*4 ~ kick_distorted*4>").gain("<.16 .92 1 0 .86>"),
  // Rumble
  s("<~ rumble_f rumble_tail ~ sub_drone>").gain("<.18 .32 .48 .18 .36>").lpf("<320 480 820 260 520>"),
  // Pressure
  s("<~ [hat_tight hat_metal]*4 ride_pressure*8 ~ [hat_open ride_pressure]*4>").gain("<.06 .3 .6 .1 .36>").room("<.08 .12 .22 .38 .18>"),
  // Fracture
  s("<~ clap_industrial rim_short rim_short snare_snap ~ rim_short clap_industrial>").gain("<0 .42 .62 .3 .26>"),
  // Stabs
  s("<~ ~ stab_dark ~ alarm_bell ~>").gain("<0 .06 .22 .1 .14>").delay("<0 .05 .12 .2 .1>").room("<.12 .2 .36 .58 .32>"),
  // FX
  s("<~ ~ fx_riser fx_noise_sweep fx_impact>").gain("<0 0 .16 .24 .12>")
)`,
  },
  {
    id: 'metallic-return',
    name: 'Metallic Return',
    description: 'Syncopated metal hits, alarm stabs, and a hard kick return after the break.',
    defaultBpm: 145,
    code: `// Metallic Return - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; metallic accents puncture the grid.
setcps(145/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_dry*4 [kick_hard ~ kick_hard kick_hard] ~ kick_distorted*4>").gain("<.18 .9 1 0 .84>"),
  // Rumble
  s("<~ rumble_c ~ rumble_tail ~>").gain("<.12 .26 .4 .12 .28>").lpf("<380 500 740 260 480>"),
  // Pressure
  s("<~ hat_metal*8 [hat_tight ride_pressure]*4 ~ ride_pressure*4>").gain("<.06 .32 .58 .1 .34>"),
  // Fracture
  s("<~ metal_hit machine_tick ~ rim_short sync_accent ~ clap_industrial>").gain("<0 .4 .6 .32 .24>"),
  // Stabs
  s("<~ ~ alarm_bell ~ stab_dark ~>").gain("<0 .08 .24 .12 .16>").delay("<0 .06 .14 .22 .12>").room("<.1 .2 .34 .6 .34>")
)`,
  },
  {
    id: 'substructure-break',
    name: 'Substructure Break',
    description: 'Deep rumble, sparse kick movement, and larger negative space before return.',
    defaultBpm: 140,
    code: `// Substructure Break - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; negative space makes the low end feel larger.
setcps(140/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_short*4 kick_dry*4 ~ kick_hard*4>").gain("<.12 .8 .94 0 .74>"),
  // Rumble
  s("<~ sub_drone rumble_c ~ rumble_tail>").gain("<.16 .34 .46 .22 .3>").lpf("<280 420 680 240 420>"),
  // Pressure
  s("<~ hat_tight*4 [hat_metal ~ hat_tight ride_pressure]*2 ~ ride_pressure*2>").gain("<.04 .22 .46 .08 .28>").room("<.08 .14 .26 .42 .22>"),
  // Fracture
  s("<~ rim_short ~ snare_snap ~ noise_shot ~ clap_dry>").gain("<0 .28 .44 .22 .18>"),
  // Stabs
  s("<~ ~ stab_filtered ~ alarm_bell ~>").gain("<0 .04 .18 .14 .1>").delay("<0 .05 .1 .18 .1>").room("<.12 .22 .38 .62 .36>"),
  // FX
  s("<~ ~ fx_noise_sweep ~ fx_room_hit>").gain("<0 0 .14 .24 .1>")
)`,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}
```

- [ ] **Step 4: Run tests**

Run:

```bash
npm test -- src/music/generators.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/music/templates.ts src/music/generators.test.ts
git commit -m "feat: rewrite templates for built-in techno kit"
```

---

### Task 5: Verify App Integration

**Files:**
- No new files expected.

- [ ] **Step 1: Run the full test suite**

Run:

```bash
npm test
```

Expected: all Vitest suites pass.

- [ ] **Step 2: Run the production build**

Run:

```bash
npm run build
```

Expected: TypeScript and Vite build complete successfully.

- [ ] **Step 3: Verify generated build includes sample map**

Run:

```bash
node -e "const fs=require('fs'); for (const p of ['dist/samples/techno-kit/strudel.json','dist/samples/techno-kit/manifest.json']) { if (!fs.existsSync(p)) throw new Error(p + ' missing'); } console.log('sample assets copied')"
```

Expected:

```text
sample assets copied
```

- [ ] **Step 4: Start the dev server**

Run:

```bash
npm run dev
```

Expected: Vite starts and prints a local URL such as `http://localhost:5173/`.

- [ ] **Step 5: Browser smoke test**

Open the local URL in the in-app browser. Generate a piece, confirm the code panel contains:

```js
samples('/samples/techno-kit/strudel.json')
```

Then press Play and Stop. Expected: app remains responsive, timeline advances on Play, and Stop resets playback.

- [ ] **Step 6: Commit any final verification fixes**

If verification required code changes, inspect the exact changed files:

```bash
git status --short
```

If `git status --short` lists changed files from the verification fix, add those listed files explicitly. For example, if the only listed file is `src/music/ruleBasedGenerator.ts`, run:

```bash
git add src/music/ruleBasedGenerator.ts
git commit -m "fix: complete techno kit integration"
```

If no files changed, skip this step.

---

## Self-Review

Spec coverage:

- Built-in kit v1: Task 1 creates generated WAV assets, manifest, sample map, and README.
- Licensing/source strategy: Task 1 README and manifest mark assets as project-owned generated audio.
- File and manifest shape: Task 1 writes the `public/samples/techno-kit` layout.
- Generator changes: Task 3 updates rule-based generation to use semantic kit voices.
- Templates: Task 4 rewrites the four templates around the built-in kit personalities.
- Strudel runtime decision: Tasks 3 and 4 keep Strudel and load a local sample map.
- Mac app direction: left out intentionally for a later plan because this sample-kit phase must be verified first.
- Testing and verification: Tasks 2-5 cover tests, build, generated assets, and browser smoke testing.

Placeholder scan:

- No placeholder tokens or unspecified test instructions are present.

Type consistency:

- `TechnoKitRole`, `TECHNO_KIT_SAMPLES`, `TECHNO_KIT_SAMPLE_MAP_PATH`, and `pickKitSample` are defined in Task 2 before use in Tasks 3 and 4.
- Template IDs in tests match the rewritten template IDs.
- Existing `GeneratedPiece`, `GenerationInput`, and `MusicGenerator` contracts remain unchanged.

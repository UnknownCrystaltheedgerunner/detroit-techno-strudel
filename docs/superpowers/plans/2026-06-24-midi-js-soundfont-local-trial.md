# MIDI.js Soundfont Local Trial Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a local MIDI.js Soundfonts audition layer so the current Strudel visualizer can test richer browser-playable tones without replacing Strudel.

**Architecture:** Download a small FluidR3_GM instrument subset under `public/samples`, describe those assets through a typed manifest, load each MIDI.js instrument script in isolation, and play decoded note buffers through Web Audio. React owns the selected instrument and audition status; visuals receive a short note pulse without depending on SoundFont internals.

**Tech Stack:** Vite, React 18, TypeScript, Vitest, Web Audio API, MIDI.js Soundfonts FluidR3_GM browser instrument scripts.

## Global Constraints

- Use MIDI.js Soundfonts as the source.
- Start with the FluidR3_GM set because its CC-BY 3.0 license is simpler than CC-BY-SA sources.
- Download only a focused subset of instruments, not the full repository.
- Place downloaded files under `public/samples/midi-js-soundfonts/FluidR3_GM/`.
- Add attribution at `public/samples/midi-js-soundfonts/ATTRIBUTION.md`.
- Keep Strudel as the existing music system for this experiment.
- Add a separate lightweight SoundFont playback layer.
- Do not add a full sequencer, MIDI input, export, or deep Strudel integration.
- Missing or failed soundfont loads must be visible and non-fatal.

---

## File Structure

- Create `public/samples/midi-js-soundfonts/FluidR3_GM/`: local MIDI.js instrument files.
- Create `public/samples/midi-js-soundfonts/ATTRIBUTION.md`: source and license attribution.
- Create `src/soundfonts/instruments.ts`: typed list of available local trial instruments.
- Create `src/soundfonts/midiJsSoundfont.ts`: parser/loader for MIDI.js instrument scripts.
- Create `src/soundfonts/midiJsSoundfont.test.ts`: unit tests for script parsing and errors.
- Create `src/soundfonts/SoundfontPlayer.ts`: small Web Audio player that decodes samples and triggers note buffers.
- Create `src/soundfonts/SoundfontPlayer.test.ts`: unit tests for player behavior with mocked audio APIs.
- Create `src/ui/SoundfontAudition.tsx`: compact instrument selector and audition button.
- Create `src/ui/SoundfontAudition.test.tsx`: UI tests for selection, trigger, and failure status.
- Modify `src/App.tsx`: own soundfont selection/status and pass note pulses to visuals.
- Modify `src/visuals/VisualStage.tsx`: accept a note pulse prop and blend it into the existing hint uniform.
- Modify `src/styles.css`: add compact audition control styles.

---

### Task 1: Local Soundfont Assets and Manifest

**Files:**
- Create: `public/samples/midi-js-soundfonts/FluidR3_GM/`
- Create: `public/samples/midi-js-soundfonts/ATTRIBUTION.md`
- Create: `src/soundfonts/instruments.ts`
- Test: `src/soundfonts/instruments.test.ts`

**Interfaces:**
- Produces: `SOUNDFONT_BASE_PATH: string`
- Produces: `SoundfontInstrument { id: string; label: string; fileName: string; defaultNotes: number[] }`
- Produces: `SOUNDFONT_INSTRUMENTS: SoundfontInstrument[]`
- Produces: `getSoundfontInstrument(id: string): SoundfontInstrument | undefined`

- [ ] **Step 1: Download the focused FluidR3_GM files**

Run these commands from `/Users/shengchangmao/Documents/musicvisual`:

```bash
mkdir -p public/samples/midi-js-soundfonts/FluidR3_GM
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/synth_bass_1-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/synth_bass_1-mp3.js
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/synth_bass_2-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/synth_bass_2-mp3.js
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/lead_1_square-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/lead_1_square-mp3.js
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/lead_2_sawtooth-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/lead_2_sawtooth-mp3.js
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/pad_2_warm-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/pad_2_warm-mp3.js
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/fx_3_crystal-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/fx_3_crystal-mp3.js
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/electric_piano_1-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/electric_piano_1-mp3.js
curl -L -o public/samples/midi-js-soundfonts/FluidR3_GM/synth_drum-mp3.js https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/synth_drum-mp3.js
```

Expected: each file exists and contains `MIDI.Soundfont`.

- [ ] **Step 2: Add attribution**

Create `public/samples/midi-js-soundfonts/ATTRIBUTION.md` with:

```markdown
# MIDI.js Soundfonts Attribution

This project includes a focused local subset of MIDI.js Soundfonts for browser-based auditioning.

Source repository: https://github.com/gleitz/midi-js-soundfonts

Instrument set: FluidR3_GM

License: FluidR3_GM is distributed under Creative Commons Attribution 3.0. Keep this attribution with redistributed copies of the local soundfont files.

The local files are stored under `public/samples/midi-js-soundfonts/FluidR3_GM/`.
```

- [ ] **Step 3: Write the failing manifest test**

Create `src/soundfonts/instruments.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { SOUNDFONT_BASE_PATH, SOUNDFONT_INSTRUMENTS, getSoundfontInstrument } from './instruments';

describe('soundfont instruments manifest', () => {
  it('lists the focused FluidR3_GM trial instruments', () => {
    expect(SOUNDFONT_BASE_PATH).toBe('/samples/midi-js-soundfonts/FluidR3_GM');
    expect(SOUNDFONT_INSTRUMENTS.map((instrument) => instrument.id)).toEqual([
      'synth_bass_1',
      'synth_bass_2',
      'lead_1_square',
      'lead_2_sawtooth',
      'pad_2_warm',
      'fx_3_crystal',
      'electric_piano_1',
      'synth_drum',
    ]);
  });

  it('resolves an instrument by id', () => {
    expect(getSoundfontInstrument('lead_2_sawtooth')).toEqual({
      id: 'lead_2_sawtooth',
      label: 'Lead 2 Sawtooth',
      fileName: 'lead_2_sawtooth-mp3.js',
      defaultNotes: [48, 55, 60, 67],
    });
  });
});
```

- [ ] **Step 4: Run the failing manifest test**

Run:

```bash
npm test -- src/soundfonts/instruments.test.ts
```

Expected: FAIL because `src/soundfonts/instruments.ts` does not exist.

- [ ] **Step 5: Implement the manifest**

Create `src/soundfonts/instruments.ts`:

```ts
export const SOUNDFONT_BASE_PATH = '/samples/midi-js-soundfonts/FluidR3_GM';

export interface SoundfontInstrument {
  id: string;
  label: string;
  fileName: string;
  defaultNotes: number[];
}

export const SOUNDFONT_INSTRUMENTS: SoundfontInstrument[] = [
  { id: 'synth_bass_1', label: 'Synth Bass 1', fileName: 'synth_bass_1-mp3.js', defaultNotes: [36, 43, 48, 55] },
  { id: 'synth_bass_2', label: 'Synth Bass 2', fileName: 'synth_bass_2-mp3.js', defaultNotes: [36, 41, 48, 53] },
  { id: 'lead_1_square', label: 'Lead 1 Square', fileName: 'lead_1_square-mp3.js', defaultNotes: [60, 63, 67, 72] },
  { id: 'lead_2_sawtooth', label: 'Lead 2 Sawtooth', fileName: 'lead_2_sawtooth-mp3.js', defaultNotes: [48, 55, 60, 67] },
  { id: 'pad_2_warm', label: 'Pad 2 Warm', fileName: 'pad_2_warm-mp3.js', defaultNotes: [48, 55, 60, 64] },
  { id: 'fx_3_crystal', label: 'FX 3 Crystal', fileName: 'fx_3_crystal-mp3.js', defaultNotes: [60, 67, 72, 79] },
  { id: 'electric_piano_1', label: 'Electric Piano 1', fileName: 'electric_piano_1-mp3.js', defaultNotes: [48, 55, 60, 64] },
  { id: 'synth_drum', label: 'Synth Drum', fileName: 'synth_drum-mp3.js', defaultNotes: [36, 38, 42, 46] },
];

export function getSoundfontInstrument(id: string) {
  return SOUNDFONT_INSTRUMENTS.find((instrument) => instrument.id === id);
}
```

- [ ] **Step 6: Verify local asset files**

Run:

```bash
for file in synth_bass_1 synth_bass_2 lead_1_square lead_2_sawtooth pad_2_warm fx_3_crystal electric_piano_1 synth_drum; do test -s "public/samples/midi-js-soundfonts/FluidR3_GM/${file}-mp3.js" || exit 1; done
```

Expected: command exits 0.

- [ ] **Step 7: Run the manifest test**

Run:

```bash
npm test -- src/soundfonts/instruments.test.ts
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add public/samples/midi-js-soundfonts src/soundfonts/instruments.ts src/soundfonts/instruments.test.ts
git commit -m "feat: add local MIDI.js soundfont manifest"
```

---

### Task 2: MIDI.js Script Loader

**Files:**
- Create: `src/soundfonts/midiJsSoundfont.ts`
- Test: `src/soundfonts/midiJsSoundfont.test.ts`

**Interfaces:**
- Consumes: `SoundfontInstrument` from `src/soundfonts/instruments.ts`
- Produces: `MidiJsNoteMap = Record<string, string>`
- Produces: `parseMidiJsSoundfontScript(script: string): MidiJsNoteMap`
- Produces: `loadMidiJsSoundfont(instrument: SoundfontInstrument, fetchImpl?: typeof fetch): Promise<MidiJsNoteMap>`

- [ ] **Step 1: Write the failing parser/loader tests**

Create `src/soundfonts/midiJsSoundfont.test.ts`:

```ts
import { describe, expect, it, vi } from 'vitest';
import type { SoundfontInstrument } from './instruments';
import { loadMidiJsSoundfont, parseMidiJsSoundfontScript } from './midiJsSoundfont';

const instrument: SoundfontInstrument = {
  id: 'lead_2_sawtooth',
  label: 'Lead 2 Sawtooth',
  fileName: 'lead_2_sawtooth-mp3.js',
  defaultNotes: [48, 55, 60, 67],
};

describe('parseMidiJsSoundfontScript', () => {
  it('extracts note data from a MIDI.js instrument script', () => {
    const script = 'if (typeof MIDI === "undefined") MIDI = {}; MIDI.Soundfont = MIDI.Soundfont || {}; MIDI.Soundfont.lead_2_sawtooth = {"C4":"data:audio/mp3;base64,AAAA","D#4":"data:audio/mp3;base64,BBBB"};';

    expect(parseMidiJsSoundfontScript(script)).toEqual({
      C4: 'data:audio/mp3;base64,AAAA',
      'D#4': 'data:audio/mp3;base64,BBBB',
    });
  });

  it('throws a readable error when the script has no assignment', () => {
    expect(() => parseMidiJsSoundfontScript('console.log("empty")')).toThrow('No MIDI.js Soundfont assignment found.');
  });
});

describe('loadMidiJsSoundfont', () => {
  it('fetches and parses the local instrument file', async () => {
    const fetchImpl = vi.fn(async () => new Response('MIDI.Soundfont.lead_2_sawtooth = {"C4":"data:audio/mp3;base64,AAAA"};'));

    await expect(loadMidiJsSoundfont(instrument, fetchImpl)).resolves.toEqual({
      C4: 'data:audio/mp3;base64,AAAA',
    });
    expect(fetchImpl).toHaveBeenCalledWith('/samples/midi-js-soundfonts/FluidR3_GM/lead_2_sawtooth-mp3.js');
  });

  it('throws a readable error on a failed response', async () => {
    const fetchImpl = vi.fn(async () => new Response('Not found', { status: 404 }));

    await expect(loadMidiJsSoundfont(instrument, fetchImpl)).rejects.toThrow('Unable to load Lead 2 Sawtooth soundfont.');
  });
});
```

- [ ] **Step 2: Run the failing loader tests**

Run:

```bash
npm test -- src/soundfonts/midiJsSoundfont.test.ts
```

Expected: FAIL because `midiJsSoundfont.ts` does not exist.

- [ ] **Step 3: Implement the loader**

Create `src/soundfonts/midiJsSoundfont.ts`:

```ts
import { SOUNDFONT_BASE_PATH, type SoundfontInstrument } from './instruments';

export type MidiJsNoteMap = Record<string, string>;

export function parseMidiJsSoundfontScript(script: string): MidiJsNoteMap {
  const assignmentStart = script.search(/MIDI\.Soundfont\.[a-z0-9_]+\s*=/);
  const assignmentEnd = script.lastIndexOf(';');

  if (assignmentStart === -1 || assignmentEnd === -1 || assignmentEnd <= assignmentStart) {
    throw new Error('No MIDI.js Soundfont assignment found.');
  }

  const assignment = script.slice(assignmentStart, assignmentEnd);
  const jsonStart = assignment.indexOf('{');

  if (jsonStart === -1) {
    throw new Error('No MIDI.js Soundfont assignment found.');
  }

  const parsed = JSON.parse(assignment.slice(jsonStart)) as unknown;

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('MIDI.js Soundfont data is not a note map.');
  }

  return parsed as MidiJsNoteMap;
}

export async function loadMidiJsSoundfont(
  instrument: SoundfontInstrument,
  fetchImpl: typeof fetch = fetch,
): Promise<MidiJsNoteMap> {
  const response = await fetchImpl(`${SOUNDFONT_BASE_PATH}/${instrument.fileName}`);

  if (!response.ok) {
    throw new Error(`Unable to load ${instrument.label} soundfont.`);
  }

  return parseMidiJsSoundfontScript(await response.text());
}
```

- [ ] **Step 4: Run the loader tests**

Run:

```bash
npm test -- src/soundfonts/midiJsSoundfont.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/soundfonts/midiJsSoundfont.ts src/soundfonts/midiJsSoundfont.test.ts
git commit -m "feat: load MIDI.js soundfont scripts"
```

---

### Task 3: Web Audio Soundfont Player

**Files:**
- Create: `src/soundfonts/SoundfontPlayer.ts`
- Test: `src/soundfonts/SoundfontPlayer.test.ts`

**Interfaces:**
- Consumes: `SoundfontInstrument`, `MidiJsNoteMap`, `loadMidiJsSoundfont`
- Produces: `SoundfontPlayer`
- Produces: `loadInstrument(instrument: SoundfontInstrument): Promise<void>`
- Produces: `playNotes(noteNumbers: number[], options?: { durationSeconds?: number; staggerSeconds?: number }): Promise<void>`

- [ ] **Step 1: Write the failing player tests**

Create `src/soundfonts/SoundfontPlayer.test.ts`:

```ts
import { describe, expect, it, vi } from 'vitest';
import type { SoundfontInstrument } from './instruments';
import { SoundfontPlayer } from './SoundfontPlayer';

const instrument: SoundfontInstrument = {
  id: 'lead_2_sawtooth',
  label: 'Lead 2 Sawtooth',
  fileName: 'lead_2_sawtooth-mp3.js',
  defaultNotes: [48, 55, 60, 67],
};

function createAudioContextMock() {
  const startedAt: number[] = [];
  const stoppedAt: number[] = [];
  const destination = {};
  const gain = { gain: { value: 0 }, connect: vi.fn() };
  const source = {
    buffer: null as AudioBuffer | null,
    connect: vi.fn(),
    start: vi.fn((time: number) => startedAt.push(time)),
    stop: vi.fn((time: number) => stoppedAt.push(time)),
  };

  return {
    context: {
      currentTime: 10,
      destination,
      resume: vi.fn(async () => undefined),
      decodeAudioData: vi.fn(async () => ({ duration: 1 }) as AudioBuffer),
      createGain: vi.fn(() => gain),
      createBufferSource: vi.fn(() => source),
    } as unknown as AudioContext,
    gain,
    source,
    startedAt,
    stoppedAt,
  };
}

describe('SoundfontPlayer', () => {
  it('loads an instrument and plays note buffers with staggered starts', async () => {
    const audio = createAudioContextMock();
    const loadSoundfont = vi.fn(async () => ({
      C3: 'data:audio/mp3;base64,AAAA',
      G3: 'data:audio/mp3;base64,BBBB',
    }));
    const player = new SoundfontPlayer({
      audioContext: audio.context,
      loadSoundfont,
      fetchArrayBuffer: async () => new ArrayBuffer(4),
    });

    await player.loadInstrument(instrument);
    await player.playNotes([48, 55], { durationSeconds: 0.4, staggerSeconds: 0.1 });

    expect(loadSoundfont).toHaveBeenCalledWith(instrument);
    expect(audio.context.resume).toHaveBeenCalled();
    expect(audio.context.createBufferSource).toHaveBeenCalledTimes(2);
    expect(audio.startedAt).toEqual([10, 10.1]);
    expect(audio.stoppedAt).toEqual([10.4, 10.5]);
  });

  it('throws when playing before an instrument is loaded', async () => {
    const audio = createAudioContextMock();
    const player = new SoundfontPlayer({
      audioContext: audio.context,
      loadSoundfont: async () => ({}),
      fetchArrayBuffer: async () => new ArrayBuffer(4),
    });

    await expect(player.playNotes([48])).rejects.toThrow('No soundfont instrument is loaded.');
  });
});
```

- [ ] **Step 2: Run the failing player tests**

Run:

```bash
npm test -- src/soundfonts/SoundfontPlayer.test.ts
```

Expected: FAIL because `SoundfontPlayer.ts` does not exist.

- [ ] **Step 3: Implement the player**

Create `src/soundfonts/SoundfontPlayer.ts`:

```ts
import type { SoundfontInstrument } from './instruments';
import { loadMidiJsSoundfont, type MidiJsNoteMap } from './midiJsSoundfont';

interface SoundfontPlayerOptions {
  audioContext?: AudioContext;
  loadSoundfont?: (instrument: SoundfontInstrument) => Promise<MidiJsNoteMap>;
  fetchArrayBuffer?: (dataUrl: string) => Promise<ArrayBuffer>;
}

interface PlayOptions {
  durationSeconds?: number;
  staggerSeconds?: number;
}

const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiNoteToName(noteNumber: number) {
  const octave = Math.floor(noteNumber / 12) - 1;
  return `${noteNames[noteNumber % 12]}${octave}`;
}

async function defaultFetchArrayBuffer(dataUrl: string) {
  const response = await fetch(dataUrl);
  return response.arrayBuffer();
}

function createAudioContext() {
  return new window.AudioContext();
}

export class SoundfontPlayer {
  private audioContext: AudioContext;
  private loadSoundfont: (instrument: SoundfontInstrument) => Promise<MidiJsNoteMap>;
  private fetchArrayBuffer: (dataUrl: string) => Promise<ArrayBuffer>;
  private buffers = new Map<number, AudioBuffer>();
  private loadedInstrumentId = '';

  constructor(options: SoundfontPlayerOptions = {}) {
    this.audioContext = options.audioContext ?? createAudioContext();
    this.loadSoundfont = options.loadSoundfont ?? loadMidiJsSoundfont;
    this.fetchArrayBuffer = options.fetchArrayBuffer ?? defaultFetchArrayBuffer;
  }

  async loadInstrument(instrument: SoundfontInstrument) {
    if (this.loadedInstrumentId === instrument.id) {
      return;
    }

    const noteMap = await this.loadSoundfont(instrument);
    const nextBuffers = new Map<number, AudioBuffer>();

    await Promise.all(
      instrument.defaultNotes.map(async (noteNumber) => {
        const dataUrl = noteMap[midiNoteToName(noteNumber)];

        if (!dataUrl) {
          return;
        }

        const arrayBuffer = await this.fetchArrayBuffer(dataUrl);
        nextBuffers.set(noteNumber, await this.audioContext.decodeAudioData(arrayBuffer.slice(0)));
      }),
    );

    this.buffers = nextBuffers;
    this.loadedInstrumentId = instrument.id;
  }

  async playNotes(noteNumbers: number[], options: PlayOptions = {}) {
    if (!this.loadedInstrumentId) {
      throw new Error('No soundfont instrument is loaded.');
    }

    await this.audioContext.resume();

    const durationSeconds = options.durationSeconds ?? 0.7;
    const staggerSeconds = options.staggerSeconds ?? 0.08;
    const gain = this.audioContext.createGain();
    gain.gain.value = 0.68;
    gain.connect(this.audioContext.destination);

    noteNumbers.forEach((noteNumber, index) => {
      const buffer = this.buffers.get(noteNumber);

      if (!buffer) {
        return;
      }

      const source = this.audioContext.createBufferSource();
      const startAt = this.audioContext.currentTime + index * staggerSeconds;
      source.buffer = buffer;
      source.connect(gain);
      source.start(startAt);
      source.stop(startAt + durationSeconds);
    });
  }
}
```

- [ ] **Step 4: Run the player tests**

Run:

```bash
npm test -- src/soundfonts/SoundfontPlayer.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/soundfonts/SoundfontPlayer.ts src/soundfonts/SoundfontPlayer.test.ts
git commit -m "feat: add Web Audio soundfont player"
```

---

### Task 4: Audition UI

**Files:**
- Create: `src/ui/SoundfontAudition.tsx`
- Test: `src/ui/SoundfontAudition.test.tsx`

**Interfaces:**
- Consumes: `SoundfontInstrument`, `SOUNDFONT_INSTRUMENTS`
- Produces: `SoundfontAudition` React component
- Produces props: `{ selectedInstrumentId: string; status: string; isLoading: boolean; onInstrumentChange(id: string): void; onAudition(): void }`

- [ ] **Step 1: Write the failing UI tests**

Create `src/ui/SoundfontAudition.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SoundfontAudition } from './SoundfontAudition';

describe('SoundfontAudition', () => {
  it('selects an instrument and triggers audition', async () => {
    const user = userEvent.setup();
    const onInstrumentChange = vi.fn();
    const onAudition = vi.fn();

    render(
      <SoundfontAudition
        selectedInstrumentId="synth_bass_1"
        status="Ready"
        isLoading={false}
        onInstrumentChange={onInstrumentChange}
        onAudition={onAudition}
      />,
    );

    await user.selectOptions(screen.getByLabelText('Soundfont'), 'lead_2_sawtooth');
    await user.click(screen.getByRole('button', { name: 'Audition soundfont' }));

    expect(onInstrumentChange).toHaveBeenCalledWith('lead_2_sawtooth');
    expect(onAudition).toHaveBeenCalled();
    expect(screen.getByText('Ready')).toBeInTheDocument();
  });

  it('disables the audition button while loading', () => {
    render(
      <SoundfontAudition
        selectedInstrumentId="synth_bass_1"
        status="Loading"
        isLoading={true}
        onInstrumentChange={() => undefined}
        onAudition={() => undefined}
      />,
    );

    expect(screen.getByRole('button', { name: 'Audition soundfont' })).toBeDisabled();
  });
});
```

- [ ] **Step 2: Run the failing UI tests**

Run:

```bash
npm test -- src/ui/SoundfontAudition.test.tsx
```

Expected: FAIL because `SoundfontAudition.tsx` does not exist.

- [ ] **Step 3: Implement the component**

Create `src/ui/SoundfontAudition.tsx`:

```tsx
import { Music2 } from 'lucide-react';
import { SOUNDFONT_INSTRUMENTS } from '../soundfonts/instruments';

interface SoundfontAuditionProps {
  selectedInstrumentId: string;
  status: string;
  isLoading: boolean;
  onInstrumentChange: (id: string) => void;
  onAudition: () => void;
}

export function SoundfontAudition({
  selectedInstrumentId,
  status,
  isLoading,
  onInstrumentChange,
  onAudition,
}: SoundfontAuditionProps) {
  return (
    <section className="soundfont-audition" aria-label="Soundfont audition">
      <label>
        Soundfont
        <select value={selectedInstrumentId} onChange={(event) => onInstrumentChange(event.target.value)}>
          {SOUNDFONT_INSTRUMENTS.map((instrument) => (
            <option key={instrument.id} value={instrument.id}>
              {instrument.label}
            </option>
          ))}
        </select>
      </label>
      <button type="button" aria-label="Audition soundfont" disabled={isLoading} onClick={onAudition}>
        <Music2 size={16} aria-hidden="true" />
      </button>
      <span className="soundfont-status" role="status">
        {status}
      </span>
    </section>
  );
}
```

- [ ] **Step 4: Run the UI tests**

Run:

```bash
npm test -- src/ui/SoundfontAudition.test.tsx
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/SoundfontAudition.tsx src/ui/SoundfontAudition.test.tsx
git commit -m "feat: add soundfont audition control"
```

---

### Task 5: App Integration and Visual Pulse

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/visuals/VisualStage.tsx`
- Modify: `src/styles.css`
- Test: `src/App.test.tsx`
- Test: `src/visuals/VisualStage.test.tsx`

**Interfaces:**
- Consumes: `SoundfontPlayer`, `SOUNDFONT_INSTRUMENTS`, `getSoundfontInstrument`, `SoundfontAudition`
- Modifies: `VisualStageProps` to include `notePulse?: number`
- Produces: an audition flow that loads the selected local soundfont, plays its default notes, updates visible status, and sends a transient visual pulse.

- [ ] **Step 1: Update the App test for the audition control**

Add this test to `src/App.test.tsx`:

```tsx
it('renders the soundfont audition control', () => {
  render(<App />);

  expect(screen.getByLabelText('Soundfont audition')).toBeInTheDocument();
  expect(screen.getByLabelText('Soundfont')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Audition soundfont' })).toBeInTheDocument();
});
```

If `src/App.test.tsx` does not already import `screen`, add:

```ts
import { render, screen } from '@testing-library/react';
```

- [ ] **Step 2: Run the failing App test**

Run:

```bash
npm test -- src/App.test.tsx
```

Expected: FAIL because the audition control is not rendered.

- [ ] **Step 3: Update `VisualStage` props and hint blending**

Modify `src/visuals/VisualStage.tsx`:

```tsx
interface VisualStageProps {
  mode: VisualModeId;
  snapshot: TimelineSnapshot;
  visualHints?: VisualHint[];
  notePulse?: number;
}
```

Change the component signature:

```tsx
export function VisualStage({ mode, snapshot, visualHints = [], notePulse = 0 }: VisualStageProps) {
```

Change the uniform update effect:

```tsx
  useEffect(() => {
    uniforms.uEnergy.value = snapshot.energy;
    uniforms.uBeat.value = snapshot.beatPhase;
    uniforms.uHint.value = Math.max(getHintPulse(snapshot.time, visualHints), notePulse);
  }, [notePulse, snapshot.beatPhase, snapshot.energy, snapshot.time, uniforms, visualHints]);
```

- [ ] **Step 4: Integrate the audition flow in `App.tsx`**

Add imports:

```tsx
import { SoundfontPlayer } from './soundfonts/SoundfontPlayer';
import { SOUNDFONT_INSTRUMENTS, getSoundfontInstrument } from './soundfonts/instruments';
import { SoundfontAudition } from './ui/SoundfontAudition';
```

Add state and ref inside `App`:

```tsx
  const [selectedSoundfontId, setSelectedSoundfontId] = useState(SOUNDFONT_INSTRUMENTS[0].id);
  const [soundfontStatus, setSoundfontStatus] = useState('Soundfont ready');
  const [isSoundfontLoading, setIsSoundfontLoading] = useState(false);
  const [notePulse, setNotePulse] = useState(0);
  const soundfontPlayerRef = useRef<SoundfontPlayer | null>(null);
```

Add the audition handler inside `App`:

```tsx
  const auditionSoundfont = async () => {
    const instrument = getSoundfontInstrument(selectedSoundfontId);

    if (!instrument) {
      setSoundfontStatus('Unknown soundfont');
      return;
    }

    try {
      setIsSoundfontLoading(true);
      setSoundfontStatus(`Loading ${instrument.label}`);
      soundfontPlayerRef.current ??= new SoundfontPlayer();
      await soundfontPlayerRef.current.loadInstrument(instrument);
      await soundfontPlayerRef.current.playNotes(instrument.defaultNotes, { durationSeconds: 0.55, staggerSeconds: 0.12 });
      setNotePulse(1);
      window.setTimeout(() => setNotePulse(0), 420);
      setSoundfontStatus(`Played ${instrument.label}`);
    } catch (error) {
      console.warn('Unable to audition soundfont.', error);
      setSoundfontStatus(`Could not load ${instrument.label}`);
    } finally {
      setIsSoundfontLoading(false);
    }
  };
```

Pass the pulse to `VisualStage`:

```tsx
      <VisualStage mode={visualMode} snapshot={timeline.snapshot} visualHints={piece?.visualHints ?? []} notePulse={notePulse} />
```

Render the audition control after `Controls`:

```tsx
      <SoundfontAudition
        selectedInstrumentId={selectedSoundfontId}
        status={soundfontStatus}
        isLoading={isSoundfontLoading}
        onInstrumentChange={setSelectedSoundfontId}
        onAudition={auditionSoundfont}
      />
```

- [ ] **Step 5: Add styles**

Append to `src/styles.css` before the mobile media query:

```css
.soundfont-audition {
  position: fixed;
  top: 76px;
  right: 16px;
  z-index: 5;
  display: grid;
  grid-template-columns: minmax(180px, 240px) 48px minmax(130px, auto);
  gap: 8px;
  align-items: stretch;
  color: #f3f0e8;
}

.soundfont-audition label,
.soundfont-audition button,
.soundfont-status {
  min-height: 48px;
  border: 1px solid rgba(243, 240, 232, 0.22);
  background: rgba(5, 5, 6, 0.62);
  backdrop-filter: blur(18px);
}

.soundfont-audition label {
  display: grid;
  gap: 4px;
  padding: 6px 8px;
  color: rgba(243, 240, 232, 0.68);
  font-size: 11px;
  letter-spacing: 0;
  text-transform: uppercase;
}

.soundfont-audition select {
  min-width: 0;
  width: 100%;
  border: 0;
  color: #f3f0e8;
  background: transparent;
  outline: 0;
}

.soundfont-audition button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #f3f0e8;
  cursor: pointer;
}

.soundfont-audition button:disabled {
  cursor: wait;
  opacity: 0.62;
}

.soundfont-status {
  display: inline-flex;
  align-items: center;
  padding: 0 10px;
  color: rgba(243, 240, 232, 0.72);
  font-size: 12px;
}
```

Inside the `@media (max-width: 860px)` block, add:

```css
  .soundfont-audition {
    top: auto;
    right: 12px;
    bottom: 58px;
    left: 12px;
    grid-template-columns: 1fr 48px;
  }

  .soundfont-status {
    grid-column: 1 / -1;
  }
```

- [ ] **Step 6: Run integration tests**

Run:

```bash
npm test -- src/App.test.tsx src/visuals/VisualStage.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/App.tsx src/visuals/VisualStage.tsx src/styles.css src/App.test.tsx src/visuals/VisualStage.test.tsx
git commit -m "feat: wire soundfont audition into app"
```

---

### Task 6: End-to-End Verification

**Files:**
- No new files expected.

**Interfaces:**
- Verifies all previous tasks together.

- [ ] **Step 1: Run the full test suite**

Run:

```bash
npm test
```

Expected: PASS.

- [ ] **Step 2: Run the production build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 3: Start the dev server**

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Expected: Vite prints a local URL such as `http://127.0.0.1:5173/`.

- [ ] **Step 4: Browser verify**

Open the local URL and verify:

- The existing visual stage renders.
- Existing Generate, Play, Stop, visual mode, music mode, and Strudel controls remain visible.
- The soundfont audition control appears.
- Selecting `Lead 2 Sawtooth` and pressing the audition icon plays a short phrase.
- The visible status changes to `Played Lead 2 Sawtooth`.
- If a local soundfont file is renamed temporarily, pressing the audition icon shows `Could not load <instrument>` and the rest of the app keeps working.

- [ ] **Step 5: Commit verification fixes only if needed**

If verification required code or style fixes, run:

```bash
git add <changed-files>
git commit -m "fix: polish soundfont audition trial"
```

If no fixes were needed, do not create an empty commit.

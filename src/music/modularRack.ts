import { BERLIN_RAVE_SAMPLE_MAP_PATH, type SoundPackId } from './soundPacks';
import { TECHNO_KIT_SAMPLE_MAP_PATH } from './technoKit';
import type { TechnoStyleId } from '../types/music';

export type TrackRoleId = 'engine' | 'rumble' | 'pressure' | 'fracture' | 'motif' | 'stabs';
export type SectionId = 'intro' | 'groove' | 'peak' | 'break' | 'outro';
export type RootKeyId = 'f' | 'g' | 'a' | 'c' | 'eb';
export type ScaleModeId = 'phrygian' | 'aeolian' | 'dorian' | 'tritone';
export type BerlinArchetypeId = 'psy-rolling' | 'rave-bounce' | 'industrial-screech' | 'hard-trance-rave';
export type BassGrooveMode = 'rumble-wall' | 'rolling-16' | 'offbeat-bounce' | 'minimal-sub';
export type MotifSynthMode = 'acid-303' | 'supersaw-rave' | 'industrial-screech' | 'minimal-pluck' | 'hoover-lead';

export const TRACK_ROLE_ORDER: readonly TrackRoleId[] = [
  'engine',
  'rumble',
  'pressure',
  'fracture',
  'motif',
  'stabs',
] as const;

export const SECTION_ORDER: readonly { id: SectionId; label: string; bars: number }[] = [
  { id: 'intro', label: 'Intro', bars: 4 },
  { id: 'groove', label: 'Groove', bars: 6 },
  { id: 'peak', label: 'Peak', bars: 8 },
  { id: 'break', label: 'Break', bars: 4 },
  { id: 'outro', label: 'Outro', bars: 4 },
] as const;

export const STYLE_META: Record<TechnoStyleId, { short: string; label: string; defaultBpm: number; bpmRange: [number, number] }> = {
  'detroit-acid': { short: '909', label: 'Detroit 909 / Acid 303', defaultBpm: 136, bpmRange: [132, 139] },
  'berlin-rumble': { short: 'BER', label: 'Berlin Hard Techno', defaultBpm: 140, bpmRange: [138, 144] },
  'hypnotic-minimal': { short: 'MIN', label: 'Hypnotic Minimal', defaultBpm: 132, bpmRange: [128, 135] },
};

export const STYLE_CYCLE: readonly TechnoStyleId[] = ['detroit-acid', 'berlin-rumble', 'hypnotic-minimal'] as const;

export const ROOT_KEYS: readonly RootKeyId[] = ['f', 'a', 'c', 'g', 'eb'] as const;

const NOTE_NAMES = ['c', 'c#', 'd', 'eb', 'e', 'f', 'f#', 'g', 'ab', 'a', 'bb', 'b'] as const;

const ROOT_BASE_MIDI: Record<RootKeyId, number> = {
  eb: 27, // Eb1 (~38.9 Hz)
  f: 29, // F1 (~43.6 Hz - exact Berlin reference sub peak)
  g: 31, // G1 (~49.0 Hz)
  a: 33, // A1 (~55.0 Hz - exact Berlin reference sub peak)
  c: 36, // C2 (~65.4 Hz - exact Berlin reference sub peak)
};

const SCALE_INTERVALS: Record<ScaleModeId, readonly number[]> = {
  phrygian: [0, 1, 3, 5, 7, 8, 10, 12],
  aeolian: [0, 2, 3, 5, 7, 8, 10, 12],
  dorian: [0, 2, 3, 5, 7, 9, 10, 12],
  tritone: [0, 3, 6, 7, 10, 12, 15, 18],
};

export const BERLIN_ARCHETYPE_META: Record<BerlinArchetypeId, { label: string; mode: ScaleModeId }> = {
  'psy-rolling': { label: 'Psy-Rolling Peak', mode: 'phrygian' },
  'rave-bounce': { label: '90s Rave Bounce', mode: 'dorian' },
  'industrial-screech': { label: 'Industrial Screech', mode: 'tritone' },
  'hard-trance-rave': { label: 'Hard-Trance Supersaw', mode: 'aeolian' },
};

const BERLIN_ARCHETYPE_LIST: readonly BerlinArchetypeId[] = [
  'psy-rolling',
  'rave-bounce',
  'industrial-screech',
  'hard-trance-rave',
] as const;

// Legacy exported constants kept for compatibility
export const MOTIF_SCALE_LOW = ['~', 'c2', 'eb2', 'f2', 'g2', 'bb2', 'c3', 'eb3', 'g3'] as const;
export const MOTIF_SCALE_INDUSTRIAL = ['~', 'c2', 'eb2', 'f#2', 'g2', 'bb2', 'c3', 'eb3', 'f#3'] as const;
export const MOTIF_SCALE_PLUCK = ['~', 'c4', 'eb4', 'f4', 'g4', 'bb4', 'c5', 'eb5', 'g5'] as const;

export interface TrackTimbre {
  bassMode?: BassGrooveMode;
  synthMode?: MotifSynthMode;
  filterLow?: number;
  filterHigh?: number;
  lpq?: number;
  distort?: number;
  delayTime?: number;
  sweepBars?: number;
  barFill?: boolean;
}

export interface TrackModule {
  id: TrackRoleId;
  label: string;
  roleHint: string;
  style: TechnoStyleId;
  variantIndex: number;
  sample: string;
  secondarySample: string;
  muted: boolean;
  solo: boolean;
  steps: number[]; // length 16
  sections: Record<SectionId, boolean>;
  timbre?: TrackTimbre;
}

export interface ModularRackState {
  title: string;
  baseStyle: TechnoStyleId;
  bpm: number;
  packId?: SoundPackId;
  rootKey?: RootKeyId;
  scaleMode?: ScaleModeId;
  archetypeLabel?: string;
  tracks: Record<TrackRoleId, TrackModule>;
}

const ROLE_LABELS: Record<TrackRoleId, { label: string; roleHint: string }> = {
  engine: { label: 'ENGINE', roleHint: 'KICK' },
  rumble: { label: 'RUMBLE', roleHint: 'SUB' },
  pressure: { label: 'PRESSURE', roleHint: 'HATS' },
  fracture: { label: 'FRACTURE', roleHint: 'PERC' },
  motif: { label: 'MOTIF', roleHint: 'SYNTH' },
  stabs: { label: 'STABS', roleHint: 'CHORD' },
};

const TITLES_BY_STYLE: Record<TechnoStyleId, string[]> = {
  'detroit-acid': ['Acid 909 Protocol', 'Motor City Squelch', 'Woodward 303 Drive', 'Detroit Voltage', 'Belleville Line'],
  'berlin-rumble': ['HÖR 140 Pressure', 'Ostgut Rave Vector', 'Kraftwerk Sub-Vault', 'Tresor Iron Pulse', 'Concrete Anthem 140'],
  'hypnotic-minimal': ['Axis Polyrhythm', 'Modular Phase Shift', 'Minimal Wire Loop', 'Hypnotic Telemetry', 'Sub-Clock Drift'],
};

function hashSeed(seed: string): number {
  return [...seed].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 2166136261);
}

function createRng(seedNum: number): () => number {
  let state = seedNum >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRng<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

function randInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function midiToNoteName(midiNum: number): string {
  const safe = Math.max(24, Math.min(96, Math.round(midiNum)));
  const octave = Math.floor(safe / 12) - 1;
  const pitch = NOTE_NAMES[safe % 12];
  return `${pitch}${octave}`;
}

export function getRootSubNote(rootKey: RootKeyId = 'c', octaveOffset = 0): string {
  return midiToNoteName(ROOT_BASE_MIDI[rootKey] + octaveOffset * 12);
}

export function getMotifScale(
  style: TechnoStyleId,
  rootKey: RootKeyId = 'c',
  scaleMode?: ScaleModeId,
): readonly string[] {
  const mode: ScaleModeId =
    scaleMode ?? (style === 'berlin-rumble' ? 'phrygian' : style === 'hypnotic-minimal' ? 'dorian' : 'aeolian');
  const intervals = SCALE_INTERVALS[mode];
  // Base octave: minimal plucks sit bright in octave 4, trance/berlin/acid sit punchy in octave 2-3
  const baseMidi =
    style === 'hypnotic-minimal'
      ? ROOT_BASE_MIDI[rootKey] + 24
      : ROOT_BASE_MIDI[rootKey] + 12;

  return ['~', ...intervals.map((semis) => midiToNoteName(baseMidi + semis))];
}

/**
 * Bjorklund-style Euclidean rhythm generator for musical 16-step patterns.
 */
export function euclideanPattern(pulses: number, steps = 16, rotation = 0): number[] {
  const out = new Array<number>(steps).fill(0);
  if (pulses <= 0) return out;
  const safePulses = Math.min(pulses, steps);
  for (let i = 0; i < steps; i += 1) {
    const prev = Math.floor(((i - 1) * safePulses) / steps);
    const curr = Math.floor((i * safePulses) / steps);
    if (i === 0 || curr > prev) {
      out[(i + rotation + steps) % steps] = 1;
    }
  }
  return out;
}

function buildArrangementArchetype(rng: () => number): Record<TrackRoleId, Record<SectionId, boolean>> {
  const archetype = Math.floor(rng() * 4);
  if (archetype === 0) {
    // Classic Slow-Burn Club Build
    return {
      engine: { intro: true, groove: true, peak: true, break: false, outro: true },
      rumble: { intro: false, groove: true, peak: true, break: false, outro: true },
      pressure: { intro: true, groove: true, peak: true, break: true, outro: true },
      fracture: { intro: false, groove: true, peak: true, break: true, outro: true },
      motif: { intro: true, groove: true, peak: true, break: true, outro: true },
      stabs: { intro: false, groove: true, peak: true, break: true, outro: true },
    };
  }
  if (archetype === 1) {
    // Warehouse Slam (Kick + Rumble right from bar 1, dramatic silent-sub break)
    return {
      engine: { intro: true, groove: true, peak: true, break: false, outro: true },
      rumble: { intro: true, groove: true, peak: true, break: false, outro: true },
      pressure: { intro: false, groove: true, peak: true, break: true, outro: true },
      fracture: { intro: false, groove: true, peak: true, break: false, outro: true },
      motif: { intro: false, groove: true, peak: true, break: true, outro: true },
      stabs: { intro: true, groove: true, peak: true, break: true, outro: true },
    };
  }
  if (archetype === 2) {
    // Acid / Trance Escalation (Atmosphere + Motif intro -> huge groove drop!)
    return {
      engine: { intro: false, groove: true, peak: true, break: false, outro: true },
      rumble: { intro: false, groove: true, peak: true, break: false, outro: true },
      pressure: { intro: true, groove: true, peak: true, break: true, outro: true },
      fracture: { intro: false, groove: true, peak: true, break: true, outro: true },
      motif: { intro: true, groove: true, peak: true, break: true, outro: true },
      stabs: { intro: true, groove: true, peak: true, break: true, outro: true },
    };
  }
  // Relentless Peak-Time Drive (Filtered kick stays pulsing in break)
  return {
    engine: { intro: true, groove: true, peak: true, break: true, outro: true },
    rumble: { intro: true, groove: true, peak: true, break: false, outro: true },
    pressure: { intro: true, groove: true, peak: true, break: false, outro: true },
    fracture: { intro: false, groove: true, peak: true, break: true, outro: true },
    motif: { intro: true, groove: true, peak: true, break: true, outro: true },
    stabs: { intro: true, groove: false, peak: true, break: true, outro: true },
  };
}

function generateProceduralTrack(
  role: TrackRoleId,
  style: TechnoStyleId,
  seedNum: number,
  packId: SoundPackId,
  berlinArchetype: BerlinArchetypeId,
  defaultSections: Record<SectionId, boolean>,
  preserveState?: Partial<Pick<TrackModule, 'muted' | 'solo' | 'sections'>>,
): TrackModule {
  const rng = createRng(seedNum);
  const meta = ROLE_LABELS[role];
  const useBerlinPack = packId === 'berlin-rave-140' && style === 'berlin-rumble';

  let sample = 'kick_dry';
  let secondarySample = 'kick_hard';
  let steps = new Array<number>(16).fill(0);
  let timbre: TrackTimbre = { barFill: rng() > 0.35 };

  if (role === 'engine') {
    steps = [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0];
    // Add tasteful probabilistic warehouse ghost-kick bounce
    const ghostChoice = rng();
    if (ghostChoice > 0.68) steps[14] = 1;
    else if (ghostChoice > 0.42) steps[15] = 1;
    else if (ghostChoice > 0.25) steps[7] = 1;

    if (useBerlinPack) {
      if (berlinArchetype === 'industrial-screech') {
        sample = 'br_kick_gated';
        secondarySample = 'br_kick_rave';
      } else if (berlinArchetype === 'rave-bounce') {
        sample = 'br_kick_punch';
        secondarySample = 'br_kick_rave';
      } else {
        sample = 'br_kick_rave';
        secondarySample = 'br_kick_gated';
      }
    } else if (style === 'berlin-rumble') {
      sample = pickRng(['kick_hard', 'kick_distorted'], rng);
      secondarySample = sample === 'kick_hard' ? 'kick_distorted' : 'kick_hard';
    } else if (style === 'hypnotic-minimal') {
      sample = pickRng(['kick_short', 'kick_dry', 'fp_kick_06'], rng);
      secondarySample = 'kick_short';
    } else {
      sample = pickRng(['kick_dry', 'kick_hard', 'fp_kick_04'], rng);
      secondarySample = 'kick_hard';
    }
  } else if (role === 'rumble') {
    if (useBerlinPack) {
      if (berlinArchetype === 'psy-rolling') {
        // Classic 16th-note galloping psy/hard-techno rolling bass (~ b b b) from Clip 01:30!
        steps = [0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 2, 1];
        sample = 'sawtooth';
        secondarySample = 'br_rumble_wall';
        timbre = { bassMode: 'rolling-16', filterHigh: randInt(520, 920, rng), distort: 0.28 };
      } else if (berlinArchetype === 'rave-bounce' || berlinArchetype === 'hard-trance-rave') {
        // Iconic 140 BPM pumping off-beat rave bounce (~ B ~ B) from Clips 05:00 & 11:40!
        steps = [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, rng() > 0.5 ? 1 : 0];
        sample = berlinArchetype === 'rave-bounce' ? 'br_bass_donk' : 'sawtooth';
        secondarySample = 'br_rumble_wall';
        timbre = { bassMode: 'offbeat-bounce', filterHigh: randInt(420, 780, rng), distort: 0.22 };
      } else {
        // Heavy industrial breathing sub-wall from Clip 08:30!
        steps = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
        sample = 'br_rumble_wall';
        secondarySample = 'rumble_tail';
        timbre = { bassMode: 'rumble-wall', filterHigh: 155, distort: 0.35 };
      }
    } else if (style === 'hypnotic-minimal') {
      const eu = euclideanPattern(randInt(5, 7, rng), 16, randInt(0, 3, rng));
      steps = eu.map((v, i) => (v ? (i % 4 === 2 ? 2 : 1) : 0));
      sample = 'triangle';
      secondarySample = 'sub_drone';
      timbre = { bassMode: 'minimal-sub', filterHigh: randInt(230, 340, rng) };
    } else if (style === 'berlin-rumble') {
      const rolling = rng() > 0.45;
      steps = rolling ? [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1] : [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
      sample = pickRng(['rumble_c', 'rumble_f', 'rumble_tail'], rng);
      secondarySample = 'rumble_tail';
      timbre = { bassMode: rolling ? 'rolling-16' : 'rumble-wall', filterHigh: 165 };
    } else {
      const offbeat = rng() > 0.5;
      steps = offbeat ? [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0] : [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
      sample = pickRng(['rumble_c', 'rumble_f', 'rumble_tail'], rng);
      secondarySample = 'sub_drone';
      timbre = { bassMode: offbeat ? 'offbeat-bounce' : 'rumble-wall', filterHigh: 145 };
    }
  } else if (role === 'pressure') {
    const density = style === 'hypnotic-minimal' ? randInt(7, 13, rng) : randInt(8, 14, rng);
    steps = euclideanPattern(density, 16, randInt(0, 2, rng));
    // Anchor classic club off-beat open hat accents on 2, 6, 10, 14
    [2, 6, 10, 14].forEach((idx) => {
      steps[idx] = 2;
    });
    if (useBerlinPack) {
      sample = pickRng(['hat_tight', 'fp_closed_hat_01'], rng);
      secondarySample = 'br_hat_offbeat';
      // Keep high-end crisp and uncluttered like the 13-min set (only ~3-4% total energy!)
      if (berlinArchetype === 'rave-bounce' || berlinArchetype === 'hard-trance-rave') {
        steps = steps.map((v, i) => (i % 4 === 2 ? 2 : rng() > 0.55 ? v : 0));
      }
    } else if (style === 'berlin-rumble') {
      sample = pickRng(['hat_metal', 'hat_tight'], rng);
      secondarySample = pickRng(['ride_pressure', 'hat_open'], rng);
    } else if (style === 'hypnotic-minimal') {
      sample = pickRng(['fp_shaker_04', 'machine_tick', 'hat_tight'], rng);
      secondarySample = pickRng(['hat_tight', 'hat_open'], rng);
    } else {
      sample = pickRng(['hat_tight', 'fp_closed_hat_01', 'fp_closed_hat_02'], rng);
      secondarySample = pickRng(['hat_open', 'fp_open_hat_02', 'ride_pressure'], rng);
    }
  } else if (role === 'fracture') {
    const percEu = euclideanPattern(randInt(3, 6, rng), 16, randInt(1, 5, rng));
    steps = percEu.map((v) => (v ? 1 : 0));
    if (style !== 'hypnotic-minimal' || rng() > 0.4) {
      // Classic club clap on 2 & 4 (steps 4 and 12)
      steps[4] = 2;
      steps[12] = 2;
    } else {
      // Polyrhythmic minimal syncopation
      steps[6] = 2;
      steps[14] = 2;
    }
    if (useBerlinPack) {
      sample = pickRng(['rim_short', 'fp_claves_01', 'fp_shaker_04'], rng);
      secondarySample = berlinArchetype === 'industrial-screech' ? 'clap_industrial' : 'br_clap_rave';
    } else if (style === 'berlin-rumble') {
      sample = pickRng(['rim_short', 'fp_claves_01', 'machine_tick'], rng);
      secondarySample = pickRng(['clap_industrial', 'snare_snap'], rng);
    } else if (style === 'hypnotic-minimal') {
      sample = pickRng(['rim_short', 'machine_tick', 'fp_claves_01'], rng);
      secondarySample = pickRng(['fp_claves_01', 'clap_dry', 'rim_short'], rng);
    } else {
      sample = pickRng(['rim_short', 'fp_claves_01', 'machine_tick'], rng);
      secondarySample = pickRng(['clap_dry', 'fp_clap_01', 'snare_snap'], rng);
    }
  } else if (role === 'motif') {
    // Procedural call-and-response melody / acid hook locked to safe scale degrees 1..8!
    const density =
      useBerlinPack && berlinArchetype === 'hard-trance-rave'
        ? randInt(6, 10, rng)
        : useBerlinPack && berlinArchetype === 'psy-rolling'
          ? randInt(10, 14, rng)
          : style === 'hypnotic-minimal'
            ? randInt(7, 11, rng)
            : randInt(8, 12, rng);

    const rhythm = euclideanPattern(density, 16, randInt(0, 3, rng));
    // Build a memorable 4-note core cell and vary it across the bar
    const anchorPool = [1, 1, 2, 3, 4, 5, 6, 7];
    const motifCell = [1, pickRng(anchorPool, rng), pickRng([2, 3, 4, 5], rng), pickRng([4, 5, 6, 8], rng)];
    let cursor = 0;
    steps = rhythm.map((hit, idx) => {
      if (!hit) return 0;
      let deg = motifCell[cursor % motifCell.length];
      if (idx >= 8 && rng() > 0.55) {
        // Musical answer on second half of the bar (lift or resolve)
        deg = Math.min(8, Math.max(1, deg + (rng() > 0.5 ? 1 : -1)));
      }
      if (idx === 0) deg = 1; // Always ground beat 1 on root or strong degree
      cursor += 1;
      return deg;
    });

    const delayChoices = [0.1875, 0.25, 0.375];
    if (useBerlinPack) {
      if (berlinArchetype === 'hard-trance-rave') {
        sample = 'supersaw';
        secondarySample = 'supersaw';
        timbre = {
          synthMode: 'supersaw-rave',
          filterLow: randInt(750, 1250, rng),
          filterHigh: randInt(3200, 5600, rng),
          lpq: randInt(2, 5, rng),
          distort: 0.14,
          delayTime: pickRng([0.375, 0.25], rng),
          sweepBars: pickRng([4, 6, 8], rng),
          barFill: true,
        };
      } else if (berlinArchetype === 'industrial-screech') {
        sample = 'sawtooth';
        secondarySample = 'sawtooth';
        timbre = {
          synthMode: 'industrial-screech',
          filterLow: randInt(360, 680, rng),
          filterHigh: randInt(1600, 2600, rng),
          lpq: randInt(5, 8, rng),
          distort: 0.34,
          delayTime: pickRng([0.1875, 0.375], rng),
          sweepBars: pickRng([4, 6], rng),
          barFill: true,
        };
      } else if (berlinArchetype === 'rave-bounce') {
        sample = 'supersaw';
        secondarySample = 'sawtooth';
        timbre = {
          synthMode: 'hoover-lead',
          filterLow: randInt(550, 950, rng),
          filterHigh: randInt(2600, 4200, rng),
          lpq: randInt(4, 8, rng),
          distort: 0.32,
          delayTime: 0.375,
          sweepBars: pickRng([4, 6], rng),
          barFill: true,
        };
      } else {
        // psy-rolling fast 16th resonant acid arp
        sample = 'sawtooth';
        secondarySample = 'sawtooth';
        timbre = {
          synthMode: 'acid-303',
          filterLow: randInt(360, 680, rng),
          filterHigh: randInt(2400, 4200, rng),
          lpq: randInt(8, 12, rng),
          distort: 0.38,
          delayTime: pickRng(delayChoices, rng),
          sweepBars: pickRng([4, 6, 8], rng),
          barFill: true,
        };
      }
    } else if (style === 'hypnotic-minimal') {
      sample = pickRng(['square', 'triangle'], rng);
      secondarySample = 'square';
      timbre = {
        synthMode: 'minimal-pluck',
        filterLow: randInt(380, 720, rng),
        filterHigh: randInt(1600, 2900, rng),
        lpq: randInt(5, 9, rng),
        distort: 0.08,
        delayTime: pickRng([0.375, 0.1875], rng),
        sweepBars: pickRng([6, 8, 12], rng),
        barFill: rng() > 0.4,
      };
    } else if (style === 'berlin-rumble') {
      sample = pickRng(['sawtooth', 'supersaw'], rng);
      secondarySample = 'sawtooth';
      timbre = {
        synthMode: 'industrial-screech',
        filterLow: randInt(380, 720, rng),
        filterHigh: randInt(1800, 3200, rng),
        lpq: randInt(8, 12, rng),
        distort: 0.48,
        delayTime: pickRng(delayChoices, rng),
        sweepBars: pickRng([4, 6], rng),
        barFill: true,
      };
    } else {
      sample = pickRng(['sawtooth', 'square'], rng);
      secondarySample = 'sawtooth';
      timbre = {
        synthMode: 'acid-303',
        filterLow: randInt(260, 520, rng),
        filterHigh: randInt(1800, 3400, rng),
        lpq: randInt(9, 13, rng),
        distort: Number((0.22 + rng() * 0.25).toFixed(2)),
        delayTime: pickRng(delayChoices, rng),
        sweepBars: pickRng([4, 6, 8], rng),
        barFill: rng() > 0.35,
      };
    }
  } else {
    // Stabs
    const pulses = randInt(2, 4, rng);
    const eu = euclideanPattern(pulses, 16, randInt(1, 6, rng));
    let seen = 0;
    steps = eu.map((v) => {
      if (!v) return 0;
      seen += 1;
      return seen % 2 === 0 ? 2 : 1;
    });

    if (useBerlinPack) {
      if (berlinArchetype === 'rave-bounce') {
        sample = 'br_hoover';
        secondarySample = 'br_stab_trance';
      } else if (berlinArchetype === 'industrial-screech') {
        sample = 'stab_dark';
        secondarySample = 'br_hoover';
      } else if (berlinArchetype === 'hard-trance-rave') {
        sample = 'br_stab_trance';
        secondarySample = 'stab_minor';
      } else {
        sample = 'br_stab_trance';
        secondarySample = 'stab_filtered';
      }
    } else if (style === 'berlin-rumble') {
      sample = pickRng(['stab_dark', 'stab_filtered'], rng);
      secondarySample = sample === 'stab_dark' ? 'stab_filtered' : 'stab_minor';
    } else if (style === 'hypnotic-minimal') {
      sample = 'stab_filtered';
      secondarySample = 'stab_minor';
    } else {
      sample = pickRng(['stab_minor', 'stab_filtered'], rng);
      secondarySample = sample === 'stab_minor' ? 'stab_filtered' : 'stab_minor';
    }
    timbre = { delayTime: pickRng([0.375, 0.25], rng) };
  }

  return {
    id: role,
    label: meta.label,
    roleHint: meta.roleHint,
    style,
    variantIndex: seedNum % 1000,
    sample,
    secondarySample,
    muted: preserveState?.muted ?? false,
    solo: preserveState?.solo ?? false,
    steps,
    sections: preserveState?.sections ? { ...preserveState.sections } : { ...defaultSections },
    timbre,
  };
}

export function createRackForStyle(
  style: TechnoStyleId,
  seedStr = 'initial',
  packId: SoundPackId = 'core',
): ModularRackState {
  const seed = hashSeed(`${style}:${packId}:${seedStr}`);
  const rng = createRng(seed);

  const berlinArchetype: BerlinArchetypeId =
    seedStr === 'initial' ? 'psy-rolling' : pickRng(BERLIN_ARCHETYPE_LIST, rng);

  // Pick club golden root key & musical mode
  const rootKey: RootKeyId = seedStr === 'initial' ? (packId === 'berlin-rave-140' ? 'a' : 'c') : pickRng(ROOT_KEYS, rng);
  const scaleMode: ScaleModeId =
    packId === 'berlin-rave-140' && style === 'berlin-rumble'
      ? BERLIN_ARCHETYPE_META[berlinArchetype].mode
      : style === 'berlin-rumble'
        ? pickRng(['phrygian', 'tritone'] as const, rng)
        : style === 'hypnotic-minimal'
          ? pickRng(['dorian', 'phrygian'] as const, rng)
          : pickRng(['aeolian', 'phrygian', 'dorian'] as const, rng);

  const styleMeta = STYLE_META[style];
  const bpm =
    seedStr === 'initial'
      ? styleMeta.defaultBpm
      : packId === 'berlin-rave-140' && style === 'berlin-rumble'
        ? randInt(139, 143, rng)
        : randInt(styleMeta.bpmRange[0], styleMeta.bpmRange[1], rng);

  const titles = TITLES_BY_STYLE[style];
  const title = titles[seed % titles.length];
  const arrangementMap = seedStr === 'initial' ? buildArrangementArchetype(createRng(1)) : buildArrangementArchetype(rng);

  const tracks = {} as Record<TrackRoleId, TrackModule>;
  TRACK_ROLE_ORDER.forEach((role, idx) => {
    tracks[role] = generateProceduralTrack(
      role,
      style,
      seed + (idx + 1) * 7919,
      packId,
      berlinArchetype,
      arrangementMap[role],
    );
  });

  const archetypeLabel =
    packId === 'berlin-rave-140' && style === 'berlin-rumble'
      ? BERLIN_ARCHETYPE_META[berlinArchetype].label
      : `${rootKey.toUpperCase()} ${scaleMode}`;

  return {
    title,
    baseStyle: style,
    bpm,
    packId,
    rootKey,
    scaleMode,
    archetypeLabel,
    tracks,
  };
}

export function rerollSingleTrack(rack: ModularRackState, role: TrackRoleId): ModularRackState {
  const current = rack.tracks[role];
  const packId: SoundPackId = rack.packId ?? 'core';
  const nextSeed = hashSeed(`${role}:${current.style}:${current.variantIndex}:${Date.now()}:${Math.random()}`);
  const rng = createRng(nextSeed);
  const berlinArchetype = pickRng(BERLIN_ARCHETYPE_LIST, rng);

  return {
    ...rack,
    tracks: {
      ...rack.tracks,
      [role]: generateProceduralTrack(role, current.style, nextSeed, packId, berlinArchetype, current.sections, {
        muted: current.muted,
        solo: current.solo,
        sections: current.sections,
      }),
    },
  };
}

export function cycleTrackStyle(rack: ModularRackState, role: TrackRoleId): ModularRackState {
  const current = rack.tracks[role];
  const packId: SoundPackId = rack.packId ?? 'core';
  const nextStyle = STYLE_CYCLE[(STYLE_CYCLE.indexOf(current.style) + 1) % STYLE_CYCLE.length];
  const nextSeed = hashSeed(`${role}:${nextStyle}:${current.variantIndex + 17}`);
  const berlinArchetype = BERLIN_ARCHETYPE_LIST[nextSeed % BERLIN_ARCHETYPE_LIST.length];

  return {
    ...rack,
    tracks: {
      ...rack.tracks,
      [role]: generateProceduralTrack(role, nextStyle, nextSeed, packId, berlinArchetype, current.sections, {
        muted: current.muted,
        solo: current.solo,
        sections: current.sections,
      }),
    },
  };
}

export function toggleTrackStep(rack: ModularRackState, role: TrackRoleId, stepIndex: number): ModularRackState {
  const track = rack.tracks[role];
  const nextSteps = [...track.steps];
  const currentVal = nextSteps[stepIndex] ?? 0;

  if (role === 'motif') {
    const cycle = [0, 1, 2, 4, 5, 6, 3, 7, 8];
    const nextIdx = (cycle.indexOf(currentVal) + 1) % cycle.length;
    nextSteps[stepIndex] = cycle[nextIdx];
  } else if (role === 'engine') {
    nextSteps[stepIndex] = currentVal === 0 ? 2 : currentVal === 2 ? 1 : 0;
  } else {
    nextSteps[stepIndex] = (currentVal + 1) % 3;
  }

  return {
    ...rack,
    tracks: {
      ...rack.tracks,
      [role]: {
        ...track,
        steps: nextSteps,
      },
    },
  };
}

export function toggleTrackSection(
  rack: ModularRackState,
  role: TrackRoleId,
  sectionId: SectionId,
): ModularRackState {
  const track = rack.tracks[role];
  return {
    ...rack,
    tracks: {
      ...rack.tracks,
      [role]: {
        ...track,
        sections: {
          ...track.sections,
          [sectionId]: !track.sections[sectionId],
        },
      },
    },
  };
}

export function toggleTrackMute(rack: ModularRackState, role: TrackRoleId): ModularRackState {
  const track = rack.tracks[role];
  return {
    ...rack,
    tracks: {
      ...rack.tracks,
      [role]: {
        ...track,
        muted: !track.muted,
        solo: !track.muted ? false : track.solo,
      },
    },
  };
}

export function toggleTrackSolo(rack: ModularRackState, role: TrackRoleId): ModularRackState {
  const track = rack.tracks[role];
  return {
    ...rack,
    tracks: {
      ...rack.tracks,
      [role]: {
        ...track,
        solo: !track.solo,
        muted: !track.solo ? false : track.muted,
      },
    },
  };
}

export function isTrackAudible(rack: ModularRackState, role: TrackRoleId): boolean {
  const anySolo = TRACK_ROLE_ORDER.some((id) => rack.tracks[id].solo);
  const track = rack.tracks[role];
  if (anySolo) {
    return track.solo;
  }
  return !track.muted;
}

function buildSamplePattern(track: TrackModule): string {
  return track.steps
    .map((val) => {
      if (val === 0) return '~';
      if (val >= 2) return track.secondarySample;
      return track.sample;
    })
    .join(' ');
}

function buildEngineExpression(track: TrackModule, section: SectionId): string {
  if (!track.steps.some((v) => v > 0)) return 'silence';
  const pattern = track.steps
    .map((v) => (v === 0 ? '~' : v >= 2 ? (section === 'peak' ? track.secondarySample : track.sample) : track.sample))
    .join(' ');

  const fill = section === 'peak' && track.timbre?.barFill ? '.every(4, x => x.fast(2).lpf(620))' : '';
  if (section === 'intro') return `s("${pattern}").lpf(520).gain(.86)`;
  if (section === 'break') return `s("${pattern}").lpf(310).gain(.52).room(.34)`;
  if (section === 'peak') return `s("${pattern}").gain(1)${fill}`;
  return `s("${pattern}").gain(.96)`;
}

function buildRumbleExpression(track: TrackModule, section: SectionId, rootKey: RootKeyId): string {
  if (!track.steps.some((v) => v > 0)) return 'silence';
  const bassMode = track.timbre?.bassMode ?? (track.style === 'hypnotic-minimal' ? 'minimal-sub' : 'rumble-wall');
  const rootLow = getRootSubNote(rootKey, 0);
  const rootOct = getRootSubNote(rootKey, 1);

  if (bassMode === 'rolling-16') {
    // Galloping 16th-note rolling bassline (~ b b b) — Neo-Berlin / Psy-Techno drive!
    const notes = track.steps.map((v) => (v === 0 ? '~' : v >= 2 ? rootOct : rootLow)).join(' ');
    const cutoff = section === 'peak' ? track.timbre?.filterHigh ?? 760 : section === 'intro' ? 320 : 540;
    const gain = section === 'peak' ? '.66' : section === 'intro' ? '.42' : '.58';
    const dist = track.timbre?.distort ?? 0.25;
    return `note("${notes}").s("sawtooth").lpf(${cutoff}).lpq(3.2).attack(.003).decay(.11).sustain(.04).distort(${dist}).gain(${gain})`;
  }

  if (bassMode === 'offbeat-bounce') {
    // Punchy pumping off-beat 140 BPM rave bounce (~ B ~ B)!
    const gain = section === 'peak' ? '.72' : '.62';
    if (track.sample === 'br_bass_donk') {
      const pattern = track.steps.map((v) => (v === 0 ? '~' : 'br_bass_donk')).join(' ');
      return `s("${pattern}").gain(${gain}).lpf(${section === 'peak' ? 980 : 680})`;
    }
    const notes = track.steps.map((v) => (v === 0 ? '~' : v >= 2 ? rootLow : rootOct)).join(' ');
    const cutoff = section === 'peak' ? track.timbre?.filterHigh ?? 640 : 420;
    return `note("${notes}").s("sawtooth").lpf(${cutoff}).lpq(3.5).attack(.004).decay(.18).sustain(.12).distort(.24).gain(${gain})`;
  }

  if (bassMode === 'minimal-sub') {
    const fifth = midiToNoteName(ROOT_BASE_MIDI[rootKey] + 15);
    const notes = track.steps.map((v) => (v === 0 ? '~' : v >= 2 ? fifth : rootOct)).join(' ');
    const lpf = section === 'peak' ? 320 : section === 'intro' ? 210 : 260;
    const gain = section === 'peak' ? '.54' : section === 'intro' ? '.36' : '.48';
    return `note("${notes}").s("triangle").lpf(${lpf}).decay(.18).sustain(.05).gain(${gain})`;
  }

  // Classic breathing Berlin sub-wall
  const pattern = track.steps.map((v) => (v === 0 ? '~' : v >= 2 ? track.secondarySample : track.sample)).join(' ');
  const gain = section === 'peak' ? '.72' : '.58';
  const lpf = track.timbre?.filterHigh ?? 155;

  if (track.style === 'berlin-rumble' && (section === 'groove' || section === 'peak' || section === 'outro')) {
    return `stack(s("${pattern}").gain(${gain}).lpf(${lpf}), note("~ ${rootLow} ${rootLow} ${rootLow}").fast(4).s("sine").gain(".28 .38 .32").lpf(130))`;
  }
  return `s("${pattern}").gain(${gain}).lpf(${lpf})`;
}

function buildPressureExpression(track: TrackModule, section: SectionId, packId: SoundPackId): string {
  if (!track.steps.some((v) => v > 0)) return 'silence';
  const pattern = buildSamplePattern(track);
  const isBerlinPack = packId === 'berlin-rave-140' && track.style === 'berlin-rumble';
  // Match reference DSP finding: Berlin high-band sits crisp & restrained (~3-4% total energy) so bass & lead dominate!
  const hpf = isBerlinPack ? 6000 : track.style === 'hypnotic-minimal' ? 4400 : 5400;
  const gain = isBerlinPack
    ? section === 'peak'
      ? '.34'
      : section === 'intro'
        ? '.2'
        : '.28'
    : section === 'peak'
      ? '.44'
      : section === 'intro'
        ? '.25'
        : section === 'break'
          ? '.22'
          : '.36';
  const extra =
    track.style === 'hypnotic-minimal'
      ? '.pan(sine.range(.25, .75).slow(4))'
      : section === 'break'
        ? '.room(.38)'
        : '';
  return `s("${pattern}").gain(${gain}).hpf(${hpf})${extra}`;
}

function buildFractureExpression(track: TrackModule, section: SectionId): string {
  if (!track.steps.some((v) => v > 0)) return 'silence';
  const pattern = buildSamplePattern(track);
  const gain = section === 'peak' ? '.54' : section === 'break' ? '.36' : '.46';
  const room = section === 'break' ? '.45' : track.style === 'berlin-rumble' ? '.26' : '.18';
  const delay = section === 'break' ? '.delay(.32).delaytime(.375).delayfeedback(.45)' : '';
  return `s("${pattern}").gain(${gain}).room(${room})${delay}`;
}

function buildMotifExpression(
  track: TrackModule,
  section: SectionId,
  rootKey: RootKeyId,
  scaleMode: ScaleModeId,
): string {
  if (!track.steps.some((v) => v > 0)) return 'silence';
  const scale = getMotifScale(track.style, rootKey, scaleMode);
  const notes = track.steps.map((deg) => scale[deg] ?? '~').join(' ');
  const t = track.timbre ?? {};
  const synthMode = t.synthMode ?? (track.style === 'hypnotic-minimal' ? 'minimal-pluck' : 'acid-303');
  const fLow = t.filterLow ?? 380;
  const fHigh = t.filterHigh ?? 2400;
  const lpq = t.lpq ?? 9;
  const dist = t.distort ?? 0.32;
  const dTime = t.delayTime ?? 0.375;
  const sweepBars = t.sweepBars ?? 6;
  const fill = section === 'peak' && t.barFill ? '.every(4, x => x.add(12).gain(.42))' : '';

  if (synthMode === 'supersaw-rave') {
    // Euphoric Neo-Berlin Hard-Trance Supersaw Anthem (Clip 11:40 DNA!)
    const peakLow = Math.round(fLow * 1.15);
    const sweep =
      section === 'peak'
        ? `sine.range(${peakLow}, ${fHigh}).slow(${sweepBars})`
        : section === 'break'
          ? `sine.range(${fLow}, ${Math.round(fHigh * 1.1)}).slow(2)`
          : `sine.range(${Math.round(fLow * 0.7)}, ${Math.round(fHigh * 0.65)}).slow(${sweepBars})`;
    const gain = section === 'peak' ? '.52' : section === 'intro' ? '.34' : '.46';
    return `note("${notes}").add(12).s("supersaw").attack(.012).decay(.22).sustain(.18).release(.12).lpf(${sweep}).lpq(${lpq}).delay(.28).delaytime(${dTime}).delayfeedback(.42).room(.42).gain(${gain})${fill}`;
  }

  if (synthMode === 'hoover-lead') {
    // 90s Rave Hoover / Detuned Bounce Lead (Clip 05:00 DNA!)
    const sweep =
      section === 'peak'
        ? `sine.range(${fLow}, ${fHigh}).slow(${sweepBars})`
        : `sine.range(${Math.round(fLow * 0.8)}, ${Math.round(fHigh * 0.72)}).slow(${sweepBars})`;
    const gain = section === 'peak' ? '.48' : '.38';
    return `note("${notes}").s("supersaw").attack(.008).decay(.18).sustain(.1).release(.08).lpf(${sweep}).lpq(${lpq}).distort(${dist}).delay(.24).delaytime(${dTime}).delayfeedback(.38).room(.32).gain(${gain})`;
  }

  if (synthMode === 'industrial-screech') {
    // Aggressive Berlin Hard-Techno FM/Distorted Screech (Clip 08:30 DNA!)
    const sweep =
      section === 'peak'
        ? `sine.range(${fLow}, ${fHigh}).slow(${sweepBars})`
        : section === 'break'
          ? `sine.range(${Math.round(fLow * 1.3)}, ${Math.round(fHigh * 1.2)}).slow(2)`
          : `sine.range(${Math.round(fLow * 0.75)}, ${Math.round(fHigh * 0.6)}).slow(6)`;
    const gain = section === 'peak' ? '.42' : '.32';
    return `note("${notes}").s("sawtooth").attack(.004).decay(.14).sustain(.05).lpf(${sweep}).lpq(${lpq}).distort(${dist}).delay(.26).delaytime(${dTime}).delayfeedback(.42).room(.38).gain(${gain})${fill}`;
  }

  if (synthMode === 'minimal-pluck') {
    const sweep =
      section === 'peak'
        ? `sine.range(${fLow}, ${fHigh}).slow(${sweepBars})`
        : `sine.range(${Math.round(fLow * 0.8)}, ${Math.round(fHigh * 0.65)}).slow(${sweepBars})`;
    const gain = section === 'peak' ? '.38' : section === 'intro' ? '.24' : '.32';
    return `note("${notes}").s("${track.sample}").attack(.004).decay(.09).sustain(0).release(.04).lpf(${sweep}).lpq(${lpq}).delay(.38).delaytime(${dTime}).delayfeedback(.52).room(.34).gain(${gain})`;
  }

  // Detroit / Psy-Rolling 303 Acid
  const sweep =
    section === 'peak'
      ? `sine.range(${Math.round(fLow * 1.2)}, ${fHigh}).slow(${sweepBars})`
      : section === 'break'
        ? `sine.range(${Math.round(fLow * 1.8)}, ${Math.round(fHigh * 1.1)}).slow(2)`
        : `sine.range(${fLow}, ${Math.round(fHigh * 0.6)}).slow(${sweepBars})`;
  const gain = section === 'peak' ? '.52' : section === 'intro' ? '.32' : '.44';
  return `note("${notes}").s("${track.sample}").attack(.005).decay(.15).sustain(.04).release(.05).lpf(${sweep}).lpq(${lpq}).distort(${dist}).delay(.2).delaytime(${dTime}).delayfeedback(.35).room(.24).gain(${gain})${fill}`;
}

function buildStabsExpression(track: TrackModule, section: SectionId): string {
  if (!track.steps.some((v) => v > 0)) return 'silence';
  const pattern = buildSamplePattern(track);
  const dTime = track.timbre?.delayTime ?? 0.375;
  const gain = section === 'peak' ? '.38' : section === 'break' ? '.4' : '.3';
  const fb = section === 'break' ? '.56' : '.42';
  const room = section === 'break' ? '.54' : '.4';
  return `s("${pattern}").lpf(2200).gain(${gain}).delay(.36).delaytime(${dTime}).delayfeedback(${fb}).room(${room})`;
}

function buildTrackSectionExpr(
  track: TrackModule,
  section: SectionId,
  rootKey: RootKeyId,
  scaleMode: ScaleModeId,
  packId: SoundPackId,
): string {
  if (!track.sections[section]) return 'silence';
  switch (track.id) {
    case 'engine':
      return buildEngineExpression(track, section);
    case 'rumble':
      return buildRumbleExpression(track, section, rootKey);
    case 'pressure':
      return buildPressureExpression(track, section, packId);
    case 'fracture':
      return buildFractureExpression(track, section);
    case 'motif':
      return buildMotifExpression(track, section, rootKey, scaleMode);
    case 'stabs':
      return buildStabsExpression(track, section);
  }
}

export function compileRackToStrudel(rack: ModularRackState): string {
  const packId: SoundPackId = rack.packId ?? 'core';
  const rootKey: RootKeyId = rack.rootKey ?? 'c';
  const scaleMode: ScaleModeId = rack.scaleMode ?? 'phrygian';
  const activeMix = TRACK_ROLE_ORDER.map((id) => `${id}:${STYLE_META[rack.tracks[id].style].short}`).join(' | ');

  const needsBerlinSamples =
    packId === 'berlin-rave-140' ||
    TRACK_ROLE_ORDER.some(
      (id) => rack.tracks[id].sample.startsWith('br_') || rack.tracks[id].secondarySample.startsWith('br_'),
    );

  const sampleStatements = needsBerlinSamples
    ? `samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')\nsamples('${BERLIN_RAVE_SAMPLE_MAP_PATH}')`
    : `samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')`;

  const declarations = TRACK_ROLE_ORDER.map((role) => {
    const track = rack.tracks[role];
    const audible = isTrackAudible(rack, role);
    if (!audible) {
      return `// ${track.label} (${STYLE_META[track.style].short}) — muted\nconst ${role} = silence`;
    }

    const entries = SECTION_ORDER.map(
      ({ id, bars }) => `  [${bars}, ${buildTrackSectionExpr(track, id, rootKey, scaleMode, packId)}]`,
    ).join(',\n');
    return `// ${track.label} (${STYLE_META[track.style].short})\nconst ${role} = arrange(\n${entries}\n)`;
  }).join('\n\n');

  return `// ${rack.title} - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight (${STYLE_META[rack.baseStyle].label})
// pack: ${packId} | key: ${rootKey.toUpperCase()} ${scaleMode}${rack.archetypeLabel ? ` | vibe: ${rack.archetypeLabel}` : ''}
// modular mix: ${activeMix}
// Engine, Rumble, Pressure, Fracture, Motif, Stabs
setcps(${rack.bpm}/60/4)
${sampleStatements}

${declarations}

stack(${TRACK_ROLE_ORDER.join(', ')})`;
}

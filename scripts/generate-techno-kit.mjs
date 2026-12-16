import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sampleRate = 44100;
const license = 'Project-owned generated audio; redistributable with this application.';
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(rootDir, 'public', 'samples', 'techno-kit');

const kit = [
  { name: 'kick_dry', role: 'kick', dir: 'kicks', duration: 0.72, tags: ['kick', 'dry', 'analog'] },
  { name: 'kick_hard', role: 'kick', dir: 'kicks', duration: 0.82, tags: ['kick', 'hard', 'drive'] },
  { name: 'kick_distorted', role: 'kick', dir: 'kicks', duration: 0.9, tags: ['kick', 'distorted', 'industrial'] },
  { name: 'kick_short', role: 'kick', dir: 'kicks', duration: 0.42, tags: ['kick', 'short', 'tight'] },
  { name: 'rumble_c', role: 'bass', dir: 'bass', duration: 1.35, tags: ['rumble', 'c', 'sub'] },
  { name: 'rumble_f', role: 'bass', dir: 'bass', duration: 1.35, tags: ['rumble', 'f', 'sub'] },
  { name: 'rumble_tail', role: 'bass', dir: 'bass', duration: 1.6, tags: ['rumble', 'tail', 'warehouse'] },
  { name: 'sub_drone', role: 'bass', dir: 'bass', duration: 1.8, tags: ['sub', 'drone', 'dark'] },
  { name: 'hat_tight', role: 'hat', dir: 'hats', duration: 0.18, tags: ['hat', 'tight', 'noise'] },
  { name: 'hat_metal', role: 'hat', dir: 'hats', duration: 0.28, tags: ['hat', 'metal', 'fm'] },
  { name: 'hat_open', role: 'hat', dir: 'hats', duration: 0.75, tags: ['hat', 'open', 'noise'] },
  { name: 'ride_pressure', role: 'hat', dir: 'hats', duration: 1.05, tags: ['ride', 'pressure', 'metal'] },
  { name: 'clap_dry', role: 'clap', dir: 'snares-claps', duration: 0.42, tags: ['clap', 'dry', 'snap'] },
  { name: 'clap_industrial', role: 'clap', dir: 'snares-claps', duration: 0.62, tags: ['clap', 'industrial', 'noise'] },
  { name: 'rim_short', role: 'rim', dir: 'snares-claps', duration: 0.2, tags: ['rim', 'short', 'click'] },
  { name: 'snare_snap', role: 'snare', dir: 'snares-claps', duration: 0.34, tags: ['snare', 'snap', 'noise'] },
  { name: 'metal_hit', role: 'percussion', dir: 'percussion', duration: 0.72, tags: ['metal', 'hit', 'industrial'] },
  { name: 'machine_tick', role: 'percussion', dir: 'percussion', duration: 0.16, tags: ['machine', 'tick', 'clock'] },
  { name: 'noise_shot', role: 'percussion', dir: 'percussion', duration: 0.36, tags: ['noise', 'shot', 'transient'] },
  { name: 'sync_accent', role: 'percussion', dir: 'percussion', duration: 0.26, tags: ['sync', 'accent', 'zap'] },
  { name: 'stab_minor', role: 'synth', dir: 'synths', duration: 0.9, tags: ['stab', 'minor', 'chord'] },
  { name: 'stab_dark', role: 'synth', dir: 'synths', duration: 1, tags: ['stab', 'dark', 'detuned'] },
  { name: 'stab_filtered', role: 'synth', dir: 'synths', duration: 1.1, tags: ['stab', 'filtered', 'chord'] },
  { name: 'alarm_bell', role: 'synth', dir: 'synths', duration: 1.25, tags: ['alarm', 'bell', 'fm'] },
  { name: 'fx_riser', role: 'fx', dir: 'fx', duration: 2, tags: ['fx', 'riser', 'noise'] },
  { name: 'fx_impact', role: 'fx', dir: 'fx', duration: 1.25, tags: ['fx', 'impact', 'low'] },
  { name: 'fx_noise_sweep', role: 'fx', dir: 'fx', duration: 1.8, tags: ['fx', 'noise', 'sweep'] },
  { name: 'fx_room_hit', role: 'fx', dir: 'fx', duration: 1.1, tags: ['fx', 'room', 'hit'] },
];

const freepatsLicense = 'CC0 1.0 Universal; source: FreePats SynthesizerPercussion 2022-07-18 and SynthSquare 2020-05-12.';
const importedKit = [
  {
    name: 'fp_kick_04',
    role: 'kick',
    path: 'freepats/percussion/Kick04.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/Kick04.wav',
    tags: ['freepats', 'kick', 'electronic'],
  },
  {
    name: 'fp_kick_06',
    role: 'kick',
    path: 'freepats/percussion/Kick06.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/Kick06.wav',
    tags: ['freepats', 'kick', 'electronic'],
  },
  {
    name: 'fp_clap_01',
    role: 'clap',
    path: 'freepats/percussion/Clap01.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/Clap01.wav',
    tags: ['freepats', 'clap', 'electronic'],
  },
  {
    name: 'fp_closed_hat_01',
    role: 'hat',
    path: 'freepats/percussion/ClosedHiHat01-01.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/ClosedHiHat01-01.wav',
    tags: ['freepats', 'hat', 'closed'],
  },
  {
    name: 'fp_closed_hat_02',
    role: 'hat',
    path: 'freepats/percussion/ClosedHiHat02-01.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/ClosedHiHat02-01.wav',
    tags: ['freepats', 'hat', 'closed'],
  },
  {
    name: 'fp_open_hat_02',
    role: 'hat',
    path: 'freepats/percussion/OpenHiHat02-01.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/OpenHiHat02-01.wav',
    tags: ['freepats', 'hat', 'open'],
  },
  {
    name: 'fp_snare_09',
    role: 'snare',
    path: 'freepats/percussion/Snare09.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/Snare09.wav',
    tags: ['freepats', 'snare', 'electronic'],
  },
  {
    name: 'fp_shaker_04',
    role: 'percussion',
    path: 'freepats/percussion/Shaker04.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/Shaker04.wav',
    tags: ['freepats', 'shaker', 'groove'],
  },
  {
    name: 'fp_claves_01',
    role: 'percussion',
    path: 'freepats/percussion/Claves01.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthesizerPercussion-SFZ-20220718/samples/Claves01.wav',
    tags: ['freepats', 'clave', 'accent'],
  },
  {
    name: 'fp_square_c4',
    role: 'melody',
    path: 'freepats/synth-square/C4.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthSquare SFZ+WAV-20200512/samples/C4.wav',
    tags: ['freepats', 'square', 'lead', 'c4'],
  },
  {
    name: 'fp_square_e4',
    role: 'melody',
    path: 'freepats/synth-square/E4.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthSquare SFZ+WAV-20200512/samples/E4.wav',
    tags: ['freepats', 'square', 'lead', 'e4'],
  },
  {
    name: 'fp_square_gsharp4',
    role: 'melody',
    path: 'freepats/synth-square/Gsharp4.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthSquare SFZ+WAV-20200512/samples/G#4.wav',
    tags: ['freepats', 'square', 'lead', 'gsharp4'],
  },
  {
    name: 'fp_square_c5',
    role: 'melody',
    path: 'freepats/synth-square/C5.wav',
    sourcePath: 'external-samples/freepats/extracted/SynthSquare SFZ+WAV-20200512/samples/C5.wav',
    tags: ['freepats', 'square', 'lead', 'c5'],
  },
];

const midi = (note) => 440 * 2 ** ((note - 69) / 12);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const env = (t, attack, decay, sustain = 0, release = 0, duration = 1) => {
  if (t < attack) return attack === 0 ? 1 : t / attack;
  const releaseStart = duration - release;
  if (release > 0 && t > releaseStart) return sustain * Math.max(0, (duration - t) / release);
  const d = Math.max(0.0001, decay);
  return sustain + (1 - sustain) * Math.exp(-(t - attack) / d);
};
const hashNoise = (i, seed) => {
  let x = (i + 1) * 374761393 + seed * 668265263;
  x = (x ^ (x >>> 13)) * 1274126177;
  x = x ^ (x >>> 16);
  return ((x >>> 0) / 2147483648) - 1;
};
const sine = (phase) => Math.sin(phase * Math.PI * 2);
const saw = (phase) => 2 * (phase - Math.floor(phase + 0.5));
const square = (phase) => (sine(phase) >= 0 ? 1 : -1);
const shape = (x, amount) => Math.tanh(x * amount) / Math.tanh(amount);

function biquadCoeffs(type, freq, q) {
  const f = clamp(freq, 20, sampleRate * 0.45);
  const w0 = (2 * Math.PI * f) / sampleRate;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  const alpha = sin / (2 * Math.max(0.1, q));
  let b0 = 1;
  let b1 = 0;
  let b2 = 0;
  const a0 = 1 + alpha;
  const a1 = -2 * cos;
  const a2 = 1 - alpha;
  if (type === 'lp') {
    b0 = (1 - cos) / 2;
    b1 = 1 - cos;
    b2 = (1 - cos) / 2;
  } else if (type === 'hp') {
    b0 = (1 + cos) / 2;
    b1 = -(1 + cos);
    b2 = (1 + cos) / 2;
  } else if (type === 'bp') {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}

function applyBiquad(data, type, freq, q = 0.707) {
  const { b0, b1, b2, a1, a2 } = biquadCoeffs(type, freq, q);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < data.length; i += 1) {
    const x0 = data[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    data[i] = y0;
  }
}

function applySweptLowpass(data, startFreq, endFreq, decaySec, q = 2.2) {
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    const freq = endFreq + (startFreq - endFreq) * Math.exp(-t / decaySec);
    const { b0, b1, b2, a1, a2 } = biquadCoeffs('lp', freq, q);
    const x0 = data[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    data[i] = y0;
  }
}

function applySimpleReverb(data, mix, decay) {
  const taps = [0.013, 0.021, 0.034, 0.052, 0.079, 0.113].map((sec) => Math.round(sec * sampleRate));
  const wet = new Float32Array(data.length);
  for (let i = 0; i < data.length; i += 1) {
    let sum = 0;
    for (let k = 0; k < taps.length; k += 1) {
      const idx = i - taps[k];
      if (idx >= 0) {
        const gain = Math.pow(decay, k + 1) * (k % 2 === 0 ? 1 : -0.85);
        sum += (data[idx] + wet[idx] * 0.45) * gain;
      }
    }
    wet[i] = sum / taps.length;
  }
  for (let i = 0; i < data.length; i += 1) {
    data[i] = data[i] * (1 - mix) + wet[i] * mix;
  }
}

function render(spec) {
  const frames = Math.max(1, Math.round(spec.duration * sampleRate));
  const data = new Float32Array(frames);
  const seed = [...spec.name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  switch (spec.role) {
    case 'kick':
      renderKick(spec.name, data, seed, spec.duration);
      break;
    case 'bass':
      renderRumble(spec.name, data, seed, spec.duration);
      break;
    case 'hat':
      renderHat(spec.name, data, seed, spec.duration);
      break;
    case 'clap':
    case 'rim':
    case 'snare':
      renderSnareClap(spec.name, data, seed, spec.duration);
      break;
    case 'percussion':
      renderPercussion(spec.name, data, seed, spec.duration);
      break;
    case 'synth':
      renderSynth(spec.name, data, seed, spec.duration);
      break;
    case 'fx':
      renderFx(spec.name, data, seed, spec.duration);
      break;
    default:
      break;
  }
  // Remove DC offset and add gentle 2ms fade-out to avoid clicks
  let mean = 0;
  for (let i = 0; i < frames; i += 1) mean += data[i];
  mean /= frames;
  const fadeSamples = Math.min(frames, Math.round(0.003 * sampleRate));
  for (let i = 0; i < frames; i += 1) {
    data[i] -= mean;
    if (i >= frames - fadeSamples) {
      data[i] *= (frames - 1 - i) / fadeSamples;
    }
  }
  normalize(data, 0.94);
  return data;
}

function renderKick(name, data, seed, duration) {
  const base = name === 'kick_short' ? 50 : name === 'kick_distorted' ? 46 : 48;
  const startBoost = name === 'kick_hard' ? 195 : name === 'kick_distorted' ? 230 : name === 'kick_short' ? 155 : 165;
  const pitchTau = name === 'kick_short' ? 0.024 : 0.032;
  const bodyDecay = name === 'kick_short' ? 0.13 : name === 'kick_distorted' ? 0.27 : 0.21;
  const drive = name === 'kick_distorted' ? 4.4 : name === 'kick_hard' ? 2.6 : name === 'kick_short' ? 1.5 : 1.9;
  let phase = 0;
  let clickPhase = 0;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    const freq = base + startBoost * Math.exp(-t / pitchTau) + 18 * Math.exp(-t / 0.12);
    phase += freq / sampleRate;
    clickPhase += (1800 + 2400 * Math.exp(-t / 0.004)) / sampleRate;
    const body = sine(phase) * env(t, 0.0012, bodyDecay, 0, 0.035, duration);
    const click = (sine(clickPhase) * 0.45 + hashNoise(i, seed) * 0.55) * Math.exp(-t / 0.0045) * (name === 'kick_hard' ? 0.42 : 0.3);
    const raw = body + click;
    data[i] = shape(raw, drive) * env(t, 0.0008, bodyDecay * 1.15, 0, 0.03, duration);
  }
  applyBiquad(data, 'hp', 28, 0.707);
  if (name === 'kick_distorted') {
    applyBiquad(data, 'lp', 3400, 0.8);
  }
}

function renderRumble(name, data, seed, duration) {
  const root = name === 'rumble_f' ? midi(29) : midi(24);
  let phase = 0;
  let subPhase = 0;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    // Kick impulse core that gets diffused into a dark warehouse rumble
    const impulseFreq = root + 95 * Math.exp(-t / 0.025);
    phase += impulseFreq / sampleRate;
    subPhase += (root * (1 + 0.008 * sine(t * 1.2))) / sampleRate;
    const kickSeed = sine(phase) * Math.exp(-t / 0.16);
    const subBed = sine(subPhase) * 0.6 + saw(subPhase) * 0.25 + hashNoise(i, seed) * 0.15;
    // Duck the first 45ms so the rumble pumps behind the main kick
    const sidechainDuck = name === 'sub_drone' ? env(t, 0.03, 0.9, 0.4, 0.2, duration) : clamp((t - 0.015) / 0.095, 0, 1) * Math.exp(-t / (name === 'rumble_tail' ? 0.65 : 0.48));
    data[i] = (kickSeed * 0.75 + subBed * 0.65) * sidechainDuck;
  }
  applySimpleReverb(data, 0.68, 0.78);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = shape(data[i] * 2.2, name === 'sub_drone' ? 1.8 : 3.2);
  }
  applyBiquad(data, 'lp', name === 'rumble_tail' ? 145 : 125, 1.1);
  applyBiquad(data, 'hp', 32, 0.707);
}

function renderHat(name, data, seed, duration) {
  // Classic 6-oscillator inharmonic TR-808/909 metallic cluster
  const metalFreqs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0];
  const decay = name === 'hat_open' ? 0.24 : name === 'ride_pressure' ? 0.48 : name === 'hat_metal' ? 0.095 : 0.038;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    let metal = 0;
    for (let k = 0; k < metalFreqs.length; k += 1) {
      metal += square(metalFreqs[k] * t * (name === 'ride_pressure' ? 1.35 : 1.0));
    }
    metal /= metalFreqs.length;
    const n = hashNoise(i, seed);
    const body = name === 'hat_metal' || name === 'ride_pressure' ? metal * 0.68 + n * 0.32 : n * 0.72 + metal * 0.28;
    data[i] = body * env(t, 0.001, decay, 0, 0.02, duration);
  }
  applyBiquad(data, 'hp', name === 'ride_pressure' ? 4200 : 6800, 0.9);
  if (name === 'hat_metal') {
    applyBiquad(data, 'bp', 8200, 1.8);
  }
}

function renderSnareClap(name, data, seed, duration) {
  if (name === 'rim_short') {
    let p1 = 0;
    let p2 = 0;
    for (let i = 0; i < data.length; i += 1) {
      const t = i / sampleRate;
      p1 += (1720 * Math.exp(-t / 0.05) + 460) / sampleRate;
      p2 += 840 / sampleRate;
      data[i] = shape((sine(p1) * 0.55 + square(p2) * 0.25 + hashNoise(i, seed) * 0.2) * env(t, 0.0005, 0.022, 0, 0.008, duration), 2.2);
    }
    applyBiquad(data, 'bp', 1450, 1.4);
    return;
  }

  let bodyPhase = 0;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    const n = hashNoise(i, seed);
    if (name === 'snare_snap') {
      bodyPhase += (195 + 95 * Math.exp(-t / 0.018)) / sampleRate;
      const body = sine(bodyPhase) * Math.exp(-t / 0.065) * 0.55;
      const wires = n * Math.exp(-t / 0.12) * 0.75;
      data[i] = shape(body + wires, 1.8) * env(t, 0.001, 0.16, 0, 0.025, duration);
    } else {
      // Classic 909 multi-tap clap flam
      const tap1 = Math.exp(-Math.abs(t - 0.001) / 0.005);
      const tap2 = Math.exp(-Math.abs(t - 0.011) / 0.005);
      const tap3 = Math.exp(-Math.abs(t - 0.022) / 0.006);
      const tail = t > 0.026 ? Math.exp(-(t - 0.026) / (name === 'clap_industrial' ? 0.16 : 0.085)) * 0.85 : 0;
      data[i] = n * (tap1 + tap2 * 0.9 + tap3 * 0.85 + tail);
    }
  }
  if (name === 'clap_dry' || name === 'clap_industrial') {
    applyBiquad(data, 'bp', name === 'clap_industrial' ? 1250 : 1480, 1.15);
    if (name === 'clap_industrial') {
      applySimpleReverb(data, 0.42, 0.72);
    }
  } else {
    applyBiquad(data, 'hp', 140, 0.707);
  }
}

function renderPercussion(name, data, seed, duration) {
  let phase = 0;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    const n = hashNoise(i, seed);
    if (name === 'machine_tick') {
      phase += (2400 * Math.exp(-t / 0.008) + 900) / sampleRate;
      data[i] = (sine(phase) * 0.65 + n * 0.35) * env(t, 0.0005, 0.014, 0, 0.004, duration);
    } else if (name === 'noise_shot') {
      data[i] = n * env(t, 0.001, 0.075, 0, 0.02, duration);
    } else if (name === 'sync_accent') {
      // Warm tight analog percussive tom-blip (no harsh sawtooth zap)
      phase += (160 + 260 * Math.exp(-t / 0.025)) / sampleRate;
      data[i] = shape(sine(phase) * 0.85 * env(t, 0.001, 0.065, 0, 0.015, duration), 1.4);
    } else {
      // Warm muted industrial low-tom / wooden knock (replaces harsh 1.2kHz FM clang)
      phase += (135 + 145 * Math.exp(-t / 0.03)) / sampleRate;
      data[i] = (sine(phase) * 0.72 + sine(phase * 1.5) * 0.18 + n * 0.1) * env(t, 0.0015, 0.16, 0, 0.04, duration);
    }
  }
  if (name === 'noise_shot') {
    applyBiquad(data, 'bp', 1800, 1.2);
  } else if (name === 'metal_hit') {
    applyBiquad(data, 'lp', 850, 0.8);
    applySimpleReverb(data, 0.25, 0.6);
  }
}

function renderSynth(name, data, seed, duration) {
  if (name === 'alarm_bell') {
    // Mellow dub-techno minor chord bell (replaces piercing 1.3kHz alarm siren)
    const notes = [48, 55, 58];
    for (let i = 0; i < data.length; i += 1) {
      const t = i / sampleRate;
      let sum = 0;
      for (const n of notes) sum += sine(midi(n) * t) / notes.length;
      data[i] = sum * env(t, 0.004, 0.34, 0, 0.12, duration);
    }
    applyBiquad(data, 'lp', 1450, 0.8);
    applySimpleReverb(data, 0.38, 0.72);
    return;
  }
  // Detroit minor 9th / dub techno chord stabs
  const notes = name === 'stab_minor' ? [48, 51, 55, 58, 62] : name === 'stab_dark' ? [43, 46, 50, 53] : [48, 51, 55, 58];
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    let chord = 0;
    for (let k = 0; k < notes.length; k += 1) {
      const f = midi(notes[k]);
      chord += (saw(f * 0.997 * t) + saw(f * 1.003 * t) + square(f * 0.5 * t) * 0.35) / (notes.length * 2.3);
    }
    data[i] = shape(chord * env(t, 0.002, 0.26, 0, 0.1, duration), name === 'stab_dark' ? 2.2 : 1.6);
  }
  applySweptLowpass(data, name === 'stab_filtered' ? 2800 : 2100, 260, name === 'stab_filtered' ? 0.16 : 0.11, 2.8);
  applyBiquad(data, 'hp', 140, 0.707);
  applySimpleReverb(data, 0.28, 0.65);
}

function renderFx(name, data, seed, duration) {
  let phase = 0;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    const n = hashNoise(i, seed);
    if (name === 'fx_riser') {
      const freq = 180 + 2600 * (t / duration) ** 1.8;
      phase += freq / sampleRate;
      data[i] = (n * 0.55 + saw(phase) * 0.25) * Math.sin((t / duration) * Math.PI * 0.5);
    } else if (name === 'fx_impact') {
      phase += (42 + 165 * Math.exp(-t / 0.045)) / sampleRate;
      data[i] = shape(sine(phase) * Math.exp(-t / 0.5) + n * Math.exp(-t / 0.18) * 0.35, 3.0);
    } else if (name === 'fx_noise_sweep') {
      data[i] = n * Math.sin((t / duration) * Math.PI) * (0.3 + 0.7 * (t / duration));
    } else {
      data[i] = (sine(124 * t) * 0.35 + sine(312 * t) * 0.22 + n * 0.3) * env(t, 0.002, 0.4, 0, 0.18, duration);
    }
  }
  if (name === 'fx_noise_sweep' || name === 'fx_riser') {
    applySweptLowpass(data, 450, 4800, duration * 0.6, 2.4);
  } else {
    applySimpleReverb(data, 0.45, 0.76);
  }
}

function normalize(data, ceiling) {
  let peak = 0;
  for (const value of data) peak = Math.max(peak, Math.abs(value));
  if (peak === 0) return;
  const gain = ceiling / peak;
  for (let i = 0; i < data.length; i += 1) data[i] = clamp(data[i] * gain, -1, 1);
}

function writeWav(filePath, data) {
  const bytesPerSample = 2;
  const dataSize = data.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * bytesPerSample, 28);
  buffer.writeUInt16LE(bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < data.length; i += 1) {
    const sample = Math.round(clamp(data[i], -1, 1) * 32767);
    buffer.writeInt16LE(sample, 44 + i * bytesPerSample);
  }
  fs.writeFileSync(filePath, buffer);
}

function writeText(filePath, text) {
  fs.writeFileSync(filePath, text, 'utf8');
}

fs.mkdirSync(outDir, { recursive: true });

const samples = [];
const strudel = {
  _base: '/samples/techno-kit/',
};

for (const spec of kit) {
  const relativePath = `${spec.dir}/${spec.name}.wav`;
  const filePath = path.join(outDir, relativePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  writeWav(filePath, render(spec));
  samples.push({
    name: spec.name,
    role: spec.role,
    path: relativePath,
    license,
    tags: spec.tags,
  });
  strudel[spec.name] = [relativePath];
}

for (const spec of importedKit) {
  const filePath = path.join(outDir, spec.path);
  const sourcePath = path.join(rootDir, spec.sourcePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, filePath);
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing imported sample ${spec.name}: ${filePath}`);
  }
  samples.push({
    name: spec.name,
    role: spec.role,
    path: spec.path,
    license: freepatsLicense,
    tags: spec.tags,
  });
  strudel[spec.name] = [spec.path];
}

writeText(path.join(outDir, 'manifest.json'), `${JSON.stringify({
  id: 'built-in-techno-kit-v1',
  license: `${license} Includes selected FreePats CC0 samples.`,
  sampleRate,
  samples,
}, null, 2)}\n`);

writeText(path.join(outDir, 'strudel.json'), `${JSON.stringify(strudel, null, 2)}\n`);

writeText(path.join(outDir, 'README.md'), `# Built-in Techno Kit

This Detroit and industrial techno sample kit is generated from deterministic local synthesis.

Regenerate it with:

\`\`\`sh
npm run samples:generate
\`\`\`

The generated WAV files are project-owned audio and are redistributable with this application.

The \`freepats/\` subset contains selected CC0 1.0 Universal samples from FreePats:

- SynthesizerPercussion-SFZ-20220718
- SynthSquare-SFZ+WAV-20200512

Do not replace these files with third-party samples unless the original source explicitly allows raw sample redistribution.
`);

console.log(`Generated ${samples.length} samples in ${path.relative(rootDir, outDir)}`);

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
const tri = (phase) => 1 - 4 * Math.abs(Math.round(phase - 0.25) - (phase - 0.25));
const saw = (phase) => 2 * (phase - Math.floor(phase + 0.5));
const shape = (x, amount) => Math.tanh(x * amount) / Math.tanh(amount);

function render(spec) {
  const frames = Math.max(1, Math.round(spec.duration * sampleRate));
  const data = new Float32Array(frames);
  const seed = [...spec.name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  for (let i = 0; i < frames; i += 1) {
    const t = i / sampleRate;
    data[i] = sampleValue(spec, t, i, seed);
  }
  normalize(data, 0.92);
  return data;
}

function sampleValue(spec, t, i, seed) {
  switch (spec.role) {
    case 'kick':
      return kick(spec.name, t, i, seed, spec.duration);
    case 'bass':
      return bass(spec.name, t, i, seed, spec.duration);
    case 'hat':
      return hat(spec.name, t, i, seed, spec.duration);
    case 'clap':
    case 'rim':
    case 'snare':
      return snareClap(spec.name, t, i, seed, spec.duration);
    case 'percussion':
      return percussion(spec.name, t, i, seed, spec.duration);
    case 'synth':
      return synth(spec.name, t, i, seed, spec.duration);
    case 'fx':
      return fx(spec.name, t, i, seed, spec.duration);
    default:
      return 0;
  }
}

function kick(name, t, i, seed, duration) {
  const base = name === 'kick_short' ? 52 : 45;
  const punch = name === 'kick_hard' ? 132 : name === 'kick_distorted' ? 115 : 90;
  const sweep = base + punch * Math.exp(-t / 0.035);
  const body = sine(sweep * t) * env(t, 0.002, name === 'kick_short' ? 0.11 : 0.24);
  const click = hashNoise(i, seed) * Math.exp(-t / 0.008) * 0.25;
  const tail = sine((base * 0.5) * t) * Math.exp(-t / 0.42) * 0.18;
  const mixed = body + click + tail;
  const driven = name === 'kick_distorted' ? shape(mixed, 4.2) : name === 'kick_hard' ? shape(mixed, 2.2) : mixed;
  return driven * env(t, 0.001, 0.3, 0, 0.04, duration);
}

function bass(name, t, i, seed, duration) {
  const root = name === 'rumble_f' ? midi(29) : name === 'sub_drone' ? midi(24) : midi(24);
  const drift = 1 + 0.015 * sine(t * 0.7);
  const wave = sine(root * drift * t) * 0.82 + sine(root * 2.01 * t) * 0.16;
  const grit = hashNoise(Math.floor(i / 90), seed) * 0.07;
  const swell = name === 'rumble_tail' ? env(t, 0.08, 0.7, 0.2, 0.35, duration) : env(t, 0.03, 0.85, 0.35, 0.2, duration);
  return shape((wave + grit) * swell, name === 'sub_drone' ? 1.5 : 2.4);
}

function hat(name, t, i, seed, duration) {
  const n = hashNoise(i, seed);
  const metallic = sine(3860 * t) * 0.22 + sine(6120 * t) * 0.16 + sine(9320 * t) * 0.09;
  const decay = name === 'hat_open' ? 0.32 : name === 'ride_pressure' ? 0.6 : name === 'hat_metal' ? 0.12 : 0.045;
  const pulse = name === 'ride_pressure' ? sine(930 * t) * 0.15 : 0;
  return (n * 0.78 + metallic + pulse) * env(t, 0.001, decay, 0, 0.03, duration);
}

function snareClap(name, t, i, seed, duration) {
  const n = hashNoise(i, seed);
  if (name === 'rim_short') {
    return (sine(1600 * t) * 0.55 + sine(720 * t) * 0.28 + n * 0.08) * env(t, 0.001, 0.035, 0, 0.01, duration);
  }
  const body = sine(188 * t) * Math.exp(-t / 0.09) * 0.35;
  const burstA = Math.exp(-Math.abs(t - 0.012) / 0.008);
  const burstB = Math.exp(-Math.abs(t - 0.033) / 0.011);
  const burstC = name.includes('industrial') ? Math.exp(-Math.abs(t - 0.07) / 0.022) : 0;
  const snap = n * (burstA + burstB * 0.85 + burstC * 0.7);
  const tone = name === 'snare_snap' ? sine(290 * t) * Math.exp(-t / 0.12) * 0.3 : 0;
  return shape(body + snap + tone, name.includes('industrial') ? 2.3 : 1.4) * env(t, 0.001, 0.2, 0, 0.04, duration);
}

function percussion(name, t, i, seed, duration) {
  const n = hashNoise(i, seed);
  if (name === 'machine_tick') return (sine(2250 * t) * 0.45 + n * 0.12) * env(t, 0.001, 0.018, 0, 0.006, duration);
  if (name === 'noise_shot') return n * env(t, 0.001, 0.11, 0, 0.03, duration);
  if (name === 'sync_accent') return shape((saw((310 + 1800 * Math.exp(-t / 0.03)) * t) + n * 0.12) * env(t, 0.001, 0.07), 2.8);
  return (sine(410 * t) * 0.42 + sine(710 * t) * 0.25 + sine(1200 * t) * 0.18 + n * 0.18) * env(t, 0.002, 0.32, 0, 0.08, duration);
}

function synth(name, t, i, seed, duration) {
  if (name === 'alarm_bell') {
    return (sine(880 * t) * 0.38 + sine(1327 * t) * 0.24 + sine(2470 * t) * 0.1) * env(t, 0.004, 0.52, 0, 0.2, duration);
  }
  const notes = name === 'stab_minor' ? [36, 39, 43] : name === 'stab_dark' ? [31, 34, 38] : [36, 39, 43, 46];
  const chord = notes.reduce((sum, note, idx) => {
    const freq = midi(note) * (1 + idx * 0.002);
    return sum + saw(freq * t) * (0.28 / notes.length) + tri(freq * 2 * t) * (0.16 / notes.length);
  }, 0);
  const filter = name === 'stab_filtered' ? Math.exp(-t / 0.22) : 1;
  const air = hashNoise(Math.floor(i / 20), seed) * 0.035;
  return shape((chord * filter + air) * env(t, 0.003, 0.3, 0, 0.12, duration), name === 'stab_dark' ? 2.1 : 1.5);
}

function fx(name, t, i, seed, duration) {
  const n = hashNoise(i, seed);
  if (name === 'fx_riser') {
    const sweep = 220 + 2800 * (t / duration) ** 1.7;
    return (n * 0.35 + sine(sweep * t) * 0.25) * Math.sin((t / duration) * Math.PI / 2);
  }
  if (name === 'fx_impact') {
    return shape(sine((55 + 150 * Math.exp(-t / 0.04)) * t) * Math.exp(-t / 0.55) + n * Math.exp(-t / 0.16) * 0.25, 2.8);
  }
  if (name === 'fx_noise_sweep') {
    const gate = Math.sin((t / duration) * Math.PI);
    return n * gate * (0.35 + 0.65 * t / duration);
  }
  return (sine(124 * t) * 0.3 + sine(510 * t) * 0.2 + n * 0.18) * env(t, 0.002, 0.5, 0, 0.22, duration);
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

writeText(path.join(outDir, 'manifest.json'), `${JSON.stringify({
  id: 'built-in-techno-kit-v1',
  license,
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

Do not replace these files with third-party samples unless the original source explicitly allows raw sample redistribution.
`);

console.log(`Generated ${samples.length} samples in ${path.relative(rootDir, outDir)}`);

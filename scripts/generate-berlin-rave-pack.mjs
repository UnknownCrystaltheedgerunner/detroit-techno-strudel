import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sampleRate = 44100;
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(rootDir, 'public', 'samples', 'berlin-rave-pack');

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const midi = (note) => 440 * 2 ** ((note - 69) / 12);
const sine = (phase) => Math.sin(phase * Math.PI * 2);
const saw = (phase) => 2 * (phase - Math.floor(phase + 0.5));
const square = (phase) => (sine(phase) >= 0 ? 1 : -1);
const shape = (x, amount) => Math.tanh(x * amount) / Math.tanh(amount);

const env = (t, attack, decay, sustain = 0, release = 0, duration = 1) => {
  if (t < attack) return attack === 0 ? 1 : t / attack;
  const releaseStart = duration - release;
  if (release > 0 && t > releaseStart) return sustain * Math.max(0, (duration - t) / release);
  return sustain + (1 - sustain) * Math.exp(-(t - attack) / Math.max(0.0001, decay));
};

const hashNoise = (i, seed) => {
  let x = (i + 1) * 374761393 + seed * 668265263;
  x = (x ^ (x >>> 13)) * 1274126177;
  x = x ^ (x >>> 16);
  return (x >>> 0) / 2147483648 - 1;
};

function biquadCoeffs(type, freq, q) {
  const f = clamp(freq, 20, sampleRate * 0.45);
  const w0 = (2 * Math.PI * f) / sampleRate;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  const alpha = sin / (2 * Math.max(0.1, q));
  let b0 = 1, b1 = 0, b2 = 0;
  const a0 = 1 + alpha, a1 = -2 * cos, a2 = 1 - alpha;
  if (type === 'lp') {
    b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2;
  } else if (type === 'hp') {
    b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2;
  } else if (type === 'bp') {
    b0 = alpha; b1 = 0; b2 = -alpha;
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}

function applyBiquad(data, type, freq, q = 0.707) {
  const { b0, b1, b2, a1, a2 } = biquadCoeffs(type, freq, q);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < data.length; i += 1) {
    const x0 = data[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x0; y2 = y1; y1 = y0;
    data[i] = y0;
  }
}

function applySweptLowpass(data, startFreq, endFreq, decaySec, q = 2.4) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate;
    const freq = endFreq + (startFreq - endFreq) * Math.exp(-t / decaySec);
    const { b0, b1, b2, a1, a2 } = biquadCoeffs('lp', freq, q);
    const x0 = data[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x0; y2 = y1; y1 = y0;
    data[i] = y0;
  }
}

function applyWarehouseReverb(data, mix, decay) {
  const taps = [0.011, 0.019, 0.031, 0.047, 0.068, 0.097, 0.131].map((sec) => Math.round(sec * sampleRate));
  const wet = new Float32Array(data.length);
  for (let i = 0; i < data.length; i += 1) {
    let sum = 0;
    for (let k = 0; k < taps.length; k += 1) {
      const idx = i - taps[k];
      if (idx >= 0) {
        const g = Math.pow(decay, k + 1) * (k % 2 === 0 ? 1 : -0.82);
        sum += (data[idx] + wet[idx] * 0.42) * g;
      }
    }
    wet[i] = sum / taps.length;
  }
  for (let i = 0; i < data.length; i += 1) {
    data[i] = data[i] * (1 - mix) + wet[i] * mix;
  }
}

function finalize(data, ceiling = 0.95) {
  let mean = 0;
  for (let i = 0; i < data.length; i += 1) mean += data[i];
  mean /= data.length;
  const fade = Math.min(data.length, Math.round(0.004 * sampleRate));
  let peak = 0;
  for (let i = 0; i < data.length; i += 1) {
    data[i] -= mean;
    if (i >= data.length - fade) data[i] *= (data.length - 1 - i) / fade;
    const a = Math.abs(data[i]);
    if (a > peak) peak = a;
  }
  if (peak > 0) {
    const gain = ceiling / peak;
    for (let i = 0; i < data.length; i += 1) data[i] = clamp(data[i] * gain, -1, 1);
  }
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
    buffer.writeInt16LE(Math.round(clamp(data[i], -1, 1) * 32767), 44 + i * bytesPerSample);
  }
  fs.writeFileSync(filePath, buffer);
}

// Neo-Berlin 140 BPM Rave / Hard-Techno Expansion Samples (derived from reference DSP DNA)
const specs = [
  {
    name: 'br_kick_rave',
    dir: 'kicks',
    duration: 0.44,
    render(data, seed) {
      // 52Hz chesty punch + 2.4kHz crunch transient + glued sub sustain (140 BPM beat = 428ms)
      let p = 0;
      let cp = 0;
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        const freq = 52 + 230 * Math.exp(-t / 0.026) + 28 * Math.exp(-t / 0.11);
        p += freq / sampleRate;
        cp += (2400 + 2800 * Math.exp(-t / 0.003)) / sampleRate;
        const body = sine(p) * env(t, 0.001, 0.24, 0.14, 0.06, 0.44);
        const crunch = (sine(cp) * 0.55 + hashNoise(i, seed) * 0.45) * Math.exp(-t / 0.0065) * 0.48;
        data[i] = shape((body + crunch) * 1.45, 3.1);
      }
      applyBiquad(data, 'hp', 30, 0.707);
      applyBiquad(data, 'lp', 4200, 0.8);
    },
  },
  {
    name: 'br_kick_gated',
    dir: 'kicks',
    duration: 0.43,
    render(data, seed) {
      // Heavy industrial overdriven Berlin gated kick (46Hz sub + mid-grit wall)
      let p = 0;
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        const freq = 46 + 270 * Math.exp(-t / 0.022) + 32 * Math.exp(-t / 0.09);
        p += freq / sampleRate;
        const body = sine(p) * env(t, 0.0008, 0.28, 0.22, 0.045, 0.43);
        const snap = hashNoise(i, seed) * Math.exp(-t / 0.007) * 0.52;
        data[i] = shape((body + snap) * 1.9, 5.2);
      }
      applyWarehouseReverb(data, 0.22, 0.65);
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        const gate = t < 0.36 ? 1 : clamp((0.43 - t) / 0.07, 0, 1);
        data[i] = shape(data[i] * 1.6, 3.0) * gate;
      }
      applyBiquad(data, 'hp', 30, 0.707);
      applyBiquad(data, 'lp', 3600, 0.85);
    },
  },
  {
    name: 'br_kick_punch',
    dir: 'kicks',
    duration: 0.38,
    render(data, seed) {
      // Bouncy 90s Rave / Hard-Trance 54Hz tight kick with crisp top knock
      let p = 0;
      let cp = 0;
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        const freq = 54 + 190 * Math.exp(-t / 0.02) + 20 * Math.exp(-t / 0.08);
        p += freq / sampleRate;
        cp += (1950 + 2200 * Math.exp(-t / 0.003)) / sampleRate;
        const body = sine(p) * env(t, 0.0008, 0.19, 0.05, 0.04, 0.38);
        const knock = (sine(cp) * 0.6 + hashNoise(i, seed) * 0.4) * Math.exp(-t / 0.005) * 0.44;
        data[i] = shape((body + knock) * 1.25, 2.3);
      }
      applyBiquad(data, 'hp', 32, 0.707);
    },
  },
  {
    name: 'br_rumble_wall',
    dir: 'bass',
    duration: 0.44,
    render(data, seed) {
      // Breathing Berlin sub-wall matching the measured 0.60->0.74->0.94 quarter-note swell
      let p = 0;
      let sub = 0;
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        p += (46 + 110 * Math.exp(-t / 0.02)) / sampleRate;
        sub += 53.8 / sampleRate;
        const seedHit = sine(p) * Math.exp(-t / 0.14);
        const rumbleOsc = sine(sub) * 0.65 + saw(sub) * 0.35 + hashNoise(i, seed) * 0.12;
        // Sidechain carve first 55ms, then swell aggressively into the off-beat!
        const pump = clamp((t - 0.035) / 0.09, 0, 1) * env(t, 0.04, 0.32, 0.55, 0.05, 0.44);
        data[i] = (seedHit * 0.6 + rumbleOsc * 0.85) * pump;
      }
      applyWarehouseReverb(data, 0.62, 0.78);
      for (let i = 0; i < data.length; i += 1) data[i] = shape(data[i] * 2.8, 3.8);
      applyBiquad(data, 'lp', 155, 1.15);
      applyBiquad(data, 'hp', 34, 0.707);
    },
  },
  {
    name: 'br_bass_donk',
    dir: 'bass',
    duration: 0.24,
    render(data) {
      // Iconic off-beat 90s Rave / Neo-Berlin FM bounce bass (pitched at F1/A1)
      let p1 = 0;
      let p2 = 0;
      const f0 = midi(33); // A1 = 55Hz
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        p1 += f0 / sampleRate;
        p2 += (f0 * 2) / sampleRate;
        const fmIndex = 2.6 * Math.exp(-t / 0.055);
        const wave = sine(p1 + sine(p2) * fmIndex * 0.25) * 0.7 + saw(p1) * 0.45;
        data[i] = shape(wave * env(t, 0.002, 0.14, 0.1, 0.03, 0.24) * 1.4, 2.2);
      }
      applySweptLowpass(data, 1350, 190, 0.09, 2.2);
      applyBiquad(data, 'hp', 36, 0.707);
    },
  },
  {
    name: 'br_hoover',
    dir: 'synths',
    duration: 0.72,
    render(data) {
      // Classic 90s Rave Hoover (pitch-sweeping detuned PWM/saw stack)
      const detunes = [0.986, 0.994, 1.0, 1.007, 1.015];
      const phases = detunes.map(() => 0);
      const base = midi(45); // A2
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        const pitchBend = 1 + 0.34 * Math.exp(-t / 0.12) - 0.1 * (t / 0.72);
        const lfo = 1 + 0.018 * sine(t * 6.5);
        let sum = 0;
        for (let k = 0; k < detunes.length; k += 1) {
          phases[k] += (base * detunes[k] * pitchBend * lfo) / sampleRate;
          sum += saw(phases[k]) * 0.6 + square(phases[k] * 0.5) * 0.35;
        }
        data[i] = shape((sum / detunes.length) * env(t, 0.008, 0.42, 0.22, 0.14, 0.72) * 1.5, 2.8);
      }
      applySweptLowpass(data, 3200, 520, 0.26, 2.6);
      applyBiquad(data, 'hp', 140, 0.707);
      applyWarehouseReverb(data, 0.26, 0.68);
    },
  },
  {
    name: 'br_screech',
    dir: 'synths',
    duration: 0.58,
    render(data) {
      // Warm detuned Berlin dark fifth synth stab (replaces piercing 1.85kHz FM screech)
      const notes = [45, 52, 57]; // A2 E3 A3 power-fifth
      const detunes = [0.994, 1.0, 1.006];
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        let sum = 0;
        for (const n of notes) {
          const f = midi(n);
          for (const d of detunes) sum += saw(f * d * t);
        }
        sum /= notes.length * detunes.length;
        data[i] = shape(sum * env(t, 0.005, 0.32, 0.14, 0.12, 0.58) * 1.4, 2.0);
      }
      applySweptLowpass(data, 2100, 380, 0.22, 1.8);
      applyBiquad(data, 'hp', 140, 0.707);
      applyWarehouseReverb(data, 0.34, 0.7);
    },
  },
  {
    name: 'br_stab_trance',
    dir: 'synths',
    duration: 0.85,
    render(data) {
      // Euphoric Neo-Berlin Hard-Trance supersaw chord stab (A minor 9 / rave fifth)
      const notes = [57, 60, 64, 67, 71]; // A3 C4 E4 G4 B4
      const detunes = [0.992, 0.997, 1.0, 1.004, 1.009];
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        let chord = 0;
        for (let n = 0; n < notes.length; n += 1) {
          const f = midi(notes[n]);
          for (let d = 0; d < detunes.length; d += 1) {
            chord += saw(f * detunes[d] * t);
          }
        }
        chord /= notes.length * detunes.length;
        data[i] = shape(chord * env(t, 0.004, 0.48, 0.18, 0.18, 0.85) * 1.5, 1.8);
      }
      applySweptLowpass(data, 4800, 750, 0.32, 1.9);
      applyBiquad(data, 'hp', 190, 0.707);
      applyWarehouseReverb(data, 0.38, 0.74);
    },
  },
  {
    name: 'br_hat_offbeat',
    dir: 'hats',
    duration: 0.22,
    render(data, seed) {
      // Clean, focused club 909 off-beat open hat (controlled brightness so hi-band stays ~3-4%)
      const metalFreqs = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0];
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        let m = 0;
        for (let k = 0; k < metalFreqs.length; k += 1) m += square(metalFreqs[k] * t);
        m /= metalFreqs.length;
        const n = hashNoise(i, seed);
        data[i] = (n * 0.65 + m * 0.35) * env(t, 0.002, 0.11, 0, 0.03, 0.22);
      }
      applyBiquad(data, 'hp', 6400, 0.85);
      applyBiquad(data, 'lp', 12500, 0.707);
    },
  },
  {
    name: 'br_clap_rave',
    dir: 'snares-claps',
    duration: 0.32,
    render(data, seed) {
      // Punchy layered rave clap with tight warehouse slap
      for (let i = 0; i < data.length; i += 1) {
        const t = i / sampleRate;
        const n = hashNoise(i, seed);
        const t1 = Math.exp(-Math.abs(t - 0.001) / 0.0045);
        const t2 = Math.exp(-Math.abs(t - 0.011) / 0.0045);
        const t3 = Math.exp(-Math.abs(t - 0.021) / 0.0055);
        const tail = t > 0.024 ? Math.exp(-(t - 0.024) / 0.09) * 0.85 : 0;
        data[i] = n * (t1 + t2 * 0.92 + t3 * 0.88 + tail);
      }
      applyBiquad(data, 'bp', 1420, 1.1);
      applyWarehouseReverb(data, 0.28, 0.65);
    },
  },
];

fs.mkdirSync(outDir, { recursive: true });
const strudelMap = { _base: '/samples/berlin-rave-pack/' };

for (const spec of specs) {
  const rel = `${spec.dir}/${spec.name}.wav`;
  const full = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const frames = Math.round(spec.duration * sampleRate);
  const data = new Float32Array(frames);
  const seed = [...spec.name].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  spec.render(data, seed);
  finalize(data, 0.95);
  writeWav(full, data);
  strudelMap[spec.name] = [rel];
}

fs.writeFileSync(path.join(outDir, 'strudel.json'), `${JSON.stringify(strudelMap, null, 2)}\n`, 'utf8');
console.log(`Generated ${specs.length} Berlin Rave 140 expansion samples in ${path.relative(rootDir, outDir)}`);

import { describe, expect, it } from 'vitest';
import { computeXyParameters, encodeStereoWav } from './strudelAudioBridge';

describe('strudelAudioBridge WAV export', () => {
  it('encodes valid 16-bit stereo RIFF/WAVE PCM buffers with clamping', () => {
    const left = new Float32Array([0, 0.5, 1.25, -1.5]);
    const right = new Float32Array([0, -0.5, 1.0, -1.0]);
    const buf = encodeStereoWav([left], [right], 44100);
    const view = new DataView(buf);

    const ascii = (offset: number, len: number) =>
      String.fromCharCode(...new Uint8Array(buf, offset, len));

    expect(ascii(0, 4)).toBe('RIFF');
    expect(ascii(8, 4)).toBe('WAVE');
    expect(ascii(12, 4)).toBe('fmt ');
    expect(view.getUint16(20, true)).toBe(1); // PCM
    expect(view.getUint16(22, true)).toBe(2); // Stereo
    expect(view.getUint32(24, true)).toBe(44100);
    expect(view.getUint16(34, true)).toBe(16); // 16-bit
    expect(ascii(36, 4)).toBe('data');
    expect(view.getUint32(40, true)).toBe(4 * 2 * 2); // 4 frames * 2 channels * 2 bytes
    expect(buf.byteLength).toBe(44 + 16);

    // Check clamped max/min PCM samples
    expect(view.getInt16(44 + 8, true)).toBe(32767); // left[2] = 1.25 -> clamped to 1
    expect(view.getInt16(44 + 12, true)).toBe(-32768); // left[3] = -1.5 -> clamped to -1
  });

  it('computes musical XY filter and dub send parameters', () => {
    const mid = computeXyParameters(0.5, 0.5, true);
    expect(mid.cutoffHz).toBeGreaterThan(1000);
    expect(mid.cutoffHz).toBeLessThan(1800);
    expect(mid.dubMix).toBeCloseTo(0.46);
  });
});

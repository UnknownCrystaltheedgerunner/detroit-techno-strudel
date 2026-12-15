import { describe, expect, it } from 'vitest';
import { fragmentShaders } from '../visuals/shaders';
import { DEFAULT_LAVA_PALETTE_ID, LAVA_PALETTES } from './lavaPalettes';
import { lavaFragmentShader } from './lavaShaders';

describe('lava room palettes and shader', () => {
  it('uses molten red and cyan-green as the default two-color pair', () => {
    const defaultPalette = LAVA_PALETTES.find((palette) => palette.id === DEFAULT_LAVA_PALETTE_ID);

    expect(defaultPalette?.colors).toEqual(['#ff1f12', '#00d1b8']);
  });

  it('keeps every user-facing palette to exactly two colors', () => {
    expect(LAVA_PALETTES.length).toBeGreaterThan(1);

    for (const palette of LAVA_PALETTES) {
      expect(palette.colors).toHaveLength(2);
    }
  });

  it('exports a lava room shader distinct from thermal fluid', () => {
    expect(lavaFragmentShader).toContain('uPrimaryColor');
    expect(lavaFragmentShader).toContain('uSecondaryColor');
    expect(lavaFragmentShader).toContain('uLampSize');
    expect(lavaFragmentShader).toContain('uLampCenter');
    expect(lavaFragmentShader).toContain('cylinderMask');
    expect(lavaFragmentShader).not.toBe(fragmentShaders['thermal-fluid']);
  });
});

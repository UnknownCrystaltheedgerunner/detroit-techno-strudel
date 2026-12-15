export interface LavaPalette {
  id: string;
  name: string;
  colors: readonly [string, string];
}

export const DEFAULT_LAVA_PALETTE_ID = 'thermal-current';

export const LAVA_PALETTES = [
  {
    id: DEFAULT_LAVA_PALETTE_ID,
    name: 'Thermal current',
    colors: ['#ff1f12', '#00d1b8'],
  },
  {
    id: 'solar-glass',
    name: 'Solar glass',
    colors: ['#ff7a18', '#00a6ff'],
  },
  {
    id: 'violet-fuse',
    name: 'Violet fuse',
    colors: ['#ff2f7d', '#37f2ff'],
  },
] as const satisfies readonly LavaPalette[];

export type LavaPaletteId = (typeof LAVA_PALETTES)[number]['id'];

export const LAVA_PALETTE_BY_ID: Record<LavaPaletteId, LavaPalette> = Object.fromEntries(
  LAVA_PALETTES.map((palette) => [palette.id, palette]),
) as Record<LavaPaletteId, LavaPalette>;

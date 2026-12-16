import { TECHNO_KIT_SAMPLE_MAP_PATH } from './technoKit';

export type SoundPackId = 'core' | 'berlin-rave-140';

const BASE_URL = (import.meta.env?.BASE_URL ?? '/').replace(/\/?$/, '/');

export const BERLIN_RAVE_SAMPLE_MAP_PATH = `${BASE_URL}samples/berlin-rave-pack/strudel.json`;

export interface SoundPackPlugin {
  id: SoundPackId;
  name: string;
  shortLabel: string;
  description: string;
  sampleMapPaths: readonly string[];
  enableClubGlue: boolean;
}

export const SOUND_PACK_PLUGINS: Record<SoundPackId, SoundPackPlugin> = {
  core: {
    id: 'core',
    name: 'Core 909 Studio',
    shortLabel: 'CORE',
    description: 'Built-in Detroit 909 / Studio kit with clean transparent bus.',
    sampleMapPaths: [TECHNO_KIT_SAMPLE_MAP_PATH],
    enableClubGlue: false,
  },
  'berlin-rave-140': {
    id: 'berlin-rave-140',
    name: 'Berlin Rave 140 Pack',
    shortLabel: 'BERLIN 140+',
    description:
      'Neo-Berlin 140 BPM expansion plugin: hard/gated kicks, rolling & off-beat rave bass, Hoover/Screech/Supersaw synths + Club Bus Glue.',
    sampleMapPaths: [TECHNO_KIT_SAMPLE_MAP_PATH, BERLIN_RAVE_SAMPLE_MAP_PATH],
    enableClubGlue: true,
  },
};

export const SOUND_PACK_LIST: readonly SoundPackPlugin[] = [
  SOUND_PACK_PLUGINS.core,
  SOUND_PACK_PLUGINS['berlin-rave-140'],
] as const;

export function getSoundPack(id?: SoundPackId): SoundPackPlugin {
  return (id && SOUND_PACK_PLUGINS[id]) || SOUND_PACK_PLUGINS.core;
}

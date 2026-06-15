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
  const index = ((seed + offset) % samples.length + samples.length) % samples.length;
  return samples[index];
}

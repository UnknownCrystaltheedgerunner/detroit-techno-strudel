const BASE_URL = (import.meta.env?.BASE_URL ?? '/').replace(/\/?$/, '/');

export const TECHNO_KIT_SAMPLE_MAP_PATH = `${BASE_URL}samples/techno-kit/strudel.json`;

export const TECHNO_KIT_SAMPLES = {
  kicks: ['kick_dry', 'kick_hard', 'kick_distorted', 'kick_short', 'fp_kick_04', 'fp_kick_06'],
  rumbles: ['rumble_c', 'rumble_f', 'rumble_tail', 'sub_drone'],
  hats: ['hat_tight', 'hat_metal', 'hat_open', 'ride_pressure', 'fp_closed_hat_01', 'fp_closed_hat_02', 'fp_open_hat_02'],
  snaresClaps: ['clap_dry', 'clap_industrial', 'rim_short', 'snare_snap', 'fp_clap_01', 'fp_snare_09'],
  percussion: ['metal_hit', 'machine_tick', 'noise_shot', 'sync_accent', 'fp_shaker_04', 'fp_claves_01'],
  stabs: ['stab_minor', 'stab_dark', 'stab_filtered', 'alarm_bell'],
  melodies: ['fp_square_c4', 'fp_square_e4', 'fp_square_gsharp4', 'fp_square_c5'],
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

import type { TemplateDefinition } from '../types/music';
import { TECHNO_KIT_SAMPLE_MAP_PATH } from './technoKit';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'dry-machine-pressure',
    name: 'Dry Machine Pressure',
    description: 'Dry 909-drive machine funk with clipped metal hits and a pressure-room return.',
    defaultBpm: 144,
    code: `// Dry Machine Pressure - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(144/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_dry*4 kick_hard*4 ~ kick_dry*4>").gain("<.16 .9 1 0 .84>").lpf("<900 1500 2600 700 1200>"),
  // Rumble
  s("<~ rumble_c ~ rumble_tail sub_drone>").gain("<0 .38 .56 .18 .28>").lpf("<280 420 520 260 340>").room("<.08 .12 .2 .32 .18>"),
  // Pressure
  s("<~ hat_tight*8 [hat_metal ride_pressure]*4 ~ ride_pressure*4>").gain("<.04 .28 .52 .08 .32>").hpf(1800).room("<.04 .08 .16 .26 .12>"),
  // Fracture
  s("<~ <machine_tick ~ rim_short sync_accent> <rim_short snare_snap metal_hit rim_short> <~ noise_shot rim_short ~> <snare_snap ~ rim_short ~>>").gain("<0 .42 .6 .28 .22>"),
  // Signal
  s("<~ ~ <stab_minor ~ stab_dark> <alarm_bell ~ stab_filtered stab_dark> <fx_room_hit ~ ~ ~>>").gain("<0 0 .32 .22 .12>").delay("<0 .04 .12 .2 .08>").room("<.08 .16 .32 .5 .28>")
)`,
  },
  {
    id: 'black-room-rumble',
    name: 'Black Room Rumble',
    description: 'A dark room rumble system with industrial claps, metal hats, and a hard return.',
    defaultBpm: 142,
    code: `// Black Room Rumble - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(142/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_hard*4 [kick_hard kick_short kick_hard kick_distorted] ~ kick_hard*4>").gain("<.12 .92 1 0 .86>").lpf("<850 1600 2800 650 1200>"),
  // Rumble
  s("<~ rumble_f ~ rumble_c rumble_tail>").gain("<0 .42 .62 .2 .32>").lpf("<260 390 560 240 330>").room("<.12 .16 .24 .38 .2>"),
  // Pressure
  s("<~ [hat_metal hat_tight]*4 [ride_pressure hat_metal]*4 ~ [ride_pressure hat_open]*2>").gain("<.06 .3 .58 .1 .36>").hpf(1900).room("<.06 .1 .18 .3 .14>"),
  // Fracture
  s("<~ <~ clap_industrial ~ rim_short> <snare_snap rim_short metal_hit clap_dry> <~ noise_shot sync_accent> <clap_industrial ~ rim_short ~>>").gain("<0 .46 .64 .32 .26>"),
  // Alarm
  s("<~ ~ <stab_dark ~ stab_minor> <alarm_bell stab_filtered ~ stab_dark> <fx_impact ~ ~ ~>>").gain("<0 0 .34 .24 .12>").delay("<0 .06 .14 .22 .1>").room("<.1 .18 .34 .56 .3>")
)`,
  },
  {
    id: 'metallic-return',
    name: 'Metallic Return',
    description: 'Metallic percussion grids and filtered stabs folding back into a tight 909 return.',
    defaultBpm: 145,
    code: `// Metallic Return - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(145/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_short*4 kick_dry*4 ~ kick_distorted kick_dry kick_short kick_dry>").gain("<.14 .9 .98 0 .82>").lpf("<780 1450 2500 620 1180>"),
  // Rumble
  s("<~ sub_drone ~ rumble_tail rumble_c>").gain("<0 .36 .54 .18 .3>").lpf("<240 360 510 220 320>").room("<.1 .14 .22 .34 .18>"),
  // Pressure
  s("<~ hat_tight*8 [hat_metal ride_pressure hat_open ride_pressure]*2 ~ ride_pressure*4>").gain("<.05 .3 .56 .08 .34>").hpf(2000).room("<.04 .08 .14 .28 .12>"),
  // Fracture
  s("<~ <machine_tick rim_short ~ sync_accent> <metal_hit rim_short snare_snap machine_tick> <~ noise_shot rim_short sync_accent> <snare_snap ~ metal_hit ~>>").gain("<0 .44 .62 .3 .24>"),
  // Return
  s("<~ ~ <stab_filtered ~ stab_minor> <alarm_bell stab_dark stab_filtered ~> <fx_noise_sweep ~ ~ fx_room_hit>>").gain("<0 0 .32 .24 .14>").delay("<0 .05 .14 .24 .1>").room("<.1 .18 .36 .58 .32>")
)`,
  },
  {
    id: 'substructure-break',
    name: 'Substructure Break',
    description: 'Sub-heavy break pressure with snapping claps and industrial room accents.',
    defaultBpm: 140,
    code: `// Substructure Break - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(140/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("<~ kick_distorted*4 kick_hard*4 ~ [kick_short kick_hard kick_short kick_hard]>").gain("<.16 .88 .96 0 .8>").lpf("<760 1350 2400 600 1100>"),
  // Rumble
  s("<~ sub_drone ~ rumble_f rumble_tail>").gain("<0 .4 .58 .22 .34>").lpf("<220 340 500 210 310>").room("<.12 .18 .26 .4 .22>"),
  // Pressure
  s("<~ [hat_tight machine_tick]*4 [hat_metal ride_pressure]*4 ~ [hat_open ride_pressure]*2>").gain("<.05 .28 .52 .12 .32>").hpf(1750).room("<.05 .1 .18 .32 .14>"),
  // Fracture
  s("<~ <clap_dry ~ rim_short sync_accent> <clap_industrial rim_short metal_hit snare_snap> <~ noise_shot rim_short machine_tick> <snare_snap ~ rim_short ~>>").gain("<0 .48 .62 .34 .26>"),
  // Subsignal
  s("<~ ~ <stab_dark ~ stab_filtered> <alarm_bell stab_minor ~ stab_dark> <fx_riser ~ fx_impact ~>>").gain("<0 0 .3 .22 .12>").delay("<0 .04 .12 .2 .08>").room("<.08 .16 .32 .52 .3>")
)`,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

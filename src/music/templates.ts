import type { TemplateDefinition } from '../types/music';
import { TECHNO_KIT_SAMPLE_MAP_PATH } from './technoKit';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'detroit-acid-909',
    name: 'Detroit 909 / Acid 303',
    description: 'Punchy 909 four-on-the-floor, squelchy resonant 303 acid line, off-beat hats, and dubby minor stabs.',
    defaultBpm: 136,
    code: `// Detroit 909 / Acid 303 - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s (4 bars) | groove 8-18s (6 bars) | peak 18-30s (8 bars) | break 30-38s (4 bars) | outro 38-45s (4 bars)
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(136/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')

const engine = arrange(
  [4, s("kick_dry*4").lpf(420).gain(.82)],
  [6, s("kick_dry*4").gain(.96)],
  [8, s("kick_hard*4").gain(1)],
  [4, s("kick_dry ~ ~ ~").lpf(320).gain(.55)],
  [4, s("kick_hard*4").gain(.95)]
)

const rumble = arrange(
  [4, silence],
  [6, s("rumble_c*4").gain(.32).lpf(130)],
  [8, s("rumble_c*4").gain(.42).lpf(145)],
  [4, s("sub_drone").slow(2).gain(.28).lpf(120)],
  [4, s("rumble_c*4").gain(.36).lpf(135)]
)

const pressure = arrange(
  [4, s("hat_tight*8").gain(".12 .24 .14 .28").hpf(5500)],
  [6, stack(
    s("~ hat_open ~ hat_open").gain(.42).hpf(5200),
    s("hat_tight*16").gain(".12 .22 .16 .32").hpf(6200)
  )],
  [8, stack(
    s("~ hat_open ~ hat_open").gain(.5).hpf(5200),
    s("hat_tight*16").gain(".14 .28 .18 .38").hpf(6200),
    s("~ ride_pressure ~ ride_pressure").gain(.24).hpf(4800)
  )],
  [4, s("hat_tight*16").gain(".1 .18 .12 .24").hpf(7000).room(.3)],
  [4, stack(
    s("~ hat_open ~ hat_open").gain(.46).hpf(5200),
    s("hat_tight*16").gain(".12 .24 .16 .32").hpf(6200)
  )]
)

const fracture = arrange(
  [4, s("~ ~ ~ rim_short").gain(.26).room(.2)],
  [6, s("~ clap_dry ~ clap_dry").gain(.52).room(.16)],
  [8, stack(
    s("~ clap_dry ~ clap_dry").gain(.58).room(.18),
    s("~ ~ rim_short ~ ~ rim_short ~ sync_accent").gain(.28).pan(sine.range(.3, .7).slow(4))
  )],
  [4, s("~ ~ clap_dry ~").gain(.42).delay(.35).delaytime(.375).delayfeedback(.45).room(.45)],
  [4, s("~ clap_dry ~ clap_dry").gain(.54).room(.16)]
)

// Motif: resonant 303-style acid bassline with sweeping LPF
const acid = note("c2 ~ c2 eb2 ~ g1 c2 ~ bb1 c2 ~ eb2 f2 ~ g2 eb2")
  .s("sawtooth")
  .attack(.005).decay(.15).sustain(.04).release(.05)
  .lpq(11)
  .distort(.32)

const motif = arrange(
  [4, acid.lpf(sine.range(260, 620).slow(4)).gain(.32)],
  [6, acid.lpf(sine.range(380, 1450).slow(6)).gain(.44)],
  [8, acid.lpf(sine.range(520, 2800).slow(4)).gain(.52).delay(.18).delaytime(.375).delayfeedback(.32)],
  [4, acid.lpf(sine.range(900, 3200).slow(2)).gain(.46).delay(.32).delaytime(.375).delayfeedback(.5).room(.35)],
  [4, acid.lpf(sine.range(420, 1900).slow(4)).gain(.48)]
)

const stabs = arrange(
  [4, s("~ ~ ~ stab_filtered").slow(2).gain(.22).delay(.35).delaytime(.375).delayfeedback(.45).room(.45)],
  [6, s("~ ~ stab_minor ~ ~ ~ ~ ~").gain(.3).delay(.32).delaytime(.375).delayfeedback(.42).room(.38)],
  [8, s("~ ~ stab_minor ~ ~ ~ stab_filtered ~").gain(.36).delay(.35).delaytime(.375).delayfeedback(.48).room(.42)],
  [4, s("stab_minor ~ ~ ~").slow(2).gain(.38).delay(.48).delaytime(.375).delayfeedback(.6).room(.6)],
  [4, s("~ ~ stab_minor ~ ~ ~ ~ ~").gain(.32).delay(.3).delaytime(.375).delayfeedback(.4).room(.38)]
)

stack(engine, rumble, pressure, fracture, motif, stabs)`,
  },
  {
    id: 'berlin-hard-rumble',
    name: 'Berlin Hard Techno (Rumble)',
    description: 'Relentless 144 BPM industrial warehouse kick, pumping low-end rumble, metallic rides, and dark stabs.',
    defaultBpm: 144,
    code: `// Berlin Hard Techno (Rumble) - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s (4 bars) | groove 8-18s (6 bars) | peak 18-30s (8 bars) | break 30-38s (4 bars) | outro 38-45s (4 bars)
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(144/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')

const engine = arrange(
  [4, s("kick_hard*4").lpf(550).gain(.88)],
  [6, s("kick_hard*4").gain(1)],
  [8, s("kick_distorted*4").gain(1)],
  [4, s("kick_hard ~ kick_hard ~").lpf(280).gain(.55).room(.4)],
  [4, s("kick_distorted*4").gain(1)]
)

// Rumble: pumping warehouse sub-bass behind the 4/4 kick
const rumble = arrange(
  [4, s("rumble_c*4").gain(.38).lpf(120)],
  [6, stack(
    s("rumble_c*4").gain(.58).lpf(135),
    note("~ c1 c1 c1").fast(4).s("sine").gain(".22 .32 .24").lpf(110)
  )],
  [8, stack(
    s("rumble_tail*4").gain(.68).lpf(150),
    note("~ c1 c1 c1").fast(4).s("sine").gain(".26 .38 .28").lpf(125)
  )],
  [4, s("sub_drone").slow(2).gain(.42).lpf(140).room(.5)],
  [4, stack(
    s("rumble_c*4").gain(.62).lpf(145),
    note("~ c1 c1 c1").fast(4).s("sine").gain(".24 .34 .26").lpf(120)
  )]
)

const pressure = arrange(
  [4, s("~ hat_metal ~ hat_metal").gain(.28).hpf(5500)],
  [6, stack(
    s("~ ride_pressure ~ ride_pressure").gain(.42).hpf(4400),
    s("hat_metal*8").gain(".16 .3 .2 .34").hpf(6500)
  )],
  [8, stack(
    s("~ ride_pressure ~ ride_pressure").gain(.54).hpf(4200),
    s("hat_metal*16").gain(".16 .32 .22 .4").hpf(6500),
    s("~ hat_open ~ hat_open").gain(.36).hpf(5800)
  )],
  [4, s("noise_shot*4").gain(".12 .22 .18 .28").hpf(2400).room(.55)],
  [4, stack(
    s("~ ride_pressure ~ ride_pressure").gain(.48).hpf(4200),
    s("hat_metal*16").gain(".14 .28 .2 .34").hpf(6500)
  )]
)

const fracture = arrange(
  [4, s("~ ~ ~ metal_hit").slow(2).gain(.3).room(.45)],
  [6, s("~ clap_industrial ~ clap_industrial").gain(.52).room(.28)],
  [8, stack(
    s("~ clap_industrial ~ clap_industrial").gain(.58).room(.28),
    s("~ ~ metal_hit ~ ~ ~ [rim_short metal_hit] ~").gain(.34).delay(.22).delaytime(.1875).room(.38)
  )],
  [4, s("fx_riser").slow(4).gain(.38).room(.5)],
  [4, stack(
    s("~ clap_industrial ~ clap_industrial").gain(.56).room(.28),
    s("~ ~ ~ metal_hit").gain(.32).room(.35)
  )]
)

// Motif: aggressive dark screech/industrial synth pulse
const motif = arrange(
  [4, silence],
  [6, note("c2 ~ eb2 ~ c2 ~ f#2 ~").s("sawtooth").lpf(sine.range(320, 980).slow(8)).lpq(8).decay(.12).sustain(.03).distort(.45).gain(.28).room(.35)],
  [8, note("c2 ~ eb2 c2 ~ f#2 ~ eb2").s("sawtooth").lpf(sine.range(480, 1900).slow(4)).lpq(9).decay(.14).sustain(.04).distort(.55).gain(.36).delay(.22).delaytime(.375).delayfeedback(.38).room(.4)],
  [4, note("c3 ~ ~ eb3 ~ ~ f#3 ~").s("sawtooth").lpf(sine.range(700, 2600).slow(2)).lpq(10).decay(.22).sustain(.05).distort(.5).gain(.34).delay(.4).delaytime(.375).delayfeedback(.55).room(.6)],
  [4, note("c2 ~ eb2 c2 ~ f#2 ~ eb2").s("sawtooth").lpf(sine.range(450, 1500).slow(4)).lpq(8).decay(.13).sustain(.04).distort(.5).gain(.34).room(.35)]
)

const stabs = arrange(
  [4, s("stab_dark ~ ~ ~").slow(2).gain(.26).room(.5)],
  [6, s("~ ~ ~ stab_dark").slow(2).gain(.32).delay(.3).delaytime(.375).delayfeedback(.45).room(.48)],
  [8, s("stab_dark ~ ~ ~ ~ ~ alarm_bell ~").slow(2).gain(.36).delay(.35).delaytime(.375).delayfeedback(.5).room(.52)],
  [4, s("alarm_bell ~ stab_dark ~").slow(2).gain(.38).delay(.45).delaytime(.375).delayfeedback(.6).room(.65)],
  [4, s("fx_impact ~ ~ ~").slow(4).gain(.45).room(.5)]
)

stack(engine, rumble, pressure, fracture, motif, stabs)`,
  },
  {
    id: 'hypnotic-minimal-loop',
    name: 'Hypnotic / Minimal Techno',
    description: '132 BPM polyrhythmic modular plucks, tight sub-kick, micro-percussion stereo groove, and dub echoes.',
    defaultBpm: 132,
    code: `// Hypnotic / Minimal Techno - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s (4 bars) | groove 8-18s (6 bars) | peak 18-30s (8 bars) | break 30-38s (4 bars) | outro 38-45s (4 bars)
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(132/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')

const engine = arrange(
  [4, s("kick_short*4").lpf(500).gain(.84)],
  [6, s("kick_short*4").gain(.95)],
  [8, s("kick_short*4").gain(.98)],
  [4, s("kick_short ~ ~ ~").lpf(300).gain(.48)],
  [4, s("kick_short*4").gain(.94)]
)

// Rumble: rolling 5-step polyrhythmic sub-bass
const rumble = arrange(
  [4, note("c2 ~ c2 ~ ~").fast(2).s("triangle").lpf(220).decay(.18).sustain(.05).gain(.34)],
  [6, note("c2 ~ c2 eb2 ~").fast(2).s("triangle").lpf(260).decay(.18).sustain(.05).gain(.46)],
  [8, note("c2 ~ c2 eb2 g1").fast(2).s("triangle").lpf(310).decay(.19).sustain(.06).gain(.52)],
  [4, s("sub_drone").slow(2).gain(.26).lpf(140)],
  [4, note("c2 ~ c2 eb2 ~").fast(2).s("triangle").lpf(250).decay(.18).sustain(.05).gain(.46)]
)

const pressure = arrange(
  [4, s("fp_shaker_04*8").gain(".12 .24 .16 .28").hpf(4200).pan(sine.range(.35, .65).slow(4))],
  [6, stack(
    s("fp_shaker_04*16").gain(".12 .22 .14 .3 .16 .24 .12 .26").hpf(4200).pan(sine.range(.25, .75).slow(4)),
    s("~ hat_tight ~ hat_tight").gain(.36).hpf(6200)
  )],
  [8, stack(
    s("fp_shaker_04*16").gain(".14 .26 .16 .34 .18 .28 .14 .3").hpf(4200).pan(sine.range(.2, .8).slow(3)),
    s("~ hat_open ~ hat_tight").gain(.42).hpf(5800)
  )],
  [4, s("fp_shaker_04*8").gain(".1 .2 .14 .22").hpf(5000).room(.4)],
  [4, stack(
    s("fp_shaker_04*16").gain(".12 .24 .14 .3").hpf(4200).pan(sine.range(.3, .7).slow(4)),
    s("~ hat_tight ~ hat_tight").gain(.38).hpf(6200)
  )]
)

const fracture = arrange(
  [4, s("~ machine_tick ~ ~ ~ machine_tick ~").gain(.24).pan(sine.range(.25, .75).slow(3))],
  [6, stack(
    s("~ rim_short ~ ~ ~ rim_short ~ fp_claves_01").gain(.32).delay(.2).delaytime(.1875).pan(sine.range(.25, .75).slow(5)),
    s("~ ~ ~ ~ clap_dry ~ ~ ~").gain(.38).room(.22)
  )],
  [8, stack(
    s("~ rim_short ~ machine_tick ~ rim_short ~ fp_claves_01").gain(.38).delay(.25).delaytime(.1875).pan(sine.range(.2, .8).slow(3)),
    s("~ clap_dry ~ clap_dry").gain(.42).room(.22)
  )],
  [4, s("~ rim_short ~ ~ fp_claves_01 ~ ~").gain(.3).delay(.42).delaytime(.375).delayfeedback(.55).room(.5)],
  [4, s("~ rim_short ~ ~ ~ rim_short ~ fp_claves_01").gain(.32).room(.24)]
)

// Motif: 7-step hypnotic polymetric modular pluck shifting against 4/4
const pluck = note("c4 eb4 g4 ~ bb4 g4 ~")
  .fast(2)
  .s("square")
  .attack(.004).decay(.085).sustain(0).release(.04)
  .lpq(7)
  .delay(.38).delaytime(.375).delayfeedback(.52)
  .room(.32)

const motif = arrange(
  [4, pluck.lpf(sine.range(420, 950).slow(6)).gain(.22)],
  [6, pluck.lpf(sine.range(520, 1650).slow(8)).gain(.32)],
  [8, pluck.lpf(sine.range(680, 2600).slow(6)).gain(.38)],
  [4, pluck.lpf(sine.range(950, 2900).slow(3)).gain(.36).room(.55)],
  [4, pluck.lpf(sine.range(520, 1400).slow(4)).gain(.32)]
)

const stabs = arrange(
  [4, silence],
  [6, s("~ ~ ~ ~ ~ stab_filtered ~ ~").slow(2).gain(.24).delay(.45).delaytime(.375).delayfeedback(.55).room(.5)],
  [8, s("~ ~ stab_filtered ~ ~ ~ ~ stab_minor").slow(2).gain(.3).delay(.48).delaytime(.375).delayfeedback(.58).room(.55)],
  [4, s("stab_filtered ~ ~ ~").slow(2).gain(.34).delay(.55).delaytime(.375).delayfeedback(.65).room(.65)],
  [4, s("~ ~ ~ ~ ~ stab_filtered ~ ~").slow(2).gain(.26).delay(.45).delaytime(.375).delayfeedback(.52).room(.5)]
)

stack(engine, rumble, pressure, fracture, motif, stabs)`,
  },
  {
    id: 'dry-machine-pressure',
    name: 'Dry Machine Pressure',
    description: 'Dry 909-drive machine funk with clipped metal hits and a pressure-room return.',
    defaultBpm: 142,
    code: `// Dry Machine Pressure - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// 45s sections: intro 0-8s (4 bars) | groove 8-18s (6 bars) | peak 18-30s (8 bars) | break 30-38s (4 bars) | outro 38-45s (4 bars)
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(142/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')

const engine = arrange(
  [4, s("kick_dry*4").lpf(500).gain(.82)],
  [6, s("kick_dry*4").gain(.96)],
  [8, s("kick_hard*4").gain(1)],
  [4, s("kick_short ~ ~ kick_short").lpf(420).gain(.52)],
  [4, s("kick_dry*4").gain(.95)]
)

const rumble = arrange(
  [4, s("rumble_c*4").gain(.26).lpf(120)],
  [6, s("rumble_c*4").gain(.42).lpf(135)],
  [8, s("rumble_f*4").gain(.52).lpf(150)],
  [4, s("sub_drone").slow(2).gain(.28).lpf(130)],
  [4, s("rumble_c*4").gain(.4).lpf(135)]
)

const pressure = arrange(
  [4, s("hat_tight*8").gain(".12 .24 .14 .28").hpf(5800)],
  [6, stack(s("~ hat_open ~ hat_open").gain(.4).hpf(5200), s("hat_tight*16").gain(".12 .24 .16 .32").hpf(6200))],
  [8, stack(s("~ ride_pressure ~ ride_pressure").gain(.42).hpf(4600), s("hat_metal*16").gain(".14 .28 .18 .36").hpf(6500))],
  [4, s("fp_closed_hat_01*8").gain(".12 .2 .14 .24").hpf(6000).room(.3)],
  [4, stack(s("~ ride_pressure ~ ride_pressure").gain(.36).hpf(4600), s("hat_tight*16").gain(".12 .24 .16 .32").hpf(6200))]
)

const fracture = arrange(
  [4, s("~ ~ rim_short ~").gain(.26)],
  [6, s("~ clap_dry ~ [clap_dry ~ rim_short ~]").gain(.5).room(.16)],
  [8, stack(s("~ snare_snap ~ clap_dry").gain(.54).room(.18), s("~ ~ metal_hit ~ ~ sync_accent ~ ~").gain(.3))],
  [4, s("~ rim_short ~ noise_shot").gain(.34).delay(.32).delaytime(.375).room(.42)],
  [4, s("~ clap_dry ~ clap_dry").gain(.5).room(.16)]
)

// Motif: Detroit square lead hook
const motif = arrange(
  [4, note("<c4 eb4 g4 bb4>").s("fp_square_c4").lpf(900).gain(.16).attack(.01).decay(.18).sustain(.08).release(.08).delay(.25).delaytime(.375)],
  [6, note("c4 ~ eb4 ~ g4 ~ bb4 g4").s("fp_square_c4").lpf(1400).gain(.22).attack(.01).decay(.14).sustain(.06).release(.06).delay(.28).delaytime(.375)],
  [8, note("c4 ~ eb4 g4 ~ bb4 g4 eb4").s("fp_square_c4").lpf(2200).gain(.26).attack(.01).decay(.14).sustain(.06).release(.06).delay(.32).delaytime(.375).room(.28)],
  [4, note("<c4 eb4 g4 bb4>").s("fp_square_c4").lpf(1800).gain(.24).attack(.01).decay(.2).sustain(.08).release(.1).delay(.42).delaytime(.375).room(.45)],
  [4, note("c4 ~ eb4 ~ g4 ~ bb4 ~").s("fp_square_c4").lpf(1300).gain(.2).attack(.01).decay(.14).sustain(.06).release(.06).delay(.25).delaytime(.375)]
)

const stabs = arrange(
  [4, s("~ ~ ~ stab_minor").slow(2).gain(.22).delay(.32).delaytime(.375).room(.4)],
  [6, s("~ ~ stab_minor ~ ~ ~ ~ ~").gain(.28).delay(.32).delaytime(.375).room(.38)],
  [8, s("~ ~ stab_minor ~ ~ ~ stab_dark ~").gain(.34).delay(.36).delaytime(.375).room(.44)],
  [4, s("alarm_bell ~ stab_filtered ~").slow(2).gain(.32).delay(.45).delaytime(.375).room(.55)],
  [4, s("~ ~ stab_dark ~ ~ ~ ~ ~").gain(.28).delay(.3).delaytime(.375).room(.38)]
)

stack(engine, rumble, pressure, fracture, motif, stabs)`,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

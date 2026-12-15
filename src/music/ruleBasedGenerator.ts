import { cloneArrangementSections } from './sections';
import { TECHNO_KIT_SAMPLE_MAP_PATH, pickKitSample } from './technoKit';
import type { GeneratedPiece, GenerationInput, MusicGenerator, TechnoStyleId, VisualHint } from '../types/music';

function hashSeed(seed: string): number {
  return [...seed].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 2166136261);
}

function pick<T>(items: T[], seed: number, offset: number): T {
  return items[(((seed + offset) % items.length) + items.length) % items.length];
}

const STYLE_DEFAULTS: Record<TechnoStyleId, { bpm: number; titles: string[]; label: string }> = {
  'detroit-acid': {
    bpm: 136,
    titles: ['Acid 909 Protocol', 'Motor City Squelch', 'Woodward 303 Drive', 'Detroit Voltage'],
    label: 'Detroit 909 / Acid 303',
  },
  'berlin-rumble': {
    bpm: 144,
    titles: ['Kraftwerk Sub-Vault', 'Tresor Iron Rumble', 'Concrete Pressure 144', 'Black Room Piston'],
    label: 'Berlin Hard Techno (Rumble)',
  },
  'hypnotic-minimal': {
    bpm: 132,
    titles: ['Axis Polyrhythm', 'Modular Phase Shift', 'Minimal Wire Loop', 'Hypnotic Telemetry'],
    label: 'Hypnotic / Minimal Techno',
  },
};

export class RuleBasedDetroitGenerator implements MusicGenerator {
  async generate(input: GenerationInput): Promise<GeneratedPiece> {
    const seed = hashSeed(input.seed);
    const style: TechnoStyleId = input.style ?? 'detroit-acid';
    const styleMeta = STYLE_DEFAULTS[style];

    const kick =
      style === 'berlin-rumble'
        ? pick(['kick_hard', 'kick_distorted'], seed, 1)
        : style === 'hypnotic-minimal'
          ? pick(['kick_short', 'kick_dry'], seed, 1)
          : pick(['kick_dry', 'kick_hard', 'fp_kick_04'], seed, 1);

    const peakKick = style === 'berlin-rumble' ? 'kick_distorted' : style === 'hypnotic-minimal' ? kick : 'kick_hard';
    const rumble = pickKitSample('rumbles', seed, 2);
    const closedHat =
      style === 'berlin-rumble'
        ? pick(['hat_metal', 'hat_tight'], seed, 3)
        : pick(['hat_tight', 'fp_closed_hat_01', 'fp_closed_hat_02'], seed, 3);
    const openHat = pick(['hat_open', 'fp_open_hat_02'], seed, 4);
    const clap =
      style === 'berlin-rumble'
        ? pick(['clap_industrial', 'snare_snap'], seed, 5)
        : pick(['clap_dry', 'fp_clap_01', 'snare_snap'], seed, 5);
    const perc = pick(['rim_short', 'metal_hit', 'machine_tick', 'fp_claves_01', 'sync_accent'], seed, 6);
    const stab = pickKitSample('stabs', seed, 7);
    const fx = pickKitSample('fx', seed, 9);

    const acidLines = [
      'c2 ~ c2 eb2 ~ g1 c2 ~ bb1 c2 ~ eb2 f2 ~ g2 eb2',
      'c2 ~ c2 c3 ~ bb1 g1 ~ c2 ~ eb2 f2 ~ g1 bb1 c2',
      'g1 ~ g1 bb1 ~ c2 d2 ~ g1 ~ f2 d2 ~ c2 bb1 g1',
      'f1 ~ f1 ab1 ~ c2 f2 ~ eb2 ~ c2 ab1 ~ g1 ab1 c2',
    ];
    const industrialLines = [
      'c2 ~ eb2 c2 ~ f#2 ~ eb2',
      'c2 ~ ~ c2 eb2 ~ f#2 ~',
      'f1 ~ ab1 f1 ~ b1 ~ ab1',
    ];
    const minimalPlucks = [
      'c4 eb4 g4 ~ bb4 g4 ~',
      'c4 ~ g4 eb4 ~ bb4 f4',
      'g3 bb3 d4 ~ f4 c4 ~',
      'c4 d4 eb4 ~ g4 ~ bb4',
    ];
    const minimalBass = [
      'c2 ~ c2 eb2 g1',
      'c2 ~ g1 c2 ~',
      'g1 ~ g1 bb1 c2',
    ];

    const acidLine = pick(acidLines, seed, 8);
    const industrialLine = pick(industrialLines, seed, 8);
    const minimalPluck = pick(minimalPlucks, seed, 8);
    const minimalSub = pick(minimalBass, seed, 10);

    const title = pick(styleMeta.titles, seed, 11);
    const bpm = Math.round(input.bpm || styleMeta.bpm);

    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: input.intensity },
      { at: 18, type: 'structure-snap', strength: Math.min(1, input.intensity + 0.15) },
      { at: 30, type: 'density-drop', strength: 0.65 },
      { at: 38, type: 'nerve-pulse', strength: 0.45 },
    ];

    let bodyCode = '';

    if (style === 'berlin-rumble') {
      bodyCode = `const engine = arrange(
  [4, s("${kick}*4").lpf(540).gain(.88)],
  [6, s("${kick}*4").gain(1)],
  [8, s("${peakKick}*4").gain(1)],
  [4, s("${kick} ~ ${kick} ~").lpf(280).gain(.55).room(.42)],
  [4, s("${peakKick}*4").gain(1)]
)

// Rumble: pumping low-end warehouse sub behind the 4/4 kick
const rumble = arrange(
  [4, s("${rumble}*4").gain(.38).lpf(120)],
  [6, stack(s("${rumble}*4").gain(.58).lpf(135), note("~ c1 c1 c1").fast(4).s("sine").gain(".22 .34 .24").lpf(115))],
  [8, stack(s("rumble_tail*4").gain(.68).lpf(150), note("~ c1 c1 c1").fast(4).s("sine").gain(".26 .38 .28").lpf(125))],
  [4, s("sub_drone").slow(2).gain(.4).lpf(140).room(.5)],
  [4, stack(s("${rumble}*4").gain(.6).lpf(140), note("~ c1 c1 c1").fast(4).s("sine").gain(".24 .34 .26").lpf(120))]
)

// Pressure: metallic rides and industrial hats
const pressure = arrange(
  [4, s("~ ${closedHat} ~ ${closedHat}").gain(.28).hpf(5600)],
  [6, stack(s("~ ride_pressure ~ ride_pressure").gain(.42).hpf(4400), s("${closedHat}*8").gain(".16 .3 .2 .34").hpf(6400))],
  [8, stack(s("~ ride_pressure ~ ride_pressure").gain(.54).hpf(4200), s("${closedHat}*16").gain(".16 .32 .22 .4").hpf(6500), s("~ ${openHat} ~ ${openHat}").gain(.34).hpf(5800))],
  [4, s("noise_shot*4").gain(".12 .22 .18 .28").hpf(2400).room(.55)],
  [4, stack(s("~ ride_pressure ~ ride_pressure").gain(.48).hpf(4200), s("${closedHat}*16").gain(".14 .28 .2 .34").hpf(6500))]
)

// Fracture: industrial claps and metallic accents
const fracture = arrange(
  [4, s("~ ~ ~ ${perc}").slow(2).gain(.3).room(.42)],
  [6, s("~ ${clap} ~ ${clap}").gain(.52).room(.28)],
  [8, stack(s("~ ${clap} ~ ${clap}").gain(.58).room(.28), s("~ ~ ${perc} ~ ~ ~ [rim_short ${perc}] ~").gain(.34).delay(.22).delaytime(.1875).room(.38))],
  [4, s("${fx}").slow(4).gain(.38).room(.52)],
  [4, stack(s("~ ${clap} ~ ${clap}").gain(.56).room(.28), s("~ ~ ~ ${perc}").gain(.3).room(.34))]
)

// Motif: dark distorted synth pulse
const motif = arrange(
  [4, silence],
  [6, note("${industrialLine}").s("sawtooth").lpf(sine.range(320, 980).slow(8)).lpq(8).decay(.12).sustain(.03).distort(.45).gain(.28).room(.35)],
  [8, note("${industrialLine}").s("sawtooth").lpf(sine.range(480, 1950).slow(4)).lpq(9).decay(.14).sustain(.04).distort(.55).gain(.36).delay(.22).delaytime(.375).delayfeedback(.38).room(.4)],
  [4, note("${industrialLine}").add(12).s("sawtooth").lpf(sine.range(700, 2600).slow(2)).lpq(10).decay(.2).sustain(.05).distort(.5).gain(.34).delay(.4).delaytime(.375).delayfeedback(.55).room(.6)],
  [4, note("${industrialLine}").s("sawtooth").lpf(sine.range(450, 1500).slow(4)).lpq(8).decay(.13).sustain(.04).distort(.5).gain(.34).room(.35)]
)

// Stabs: dark warehouse stabs & alarm signals
const stabs = arrange(
  [4, s("${stab} ~ ~ ~").slow(2).gain(.26).room(.5)],
  [6, s("~ ~ ~ ${stab}").slow(2).gain(.32).delay(.3).delaytime(.375).delayfeedback(.45).room(.48)],
  [8, s("${stab} ~ ~ ~ ~ ~ alarm_bell ~").slow(2).gain(.36).delay(.35).delaytime(.375).delayfeedback(.5).room(.52)],
  [4, s("alarm_bell ~ ${stab} ~").slow(2).gain(.38).delay(.45).delaytime(.375).delayfeedback(.6).room(.65)],
  [4, s("fx_impact ~ ~ ~").slow(4).gain(.44).room(.5)]
)

stack(engine, rumble, pressure, fracture, motif, stabs)`;
    } else if (style === 'hypnotic-minimal') {
      bodyCode = `const engine = arrange(
  [4, s("${kick}*4").lpf(500).gain(.84)],
  [6, s("${kick}*4").gain(.95)],
  [8, s("${kick}*4").gain(.98)],
  [4, s("${kick} ~ ~ ~").lpf(300).gain(.48)],
  [4, s("${kick}*4").gain(.94)]
)

// Rumble: rolling 5-step polyrhythmic sub-bass
const rumble = arrange(
  [4, note("${minimalSub}").fast(2).s("triangle").lpf(220).decay(.18).sustain(.05).gain(.34)],
  [6, note("${minimalSub}").fast(2).s("triangle").lpf(260).decay(.18).sustain(.05).gain(.46)],
  [8, note("${minimalSub}").fast(2).s("triangle").lpf(310).decay(.19).sustain(.06).gain(.52)],
  [4, s("sub_drone").slow(2).gain(.26).lpf(140)],
  [4, note("${minimalSub}").fast(2).s("triangle").lpf(250).decay(.18).sustain(.05).gain(.46)]
)

// Pressure: panning shaker and minimal hat groove
const pressure = arrange(
  [4, s("fp_shaker_04*8").gain(".12 .24 .16 .28").hpf(4200).pan(sine.range(.35, .65).slow(4))],
  [6, stack(s("fp_shaker_04*16").gain(".12 .22 .14 .3 .16 .24 .12 .26").hpf(4200).pan(sine.range(.25, .75).slow(4)), s("~ ${closedHat} ~ ${closedHat}").gain(.36).hpf(6200))],
  [8, stack(s("fp_shaker_04*16").gain(".14 .26 .16 .34 .18 .28 .14 .3").hpf(4200).pan(sine.range(.2, .8).slow(3)), s("~ ${openHat} ~ ${closedHat}").gain(.42).hpf(5800))],
  [4, s("fp_shaker_04*8").gain(".1 .2 .14 .22").hpf(5000).room(.4)],
  [4, stack(s("fp_shaker_04*16").gain(".12 .24 .14 .3").hpf(4200).pan(sine.range(.3, .7).slow(4)), s("~ ${closedHat} ~ ${closedHat}").gain(.38).hpf(6200))]
)

// Fracture: micro-percussion syncopation
const fracture = arrange(
  [4, s("~ machine_tick ~ ~ ~ machine_tick ~").gain(.24).pan(sine.range(.25, .75).slow(3))],
  [6, stack(s("~ ${perc} ~ ~ ~ ${perc} ~ fp_claves_01").gain(.32).delay(.2).delaytime(.1875).pan(sine.range(.25, .75).slow(5)), s("~ ~ ~ ~ ${clap} ~ ~ ~").gain(.38).room(.22))],
  [8, stack(s("~ ${perc} ~ machine_tick ~ ${perc} ~ fp_claves_01").gain(.38).delay(.25).delaytime(.1875).pan(sine.range(.2, .8).slow(3)), s("~ ${clap} ~ ${clap}").gain(.42).room(.22))],
  [4, s("~ ${perc} ~ ~ fp_claves_01 ~ ~").gain(.3).delay(.42).delaytime(.375).delayfeedback(.55).room(.5)],
  [4, s("~ ${perc} ~ ~ ~ ${perc} ~ fp_claves_01").gain(.32).room(.24)]
)

// Motif: 7-step hypnotic polymetric modular pluck
const pluck = note("${minimalPluck}").fast(2).s("square").attack(.004).decay(.085).sustain(0).release(.04).lpq(7).delay(.38).delaytime(.375).delayfeedback(.52).room(.32)
const motif = arrange(
  [4, pluck.lpf(sine.range(420, 950).slow(6)).gain(.22)],
  [6, pluck.lpf(sine.range(520, 1650).slow(8)).gain(.32)],
  [8, pluck.lpf(sine.range(680, 2600).slow(6)).gain(.38)],
  [4, pluck.lpf(sine.range(950, 2900).slow(3)).gain(.36).room(.55)],
  [4, pluck.lpf(sine.range(520, 1400).slow(4)).gain(.32)]
)

// Stabs: sparse dub-techno chord echoes
const stabs = arrange(
  [4, silence],
  [6, s("~ ~ ~ ~ ~ ${stab} ~ ~").slow(2).gain(.24).delay(.45).delaytime(.375).delayfeedback(.55).room(.5)],
  [8, s("~ ~ ${stab} ~ ~ ~ ~ stab_minor").slow(2).gain(.3).delay(.48).delaytime(.375).delayfeedback(.58).room(.55)],
  [4, s("${stab} ~ ~ ~").slow(2).gain(.34).delay(.55).delaytime(.375).delayfeedback(.65).room(.65)],
  [4, s("~ ~ ~ ~ ~ ${stab} ~ ~").slow(2).gain(.26).delay(.45).delaytime(.375).delayfeedback(.52).room(.5)]
)

stack(engine, rumble, pressure, fracture, motif, stabs)`;
    } else {
      bodyCode = `const engine = arrange(
  [4, s("${kick}*4").lpf(420).gain(.82)],
  [6, s("${kick}*4").gain(.96)],
  [8, s("${peakKick}*4").gain(1)],
  [4, s("${kick} ~ ~ ~").lpf(320).gain(.55)],
  [4, s("${peakKick}*4").gain(.95)]
)

// Rumble: tight sub-bass pressure underneath the 909 kick
const rumble = arrange(
  [4, silence],
  [6, s("${rumble}*4").gain(.32).lpf(130)],
  [8, s("${rumble}*4").gain(.42).lpf(145)],
  [4, s("sub_drone").slow(2).gain(.28).lpf(120)],
  [4, s("${rumble}*4").gain(.36).lpf(135)]
)

// Pressure: off-beat open hats and 16th-note groove
const pressure = arrange(
  [4, s("${closedHat}*8").gain(".12 .24 .14 .28").hpf(5500)],
  [6, stack(s("~ ${openHat} ~ ${openHat}").gain(.42).hpf(5200), s("${closedHat}*16").gain(".12 .22 .16 .32").hpf(6200))],
  [8, stack(s("~ ${openHat} ~ ${openHat}").gain(.5).hpf(5200), s("${closedHat}*16").gain(".14 .28 .18 .38").hpf(6200), s("~ ride_pressure ~ ride_pressure").gain(.24).hpf(4800))],
  [4, s("${closedHat}*16").gain(".1 .18 .12 .24").hpf(7000).room(.3)],
  [4, stack(s("~ ${openHat} ~ ${openHat}").gain(.46).hpf(5200), s("${closedHat}*16").gain(".12 .24 .16 .32").hpf(6200))]
)

// Fracture: crisp 909 claps and syncopated percussion
const fracture = arrange(
  [4, s("~ ~ ~ ${perc}").gain(.26).room(.2)],
  [6, s("~ ${clap} ~ ${clap}").gain(.52).room(.16)],
  [8, stack(s("~ ${clap} ~ ${clap}").gain(.58).room(.18), s("~ ~ ${perc} ~ ~ ${perc} ~ sync_accent").gain(.28).pan(sine.range(.3, .7).slow(4)))],
  [4, s("~ ~ ${clap} ~").gain(.42).delay(.35).delaytime(.375).delayfeedback(.45).room(.45)],
  [4, s("~ ${clap} ~ ${clap}").gain(.54).room(.16)]
)

// Motif: resonant 303-style acid bassline with sweeping LPF
const acid = note("${acidLine}").s("sawtooth").attack(.005).decay(.15).sustain(.04).release(.05).lpq(11).distort(.32)
const motif = arrange(
  [4, acid.lpf(sine.range(260, 620).slow(4)).gain(.32)],
  [6, acid.lpf(sine.range(380, 1450).slow(6)).gain(.44)],
  [8, acid.lpf(sine.range(520, 2800).slow(4)).gain(.52).delay(.18).delaytime(.375).delayfeedback(.32)],
  [4, acid.lpf(sine.range(900, 3200).slow(2)).gain(.46).delay(.32).delaytime(.375).delayfeedback(.5).room(.35)],
  [4, acid.lpf(sine.range(420, 1900).slow(4)).gain(.48)]
)

// Stabs: Detroit minor chord stabs in dub delay
const stabs = arrange(
  [4, s("~ ~ ~ ${stab}").slow(2).gain(.22).delay(.35).delaytime(.375).delayfeedback(.45).room(.45)],
  [6, s("~ ~ ${stab} ~ ~ ~ ~ ~").gain(.3).delay(.32).delaytime(.375).delayfeedback(.42).room(.38)],
  [8, s("~ ~ ${stab} ~ ~ ~ stab_filtered ~").gain(.36).delay(.35).delaytime(.375).delayfeedback(.48).room(.42)],
  [4, s("${stab} ~ ~ ~").slow(2).gain(.38).delay(.48).delaytime(.375).delayfeedback(.6).room(.6)],
  [4, s("~ ~ ${stab} ~ ~ ~ ~ ~").gain(.32).delay(.3).delaytime(.375).delayfeedback(.4).room(.38)]
)

stack(engine, rumble, pressure, fracture, motif, stabs)`;
    }

    const strudelCode = `// ${title} - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight (${styleMeta.label})
// kit: built-in techno kit (${TECHNO_KIT_SAMPLE_MAP_PATH})
// visual: ${input.visualMode}
// sections: intro 0-8s (4 bars) | groove 8-18s (6 bars) | peak 18-30s (8 bars) | break 30-38s (4 bars) | outro 38-45s (4 bars)
// Engine, Rumble, Pressure, Fracture, Motif, Stabs, FX (${fx})
// hard return at 38s; the app timeline stops Strudel at 45s.
setcps(${bpm}/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')

${bodyCode}`;

    return {
      id: `rule-${style}-${seed}`,
      title,
      durationSeconds: 45,
      bpm,
      strudelCode,
      sections: cloneArrangementSections(),
      visualHints,
    };
  }
}

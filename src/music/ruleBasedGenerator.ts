import { cloneArrangementSections } from './sections';
import { TECHNO_KIT_SAMPLE_MAP_PATH, pickKitSample } from './technoKit';
import type { GeneratedPiece, GenerationInput, MusicGenerator, VisualHint } from '../types/music';

function hashSeed(seed: string): number {
  return [...seed].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 2166136261);
}

function pick<T>(items: T[], seed: number, offset: number): T {
  return items[(seed + offset) % items.length];
}

export class RuleBasedDetroitGenerator implements MusicGenerator {
  async generate(input: GenerationInput): Promise<GeneratedPiece> {
    const seed = hashSeed(input.seed);
    const kick = pickKitSample('kicks', seed, 1);
    const rumble = pickKitSample('rumbles', seed, 2);
    const hat = pickKitSample('hats', seed, 3);
    const fractureHit = pickKitSample('snaresClaps', seed, 5);
    const fractureAccent = pickKitSample('snaresClaps', seed, 6);
    const stab = pickKitSample('stabs', seed, 7);
    const fx = pickKitSample('fx', seed, 9);
    const percussion = pickKitSample('percussion', seed, 10);
    const engine = pick([`${kick}*4`, `${kick}*4 [${kick} ~ ${kick} ${kick}]`, `${kick}*4 ${kick}*4`], seed, 1);
    const pressure = pick([`${hat}*8`, `[${hat} ${hat}]*8`, `[${hat} ${hat} ~ ${hat}]*2`], seed, 3);
    const fracture = pick(
      [
        `~ ${fractureHit} ${fractureAccent} ~ ${fractureHit} ~ ${fractureAccent} ${fractureHit}`,
        `~ ${fractureAccent} ~ ${fractureHit} ${fractureHit} ~ ${fractureAccent} ~`,
        `~ ${fractureHit} ~ ${fractureAccent} ~ ${fractureHit} ${fractureAccent} ~`,
      ],
      seed,
      5,
    );
    const stabs = pick([`${stab} ~ ${stab} ~`, `~ ${stab} ~ ${stab}`, `${stab} ~ ~ ${stab}`], seed, 7);
    const title = pick(['Bell Pressure Protocol', 'Electro Slam Vector', 'Axis Fracture', 'Robot Riot Loop'], seed, 11);
    const bpm = Math.max(140, Math.round(input.bpm));
    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: input.intensity },
      { at: 18, type: 'structure-snap', strength: Math.min(1, input.intensity + 0.15) },
      { at: 30, type: 'density-drop', strength: 0.65 },
      { at: 38, type: 'nerve-pulse', strength: 0.45 },
    ];

const strudelCode = `// ${title} - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
// kit: built-in techno kit (${TECHNO_KIT_SAMPLE_MAP_PATH})
// visual: ${input.visualMode}
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// selected voices: Engine=${kick}, Rumble=${rumble}, Pressure=${hat}, Fracture=${fractureHit}/${fractureAccent}, Stabs=${stab}, FX=${fx}/${percussion}
// hard return at 38s; built-in samples keep the groove portable; the app timeline stops Strudel at 45s.
setcps(${bpm}/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine: four-on-floor drive with selected kick voice
  s("<~ ${engine} ${engine} ~ ${engine}>").gain("<.24 .96 1 0 .82>"),
  // Rumble: sub tail answers the engine under the groove and peak
  s("<~ ~ ${rumble} ~ ${rumble} [~ ${rumble}] ~>").gain("<0 .38 .58 .2 .3>").lpf(180).room("<.08 .16 .32 .5 .24>"),
  // Pressure: metallic hat/ride density opens the upper band
  s("<~ ${hat}*8 ${pressure} ~ ${hat}*4>").gain("<.08 .34 .58 .12 .36>").room("<.05 .08 .12 .28 .1>"),
  // Fracture: clap/rim/snare syncopation cuts across the grid
  s("<~ <${fracture}> <${fracture} ${fractureAccent}*2> <${fracture}> <${fractureHit} ~ ${fractureAccent} ~>>").gain("<0 .42 .56 .35 .28>"),
  // Stabs: alarm/stab signal marks the peak and the late return
  s("<~ ~ <${stabs}> <~ ${stabs}> <${stab} ~ ~ ~>>").delay("<0 .08 .16 .24 .12>").room("<.1 .18 .3 .55 .38>").gain("<0 0 .24 .18 .12>"),
  // FX: industrial room hits and machine ticks frame section changes
  s("<${fx} ~ ~ ${percussion}>").slow(4).gain("<.05 .12 .2 .28 .16>").room(.62)
)`;

    return {
      id: `rule-${seed}`,
      title,
      durationSeconds: 45,
      bpm,
      strudelCode,
      sections: cloneArrangementSections(),
      visualHints,
    };
  }
}

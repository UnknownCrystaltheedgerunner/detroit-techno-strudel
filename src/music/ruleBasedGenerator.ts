import { cloneArrangementSections } from './sections';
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
    const kick = pick(['bd*4', 'bd ~ bd bd', 'bd*3 [~ bd]'], seed, 1);
    const hats = pick(['[~ hh]*8', 'hh*8', '[hh hh oh hh]*2'], seed, 3);
    const bass = pick(['c2 ~ c2 eb2', 'c2 eb2 c2 g1', 'c2 c2 ~ bb1'], seed, 5);
    const stab = pick(['~ g4 ~ f4', '~ eb4 ~ g4', '~ c5 ~ bb4'], seed, 7);
    const title = pick(['Machine Bloom', 'Vector Heat', 'Civic Pulse', 'Night Assembly'], seed, 11);
    const bpm = Math.round(input.bpm);
    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: input.intensity },
      { at: 18, type: 'structure-snap', strength: Math.min(1, input.intensity + 0.15) },
      { at: 30, type: 'density-drop', strength: 0.65 },
      { at: 38, type: 'nerve-pulse', strength: 0.45 },
    ];

const strudelCode = `// ${title} - arrangement: 45s
// visual: ${input.visualMode}
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// The app timeline stops Strudel at 45s; these five pattern lanes create the miniature arc.
setcps(${bpm}/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // intro -> groove -> peak -> break -> outro
  s("<~ ${kick} ${kick} ~ ${kick}>").bank("RolandTR909").gain("<.18 .92 .96 0 .42>"),
  s("<~ ${hats} [${hats} oh] ~ hh>").gain("<.08 .28 .38 .12 .08>").room(.18),
  s("<~ <~ sn ~ sn> <sn*2 ~ sn [~ sn]> ~ ~>").gain("<0 .36 .5 0 0>"),
  note("<~ <${bass}> <${bass} ${bass}> <~ ${bass}> ~>").s("sawtooth").lpf(perlin.range(420, 2600).slow(6)).gain("<0 .34 .46 .22 0>"),
  note("<~ ~ <${stab}> <~ ${stab}> ~>").s("square").delay(.2).room(.45).gain("<0 0 .22 .12 0>")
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

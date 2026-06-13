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
    const bass = pick(['<c2 ~ c2 eb2>*2', '<c2 eb2 c2 g1>*4', '<c2 c2 ~ bb1>*4'], seed, 5);
    const stab = pick(['<~ g4 ~ f4>*2', '<~ eb4 ~ g4>', '<~ c5 ~ bb4>*2'], seed, 7);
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
setcps(${bpm}/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("${kick}").bank("RolandTR909").gain(.92),
  s("${hats}").gain(.28).room(.18),
  s("<~ sn ~ sn>*2").gain(.42),
  note("${bass}").s("sawtooth").lpf(perlin.range(420, 2400).slow(6)).gain(.4),
  note("${stab}").s("square").delay(.2).room(.45).gain(.2)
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

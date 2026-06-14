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
    const engine = pick(['bd*4', 'bd*4 [bd ~ bd bd]', 'bd*4 bd*4'], seed, 1);
    const pressure = pick(['ride*8', '[hh ride]*8', '[hh hh ride oh]*2'], seed, 3);
    const fracture = pick(['~ rim sn ~ rim ~ sn rim', '~ cp ~ rim sn ~ rim ~', '~ sn ~ rim ~ cp rim ~'], seed, 5);
    const robotBass = pick(['c2 ~ eb2 c2 ~ g1 ~ bb1', 'c2 ~ c3 bb1 ~ eb2 c2 ~', 'c2 eb2 ~ c2 g1 ~ bb1 ~'], seed, 7);
    const orbitSignal = pick(['c5 ~ c5 eb5', 'g5 ~ f5 ~ eb5 ~', 'c6 ~ bb5 g5'], seed, 9);
    const title = pick(['Bell Pressure Protocol', 'Electro Slam Vector', 'Axis Fracture', 'Robot Riot Loop'], seed, 11);
    const bpm = Math.max(140, Math.round(input.bpm));
    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: input.intensity },
      { at: 18, type: 'structure-snap', strength: Math.min(1, input.intensity + 0.15) },
      { at: 30, type: 'density-drop', strength: 0.65 },
      { at: 38, type: 'nerve-pulse', strength: 0.45 },
    ];

const strudelCode = `// ${title} - arrangement: 45s
// style: high-pressure electro-techno
// visual: ${input.visualMode}
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; octave-jump RobotBass; the app timeline stops Strudel at 45s.
setcps(${bpm}/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // Engine: dry Jeff Mills pressure, hard return after fracture break
  s("<~ ${engine} ${engine} ~ ${engine}>").bank("RolandTR909").gain("<.24 .96 1 0 .82>"),
  // Pressure: hat/ride density opens the peak
  s("<~ hh*8 ${pressure} ~ ride*4>").gain("<.08 .34 .58 .12 .36>").room("<.05 .08 .12 .28 .1>"),
  // Fracture: electro snare/rim syncopation, never fully on the grid
  s("<~ <${fracture}> <${fracture} rim*2> <${fracture}> <sn ~ rim ~>>").gain("<0 .42 .56 .35 .28>"),
  // RobotBass: broken funk with octave-jump tension against the kick
  note("<~ <${robotBass}> <${robotBass} c3> <~ eb2 c2 ~ g1> <c2 ~ ~ bb1>>").s("sawtooth").lpf(perlin.range(260, 3200).slow(4)).resonance(.74).gain("<0 .42 .58 .34 .28>"),
  // OrbitSignal: hard bleep motif, short and metallic
  note("<~ ~ <${orbitSignal}> <~ ${orbitSignal}> <c6 ~ ~ ~>>").s("triangle").delay("<0 .08 .16 .24 .12>").room("<.1 .18 .3 .55 .38>").gain("<0 0 .24 .18 .12>")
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

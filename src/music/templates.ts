import type { TemplateDefinition } from '../types/music';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'bell-pressure-protocol',
    name: 'Bell Pressure Protocol',
    description: 'Fast 909 engine, bell-like alarm motif, and hard Mills-style pressure.',
    defaultBpm: 144,
    code: `// Bell Pressure Protocol - arrangement: 45s
// style: high-pressure electro-techno
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; octave-jump RobotBass; the app timeline stops Strudel at 45s.
setcps(144/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // Engine
  s("<~ bd*4 bd*4 ~ bd*4>").bank("RolandTR909").gain("<.2 .98 1 0 .82>"),
  // Pressure
  s("<~ hh*8 [hh ride]*8 ~ ride*4>").gain("<.08 .34 .58 .12 .38>").room("<.04 .08 .12 .3 .12>"),
  // Fracture
  s("<~ <~ rim sn ~ rim ~ sn rim> <~ rim sn rim rim ~ sn rim> <~ rim sn ~ rim> <sn ~ rim ~>>").gain("<0 .44 .58 .32 .28>"),
  // RobotBass
  note("<~ <c2 ~ eb2 c2 ~ g1 ~ bb1> <c2 ~ eb2 c3 ~ g1 c2 bb1> <~ eb2 c2 ~ g1> <c2 ~ ~ bb1>>").s("sawtooth").lpf(perlin.range(260, 3300).slow(4)).resonance(.78).gain("<0 .42 .58 .32 .24>"),
  // OrbitSignal
  note("<~ ~ <c5 ~ c5 eb5> <~ c6 ~ bb5> <c6 ~ ~ ~>>").s("triangle").delay("<0 .08 .14 .24 .12>").room("<.08 .16 .3 .55 .36>").gain("<0 0 .24 .18 .12>")
)`,
  },
  {
    id: 'electro-slam-vector',
    name: 'Electro Slam Vector',
    description: 'Broken electro snare grid slammed into a high-pressure 4/4 engine.',
    defaultBpm: 142,
    code: `// Electro Slam Vector - arrangement: 45s
// style: high-pressure electro-techno
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; octave-jump RobotBass; the app timeline stops Strudel at 45s.
setcps(142/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // Engine
  s("<~ bd*4 [bd*4 bd ~ bd bd] ~ bd*4>").bank("RolandTR909").gain("<.18 .94 1 0 .86>"),
  // Pressure
  s("<~ [hh ~ hh hh]*2 [hh ride hh ride]*4 ~ [ride ~ hh ride]>").gain("<.08 .3 .56 .1 .36>").room("<.06 .08 .16 .35 .12>"),
  // Fracture
  s("<~ <~ cp ~ rim sn ~ rim ~> <~ cp rim rim sn ~ rim cp> <~ sn ~ rim cp ~> <sn ~ rim ~>>").gain("<0 .48 .62 .34 .3>"),
  // RobotBass
  note("<~ <c2 ~ c3 bb1 ~ eb2 c2 ~> <c2 c3 ~ bb1 eb2 ~ c2 g1> <~ c2 ~ bb1 ~ g1> <c2 ~ ~ eb2>>").s("square").lpf(perlin.range(240, 2800).slow(3)).resonance(.7).gain("<0 .44 .6 .34 .28>"),
  // OrbitSignal
  note("<~ ~ <g5 ~ f5 ~ eb5 ~> <g5 ~ c6 ~ bb5 ~> <g5 ~ ~ ~>>").s("triangle").delay("<0 .06 .12 .2 .1>").room("<.08 .15 .24 .5 .34>").gain("<0 0 .2 .16 .1>")
)`,
  },
  {
    id: 'axis-fracture',
    name: 'Axis Fracture',
    description: 'Surgical drive, orbital bleep pressure, and clipped electro breaks.',
    defaultBpm: 145,
    code: `// Axis Fracture - arrangement: 45s
// style: high-pressure electro-techno
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; octave-jump RobotBass; the app timeline stops Strudel at 45s.
setcps(145/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // Engine
  s("<~ bd*4 bd*4 ~ bd bd bd bd>").bank("RolandTR909").gain("<.16 .96 1 0 .8>"),
  // Pressure
  s("<~ hh*8 ride*8 ~ [ride hh ride hh]*2>").gain("<.06 .32 .6 .1 .34>").room("<.04 .06 .1 .32 .1>"),
  // Fracture
  s("<~ <~ rim sn ~ rim> <rim ~ sn rim ~ cp rim ~> <~ rim ~ cp> <sn ~ rim ~>>").gain("<0 .4 .56 .3 .24>"),
  // RobotBass
  note("<~ <c2 eb2 ~ c2 g1 ~ bb1 ~> <c2 eb2 c3 c2 g1 bb1 ~ c2> <~ c2 ~ g1> <c2 ~ bb1 ~>>").s("sawtooth").lpf(perlin.range(280, 3600).slow(4)).resonance(.82).gain("<0 .4 .56 .28 .24>"),
  // OrbitSignal
  note("<~ ~ <c6 ~ bb5 g5> <c6 ~ c6 bb5> <c6 ~ ~ ~>>").s("triangle").delay("<0 .08 .18 .28 .14>").room("<.1 .18 .34 .6 .38>").gain("<0 0 .26 .2 .1>")
)`,
  },
  {
    id: 'robot-riot-loop',
    name: 'Robot Riot Loop',
    description: 'Aggressive robot funk bass, rimshot fractures, and thermal peak pressure.',
    defaultBpm: 140,
    code: `// Robot Riot Loop - arrangement: 45s
// style: high-pressure electro-techno
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
// hard return at 38s; octave-jump RobotBass; the app timeline stops Strudel at 45s.
setcps(140/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // Engine
  s("<~ bd*4 bd*4 ~ bd*4>").bank("RolandTR909").gain("<.2 .9 .98 0 .8>"),
  // Pressure
  s("<~ [hh hh oh hh]*2 [hh ride oh ride]*2 ~ ride*4>").gain("<.08 .28 .52 .12 .34>").room("<.05 .1 .18 .36 .12>"),
  // Fracture
  s("<~ <~ sn ~ rim cp ~ rim ~> <~ sn rim rim cp ~ rim cp> <~ rim cp ~ sn> <sn ~ rim ~>>").gain("<0 .48 .6 .36 .26>"),
  // RobotBass
  note("<~ <c2 ~ eb2 c2 ~ c3 bb1 ~> <c2 eb2 c3 bb1 c2 ~ g1 bb1> <~ c2 c3 ~ g1> <c2 ~ ~ bb1>>").s("square").lpf(perlin.range(220, 3000).slow(3)).resonance(.76).gain("<0 .46 .62 .36 .26>"),
  // OrbitSignal
  note("<~ ~ <eb5 ~ c5 g5> <eb5 ~ c6 g5> <eb5 ~ ~ ~>>").s("triangle").delay("<0 .05 .12 .22 .1>").room("<.08 .14 .26 .48 .32>").gain("<0 0 .22 .18 .1>")
)`,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

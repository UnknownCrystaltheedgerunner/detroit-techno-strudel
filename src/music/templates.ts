import type { TemplateDefinition } from '../types/music';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'warehouse-vector',
    name: 'Warehouse Vector',
    description: 'Kick-forward warehouse pressure with metallic stabs.',
    defaultBpm: 138,
    code: `// Warehouse Vector - arrangement: 45s
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
setcps(138/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("<~ bd*4 bd*4 ~ bd>").bank("RolandTR909").gain("<.16 .95 .98 0 .36>"),
  s("<~ [~ hh]*8 [hh hh oh hh]*2 ~ hh>").gain("<.08 .35 .42 .12 .08>").room(.15),
  s("<~ <~ sn ~ sn> <sn*2 ~ sn [~ sn]> ~ ~>").gain("<0 .42 .55 0 0>"),
  note("<~ <c2 ~ c2 eb2> <c2 c2 eb2 g1> <~ c2 ~ eb2> ~>").s("sawtooth").lpf(sine.range(500, 1800).slow(8)).gain("<0 .38 .46 .2 0>"),
  note("<~ ~ <~ g4 ~ f4>*2 <~ g4 ~ ~> ~>").s("square").delay(.18).room(.4).gain("<0 0 .22 .12 0>")
)`,
  },
  {
    id: 'subsurface-relay',
    name: 'Subsurface Relay',
    description: 'Deep bass pulse, sparse stabs, hypnotic motion.',
    defaultBpm: 132,
    code: `// Subsurface Relay - arrangement: 45s
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
setcps(132/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("<~ bd*4 bd*4 ~ bd ~>").bank("RolandTR909").gain("<.14 .86 .9 0 .24>"),
  s("<~ hh*8 [hh*8 oh] ~ hh>").gain("<.05 .22 .28 .08 .05>").pan(sine.slow(6)),
  note("<~ <c2 c2 ~ bb1> <c2 c2 bb1 c2>*2 <~ c2 ~ bb1> ~>").s("sine").clip(.7).gain("<0 .42 .5 .2 0>"),
  note("<~ ~ <~ eb4 ~ g4> <~ eb4 ~ ~> ~>").s("sawtooth").lpf(900).delay(.25).gain("<0 0 .18 .1 0>")
)`,
  },
  {
    id: 'acid-memory',
    name: 'Acid Memory',
    description: 'Restrained acid motif with filtered machine funk.',
    defaultBpm: 136,
    code: `// Acid Memory - arrangement: 45s
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
setcps(136/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("<~ bd*4 bd*4 ~ bd>").bank("RolandTR909").gain("<.12 .84 .88 0 .32>"),
  s("<~ [hh hh oh hh]*2 [hh oh hh hh]*2 ~ hh>").gain("<.06 .24 .3 .1 .05>"),
  note("<~ <c2 eb2 c2 g1> <c2 eb2 g1 bb1>*2 <~ c2 eb2 ~> ~>").s("sawtooth").lpf(perlin.range(450, 2600).slow(5)).resonance(.7).gain("<0 .32 .42 .18 0>"),
  note("<~ ~ <~ c5 ~ bb4>*2 <~ c5 ~ ~> ~>").s("triangle").delay(.16).gain("<0 0 .16 .08 0>")
)`,
  },
  {
    id: 'minimal-pressure',
    name: 'Minimal Pressure',
    description: 'Reduced drum density, negative space, tense pulse.',
    defaultBpm: 130,
    code: `// Minimal Pressure - arrangement: 45s
// sections: intro 0-8s | groove 8-18s | peak 18-30s | break 30-38s | outro 38-45s
setcps(130/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("<~ bd ~ bd bd ~ bd>").bank("RolandTR909").gain("<.1 .78 .86 0 .24>"),
  s("<~ <~ hh ~ hh>*2 <~ hh hh ~> ~ ~>").gain("<.04 .18 .24 .05 0>"),
  note("<~ <c2 ~ ~ bb1>*2 <c2 ~ bb1 c2> <~ c2 ~ ~> ~>").s("square").lpf(700).gain("<0 .28 .34 .12 0>"),
  note("<~ ~ <~ ~ f4 ~> <~ ~ f4 ~> ~>").s("sine").room(.7).gain("<0 0 .14 .08 0>")
)`,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

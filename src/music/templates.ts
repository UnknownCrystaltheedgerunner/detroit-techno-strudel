import type { TemplateDefinition } from '../types/music';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'warehouse-vector',
    name: 'Warehouse Vector',
    description: 'Kick-forward warehouse pressure with metallic stabs.',
    defaultBpm: 138,
    code: `// Warehouse Vector - arrangement: 45s
setcps(138/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("bd*4").bank("RolandTR909").gain(.95),
  s("[~ hh]*8").gain(.35).room(.15),
  s("<~ sn ~ sn>*2").gain(.5),
  note("<c2 ~ c2 eb2>*2").s("sawtooth").lpf(sine.range(500, 1800).slow(8)).gain(.42),
  note("<~ g4 ~ f4>*2").s("square").delay(.18).room(.4).gain(.22)
)`,
  },
  {
    id: 'subsurface-relay',
    name: 'Subsurface Relay',
    description: 'Deep bass pulse, sparse stabs, hypnotic motion.',
    defaultBpm: 132,
    code: `// Subsurface Relay - arrangement: 45s
setcps(132/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("bd*4").bank("RolandTR909").gain(.9),
  s("hh*8").gain(.22).pan(sine.slow(6)),
  note("<c2 c2 ~ bb1>*4").s("sine").clip(.7).gain(.5),
  note("<~ eb4 ~ g4>").s("sawtooth").lpf(900).delay(.25).gain(.18)
)`,
  },
  {
    id: 'acid-memory',
    name: 'Acid Memory',
    description: 'Restrained acid motif with filtered machine funk.',
    defaultBpm: 136,
    code: `// Acid Memory - arrangement: 45s
setcps(136/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("bd*4").bank("RolandTR909").gain(.88),
  s("[hh hh oh hh]*2").gain(.25),
  note("<c2 eb2 c2 g1>*4").s("sawtooth").lpf(perlin.range(450, 2600).slow(5)).resonance(.7).gain(.38),
  note("<~ c5 ~ bb4>*2").s("triangle").delay(.16).gain(.16)
)`,
  },
  {
    id: 'minimal-pressure',
    name: 'Minimal Pressure',
    description: 'Reduced drum density, negative space, tense pulse.',
    defaultBpm: 130,
    code: `// Minimal Pressure - arrangement: 45s
setcps(130/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("bd ~ bd bd").bank("RolandTR909").gain(.86),
  s("<~ hh ~ hh>*2").gain(.2),
  note("<c2 ~ ~ bb1>*2").s("square").lpf(700).gain(.32),
  note("<~ ~ f4 ~>").s("sine").room(.7).gain(.14)
)`,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

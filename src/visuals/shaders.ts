export const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const fragmentShaders = {
  'thermal-fluid': `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform float uEnergy;
uniform float uBeat;
uniform float uHint;

float field(vec2 p) {
  float a = sin((p.x + uTime * 0.34) * 9.0 + sin(p.y * 6.0));
  float b = cos((p.y - uTime * 0.28) * 12.0 + cos(p.x * 5.0));
  float c = sin((p.x + p.y) * 18.0 - uTime * 0.72);
  float shock = sin(atan(p.y, p.x) * 7.0 + uTime * 2.4) * 0.12;
  return a * 0.34 + b * 0.3 + c * 0.22 + shock;
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float radius = length(p);
  float heat = field(p) + uEnergy * 1.22 + uBeat * 0.48 + uHint * 0.82 - radius * 0.46;
  float bloom = smoothstep(0.0, 1.15, heat);
  float core = smoothstep(0.62, 1.22, heat);
  float whiteHot = smoothstep(1.02, 1.42, heat + uHint * 0.28);
  vec3 cold = vec3(0.01, 0.018, 0.07);
  vec3 teal = vec3(0.0, 0.82, 0.72);
  vec3 ember = vec3(1.0, 0.12, 0.025);
  vec3 white = vec3(1.0, 0.92, 0.68);
  vec3 color = mix(cold, teal, bloom);
  color = mix(color, ember, core);
  color = mix(color, white, whiteHot);
  color += vec3(0.1, 0.22, 0.2) * (1.0 - radius) * (uBeat + uHint);
  gl_FragColor = vec4(color, 1.0);
}
`,
  'assembly-ghost': `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform float uEnergy;
uniform float uBeat;
uniform float uHint;

void main() {
  vec2 p = vUv;
  float scale = 9.0 + uEnergy * 11.0;
  vec2 cell = abs(fract(p * scale + vec2(uTime * 0.08 + uHint * 0.18, -uTime * 0.05)) - 0.5);
  float line = 1.0 - smoothstep(0.014, 0.055, min(cell.x, cell.y));
  float scan = smoothstep(0.94, 1.0, sin((p.y + uTime * 0.16) * 88.0));
  float ghost = smoothstep(0.24, 0.0, abs(p.x - 0.5 + sin(p.y * 13.0 + uTime) * 0.05));
  vec3 base = vec3(0.012, 0.014, 0.017);
  vec3 blueprint = vec3(0.62, 0.82, 0.74) * line * (0.22 + uEnergy * 0.35);
  vec3 flare = vec3(0.95, 0.98, 0.78) * (scan * 0.18 + ghost * (uBeat + uHint) * 0.45);
  gl_FragColor = vec4(base + blueprint + flare, 1.0);
}
`,
  'signal-organism': `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform float uEnergy;
uniform float uBeat;
uniform float uHint;

void main() {
  vec2 p = vUv - 0.5;
  float radius = length(p);
  float radial = sin(radius * 48.0 - uTime * 3.2);
  float fiber = sin(p.x * 26.0 + cos(p.y * 21.0 + uTime * 0.8));
  float nerve = smoothstep(0.08, 1.0, radial * fiber + uEnergy + uBeat * 0.56 + uHint * 0.5);
  float vein = smoothstep(0.035, 0.0, abs(sin((p.x + p.y) * 18.0 + uTime)));
  vec3 base = vec3(0.022, 0.008, 0.02);
  vec3 green = vec3(0.06, 0.92, 0.54);
  vec3 magenta = vec3(0.62, 0.03, 0.38);
  vec3 color = mix(base, green, nerve);
  color += magenta * pow(nerve + uHint * 0.2, 4.0);
  color += vec3(0.03, 0.32, 0.24) * vein * (0.25 + uEnergy) * (1.0 - radius);
  gl_FragColor = vec4(color, 1.0);
}
`,
} as const;

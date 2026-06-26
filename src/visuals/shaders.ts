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
  return a * 0.34 + b * 0.3 + c * 0.22;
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
} as const;

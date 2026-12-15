export const lavaVertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const lavaFragmentShader = `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform float uSpeed;
uniform float uViscosity;
uniform float uGlow;
uniform vec3 uPrimaryColor;
uniform vec3 uSecondaryColor;
uniform vec2 uLampSize;
uniform vec2 uLampCenter;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float blob(vec2 p, vec2 center, float radius) {
  vec2 q = (p - center) / vec2(radius * 0.82, radius * 1.72);
  return exp(-dot(q, q) * 1.18);
}

float cylinderMask(vec2 p) {
  float side = smoothstep(1.0, 0.975, abs(p.x));
  float capTop = smoothstep(1.0, 0.975, p.y);
  float capBottom = smoothstep(-1.0, -0.975, -p.y);
  return side * capTop * capBottom;
}

void main() {
  vec2 p = (vUv - uLampCenter) / (uLampSize * 0.5);

  float time = uTime * uSpeed;
  float mask = cylinderMask(p);
  float glassEdge = smoothstep(0.86, 1.0, abs(p.x)) * smoothstep(1.03, 0.84, abs(p.y));
  float field = 0.0;

  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float lane = sin(fi * 2.43) * 0.42;
    float rise = mod(time * (0.075 + fi * 0.006) + fi * 0.21, 2.12) - 1.06;
    vec2 center = vec2(lane + sin(time * 0.22 + fi * 1.7) * 0.12, rise);
    float radius = mix(0.28, 0.43, noise(vec2(fi, 2.0))) * mix(1.18, 0.8, uViscosity);
    field += blob(p, center, radius);
  }

  float thermal = noise(p * 4.6 + vec2(time * 0.16, -time * 0.11));
  thermal += noise(p * 9.0 + vec2(-time * 0.09, time * 0.14)) * 0.48;
  float heat = field + thermal * 0.18;
  float wax = smoothstep(0.3 + uViscosity * 0.08, 0.66 - uViscosity * 0.08, heat);
  float core = smoothstep(0.52, 0.92, heat);
  float whiteHot = smoothstep(0.78, 1.14, heat) * uGlow;

  vec3 coldGlass = vec3(0.004, 0.008, 0.018);
  vec3 color = mix(coldGlass, uSecondaryColor * 0.5, mask * 0.34);
  color = mix(color, uPrimaryColor, wax * mask);
  color = mix(color, vec3(1.0, 0.88, 0.58), whiteHot * mask);
  color += uSecondaryColor * (1.0 - wax) * mask * 0.22;
  color += vec3(0.72, 0.95, 1.0) * glassEdge * 0.13;
  color += uPrimaryColor * smoothstep(0.98, -0.3, p.y) * mask * 0.09 * uGlow;
  color *= 0.82 + mask * 0.58;

  float roomVignette = smoothstep(1.35, 0.24, length(vUv - 0.5));
  vec3 room = vec3(0.002, 0.002, 0.004) + uSecondaryColor * roomVignette * 0.045;
  float vessel = clamp(mask + glassEdge * 0.35, 0.0, 1.0);
  gl_FragColor = vec4(mix(room, color, vessel), 1.0);
}
`;

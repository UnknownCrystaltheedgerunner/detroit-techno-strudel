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
uniform vec4 uGlassRect0;
uniform vec4 uGlassRect1;

float field(vec2 p, float detail) {
  float a = sin((p.x + uTime * 0.34) * 9.0 + sin(p.y * 6.0));
  float b = cos((p.y - uTime * 0.28) * 12.0 + cos(p.x * 5.0));
  float c = sin((p.x + p.y) * 18.0 - uTime * 0.72) * detail;
  return a * 0.34 + b * 0.3 + c * 0.22;
}

vec3 sampleFluid(vec2 uv, float detail) {
  vec2 p = uv * 2.0 - 1.0;
  float radius = length(p);
  float heat = field(p, detail) + uEnergy * 1.22 + uBeat * 0.48 + uHint * 0.82 - radius * 0.46;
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
  return color;
}

bool inGlassRect(vec2 uv, vec4 rect, out vec2 center, out float edgeDist, out float topRim) {
  if (rect.z <= rect.x || rect.w <= rect.y) {
    return false;
  }
  if (uv.x < rect.x || uv.x > rect.z || uv.y < rect.y || uv.y > rect.w) {
    return false;
  }
  center = 0.5 * (rect.xy + rect.zw);
  float dx = min(uv.x - rect.x, rect.z - uv.x);
  float dy = min(uv.y - rect.y, rect.w - uv.y);
  edgeDist = min(dx, dy);
  topRim = smoothstep(0.008, 0.0, rect.w - uv.y);
  return true;
}

vec3 renderLiquidGlass(vec2 uv, vec2 center, float edgeDist, float topRim) {
  // Subtle Liquid Glass edge refraction
  float rimFactor = smoothstep(0.028, 0.0, edgeDist);
  vec2 refracted = uv + (center - uv) * rimFactor * 0.06;

  // Analytical 5-tap frosted diffusion with damped high-frequency ripple
  vec2 off = vec2(0.022, 0.028);
  vec3 blurred = (
    sampleFluid(refracted, 0.45) * 0.28 +
    sampleFluid(refracted + vec2(off.x, off.y), 0.35) * 0.18 +
    sampleFluid(refracted + vec2(-off.x, off.y), 0.35) * 0.18 +
    sampleFluid(refracted + vec2(off.x, -off.y), 0.35) * 0.18 +
    sampleFluid(refracted + vec2(-off.x, -off.y), 0.35) * 0.18
  );

  // Vibrancy boost + subtle specular top sheen (macOS Liquid Glass style)
  float luma = dot(blurred, vec3(0.299, 0.587, 0.114));
  vec3 vibrant = mix(vec3(luma), blurred, 1.32);
  vibrant += vec3(0.14, 0.17, 0.2) * topRim * 0.55;
  vibrant += vec3(0.06, 0.09, 0.12) * rimFactor * 0.45;
  return vibrant;
}

void main() {
  vec2 center;
  float edgeDist;
  float topRim;

  if (inGlassRect(vUv, uGlassRect0, center, edgeDist, topRim) ||
      inGlassRect(vUv, uGlassRect1, center, edgeDist, topRim)) {
    gl_FragColor = vec4(renderLiquidGlass(vUv, center, edgeDist, topRim), 1.0);
    return;
  }

  gl_FragColor = vec4(sampleFluid(vUv, 1.0), 1.0);
}
`,
} as const;

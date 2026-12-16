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
uniform float uKick;
uniform float uHint;
uniform float uSub;
uniform float uMid;
uniform float uHigh;
uniform vec2 uTouchPos;
uniform float uTouchActive;
uniform vec4 uGlassRect0;
uniform vec4 uGlassRect1;
uniform vec4 uGlassRect2;

float field(vec2 p, float detail) {
  float a = sin((p.x + uTime * 0.34) * 9.0 + sin(p.y * 6.0 + uKick * 0.75));
  float b = cos((p.y - uTime * 0.28) * 12.0 + cos(p.x * 5.0 - uMid * 0.65));
  float c = detail > 0.01 ? sin((p.x + p.y) * 18.0 - uTime * 0.72) * detail * (1.0 + uHigh * 0.45) : 0.0;
  return a * 0.34 + b * 0.3 + c * 0.22;
}

vec3 sampleFluid(vec2 uv, float detail, float softness) {
  vec2 p = uv * 2.0 - 1.0;

  // Punchy radial bass breath: each kick physically expands the fluid outward toward the viewer
  p /= (1.0 + uKick * 0.11 + uBeat * 0.035);

  // Skip all touch trig/exp math completely when pointer is not dragging (saves 6+ exp() per pixel!)
  float touchHeat = 0.0;
  float touchFluid = 0.0;
  float touchWarm = 0.0;
  float touchWhite = 0.0;
  float touchGlow = 0.0;
  if (uTouchActive > 0.001) {
    vec2 touchDelta = uv - uTouchPos;
    float touchDist = length(touchDelta);
    float touchRipple = sin(touchDist * 26.0 - uTime * 8.0) * exp(-touchDist * 4.8) * uTouchActive;
    p += normalize(touchDelta + vec2(0.0001)) * touchRipple * (0.045 + uTouchPos.y * 0.05);
    touchHeat = exp(-touchDist * 3.6) * uTouchActive * (0.35 + uTouchPos.x * 0.85);
    touchFluid = exp(-touchDist * 3.0) * uTouchActive;
    touchWarm = exp(-touchDist * 3.8) * uTouchActive;
    touchWhite = exp(-touchDist * 5.4) * uTouchActive;
    touchGlow = exp(-touchDist * 7.0) * uTouchActive;
  }

  float radius = length(p);
  // Slightly soften frequency inside glass panels to achieve silky optical blur in 1 single pass (5x faster!)
  float waveVal = field(p * (1.0 - softness * 0.28), detail);
  float subPulse = uSub * (1.1 - radius * 0.55);
  float midHeat = uMid * 0.9;

  float heat =
    waveVal +
    uEnergy * 0.85 +
    subPulse * 0.68 +
    uKick * 0.65 +
    midHeat * 0.48 +
    uBeat * 0.28 +
    uHint * 0.68 +
    touchHeat -
    radius * 0.48;

  float rawBloom = smoothstep(0.0 - softness * 0.22, 1.15 + softness * 0.25, heat);
  float rawCore = smoothstep(0.58 - softness * 0.16, 1.18 + softness * 0.25, heat + uMid * 0.18 + uKick * 0.22);
  float rawWhite = smoothstep(1.0 - softness * 0.12, 1.4 + softness * 0.25, heat + uHint * 0.25 + uKick * 0.32 + touchHeat * 0.35);

  float kickExpand = uKick * 0.14;
  float fluidMask = clamp(
    smoothstep(-0.10 - kickExpand - softness * 0.18, 0.36 - kickExpand * 0.5 + softness * 0.18, waveVal) *
      smoothstep(1.24 + kickExpand * 0.6, 0.24, radius) +
      touchFluid,
    0.0,
    1.0
  );
  float warmAreaMask = clamp(
    smoothstep(0.22 - kickExpand * 0.9 - softness * 0.12, 0.62 - kickExpand * 0.4 + softness * 0.16, waveVal) *
      smoothstep(1.0 + kickExpand * 0.5, 0.14, radius) +
      touchWarm,
    0.0,
    1.0
  );
  float whiteAreaMask = clamp(
    smoothstep(0.48 - kickExpand * 0.8, 0.8 - kickExpand * 0.3 + softness * 0.14, waveVal) *
      smoothstep(0.84 + kickExpand * 0.4, 0.12, radius) +
      touchWhite,
    0.0,
    1.0
  );

  float bloom = rawBloom * fluidMask;
  float core = rawCore * warmAreaMask * (0.55 + uKick * 0.45);
  float whiteHot = rawWhite * whiteAreaMask * (0.42 + uKick * 0.48);

  vec3 cold = vec3(0.01, 0.014, 0.035);
  vec3 teal = vec3(0.0, 0.82, 0.72);
  vec3 ember = vec3(1.0, 0.12, 0.025);
  vec3 white = vec3(1.0, 0.92, 0.68);

  vec3 color = mix(cold, teal, bloom);
  color = mix(color, ember, core);
  color = mix(color, white, whiteHot);

  float ridge = max(0.0, bloom - core * 0.3);
  float shimmer = ridge * ridge * (uHigh * 0.45 + uKick * 0.22) * (1.0 - softness * 0.6);
  color += vec3(0.1, 0.28, 0.3) * shimmer;
  color += vec3(0.1, 0.24, 0.22) * max(0.0, 1.0 - radius) * fluidMask * (uKick * 0.85 + uBeat * 0.35 + uHint * 0.55);
  if (touchGlow > 0.001) {
    color += vec3(0.16, 0.32, 0.36) * touchGlow * 0.55;
  }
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
  // Single-pass analytical Liquid Glass: edge refraction + optical low-pass softness + vibrancy (5x cheaper than 5-tap!)
  float rimFactor = smoothstep(0.028, 0.0, edgeDist);
  vec2 refracted = uv + (center - uv) * rimFactor * 0.06;

  vec3 diffused = sampleFluid(refracted, 0.0, 1.0);
  float luma = dot(diffused, vec3(0.299, 0.587, 0.114));
  vec3 vibrant = mix(vec3(luma), diffused, 1.28);
  vibrant += vec3(0.14, 0.17, 0.2) * topRim * 0.55;
  vibrant += vec3(0.06, 0.09, 0.12) * rimFactor * 0.45;
  return vibrant;
}

void main() {
  vec2 center;
  float edgeDist;
  float topRim;

  if (inGlassRect(vUv, uGlassRect0, center, edgeDist, topRim) ||
      inGlassRect(vUv, uGlassRect1, center, edgeDist, topRim) ||
      inGlassRect(vUv, uGlassRect2, center, edgeDist, topRim)) {
    gl_FragColor = vec4(renderLiquidGlass(vUv, center, edgeDist, topRim), 1.0);
    return;
  }

  gl_FragColor = vec4(sampleFluid(vUv, 1.0, 0.0), 1.0);
}
`,
} as const;

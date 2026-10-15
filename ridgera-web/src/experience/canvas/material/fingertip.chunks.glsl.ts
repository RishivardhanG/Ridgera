export const FINGERTIP_COMMON_CHUNK = /* glsl */ `
uniform sampler2D uRidge;
uniform vec4 uW;          // effective weights: stealth, blur, jitter, mosaic
uniform float uWavefront, uReveal, uBump, uFrame, uRidgeSize;
uniform vec3 uTune;       // sigmaUV, jitterPx, mosaicCells
varying vec2 vUvR;        // pad UV (cylindrical unwrap)
varying float vDepthN;    // normalized view depth over pad

float hash12(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

vec2 hash22(vec2 p){
  float n = sin(dot(p, vec2(41.0, 289.0)));
  return fract(vec2(262144.0, 32768.0) * n);
}

float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float ign(vec2 p){
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

vec2 vogel(int i, int n, float phi){
  float r = sqrt((float(i) + 0.5) / float(n));
  float theta = float(i) * 2.3999632 + phi * 6.2831853;
  return r * vec2(cos(theta), sin(theta));
}

float padEnvelope(vec2 uv){
  vec2 d = (uv - 0.5) / vec2(0.44, 0.54);
  float dist = length(d);
  return 1.0 - smoothstep(0.85, 1.0, dist);
}

vec3 perturbNormalH(vec3 surf_pos, vec3 surf_norm, vec2 dH, float faceDirection) {
  vec3 vSigmaX = dFdx(surf_pos);
  vec3 vSigmaY = dFdy(surf_pos);
  vec3 vN = surf_norm * faceDirection;
  vec3 R1 = cross(vSigmaY, vN);
  vec3 R2 = cross(vN, vSigmaX);
  float fDet = dot(vSigmaX, R1);
  vec3 vGrad = sign(fDet) * (dH.x * R1 + dH.y * R2);
  return normalize(abs(fDet) * vN - vGrad);
}

vec2 fieldAt(vec2 uv, float t, float lod){
  vec4 s = textureLod(uRidge, uv, lod);
  vec2 W = mix(s.xy, s.zw, t);
  float e = mix(length(s.xy), length(s.zw), t);           // expected amplitude (mip-aware)
  return W * e / max(length(W), 0.4 * e + 1e-4);          // re-inflate where A and B disagree
}

float profile(vec2 W){
  return smoothstep(-0.75, 0.90, W.x);                    // broad crest, narrow valley
}

float reveal(vec2 uv){                                    // chapter-4 wavefront, base → tip
  float s = uv.y + 0.18 * (vnoise(uv * 3.0 + 17.0) - 0.5);
  float f = mix(-0.15, 1.35, uReveal);
  return 1.0 - smoothstep(f - 0.14, f, s);
}

float surfaceHeight(vec2 uv, out float tone){
  float lod0 = log2(max(length(fwidth(uv)) * uRidgeSize, 1.0));   // derivatives ONCE, outside branches
  float rv = reveal(uv);
  float wS = uW.x * mix(1.0, rv, uWavefront);
  float cK = mix(1.0, 1.0 - rv, uWavefront);
  float wB = uW.y * cK;
  float wM = uW.w * cK;
  float wJ = uW.z;
  tone = 0.0;

  vec2 q = uv;
  if (wM > 0.001) {                                       // 4 · MOSAIC
    vec2 c = floor(uv * uTune.z);
    if (hash12(c) < wM) {
      q = (c + 0.5) / uTune.z;
      tone = (hash12(c + 7.0) - 0.5) * 0.06;
    }
  }

  vec2 W = fieldAt(q, wS, lod0);                          // 1 · STEALTH: A→B morph

  if (wJ > 0.001) {                                       // 3 · SUB-PIXEL DISRUPTION
    vec2 j = (hash22(gl_FragCoord.xy + uFrame) - 0.5) * uTune.y * fwidth(uv);
    float ph = 1.131 * (vnoise(uv * 120.0 + uFrame) - 0.5);
    vec2 Wj = fieldAt(uv + j, wS, lod0);
    W = mix(W, vec2(cos(ph) * Wj.x - sin(ph) * Wj.y, sin(ph) * Wj.x + cos(ph) * Wj.y), wJ);
  }

  if (wB > 0.001) {                                       // 2 · GAUSSIAN, depth-aware
    float sig = uTune.x * wB * (1.0 + 0.35 * vDepthN);
    float lodB = log2(max(sig * uRidgeSize, 1.0));
    vec2 acc = vec2(0.0);
    float ws = 0.0;
    for (int i = 0; i < 8; i++) {
      vec2 o = vogel(i, 8, ign(gl_FragCoord.xy)) * 2.0 * sig;
      float w = exp(-dot(o, o) / (2.0 * sig * sig + 1e-5));
      acc += w * fieldAt(q + o, wS, lodB);
      ws += w;
    }
    W = mix(W, acc / max(ws, 1e-4), wB);
  }

  return profile(W) * padEnvelope(uv);
}
`;

export const RIDGE_BAKE_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const RIDGE_BAKE_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

#define MAX_S 64
uniform vec3 uSingA[MAX_S];
uniform int uNA;
uniform vec3 uSingB[MAX_S];
uniform int uNB;
uniform vec4 uCarrier; // thetaA, thetaB, lambdaA, lambdaB
uniform vec2 uSeed;    // seedA, seedB

varying vec2 vUv;

// 2D fbm helper for natural friction ridge flow
float hash21(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise2D(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.87758, 0.47942, -0.47942, 0.87758);
  for(int i = 0; i < 4; i++){
    v += a * noise2D(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

vec2 cmul(vec2 a, vec2 b){
  return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
}

vec2 field(vec2 z, vec3 S[MAX_S], int n, float theta, float lambda, float seed){
  float psi = dot(z, vec2(cos(theta), sin(theta))) / lambda + 0.45 * (fbm(z * 2.3 + seed) - 0.5);
  vec2 W = vec2(cos(6.2831853 * psi), sin(6.2831853 * psi));
  for (int i = 0; i < MAX_S; i++) {
    if (i >= n) break;
    vec2 d = z - S[i].xy;
    float m = length(d);
    vec2 u = m > 1e-5 ? d / m : vec2(1.0, 0.0);
    u.y *= S[i].z; // -1 charge = conjugate
    W = cmul(W, u);
  }
  return W;
}

void main() {
  vec2 z = (vUv - 0.5); // centered pad space
  vec2 WA = field(z, uSingA, uNA, uCarrier.x, uCarrier.z, uSeed.x);
  vec2 WB = field(z, uSingB, uNB, uCarrier.y, uCarrier.w, uSeed.y);

  // Channels: [A.re, A.im, B.re, B.im]
  gl_FragColor = vec4(WA.x, WA.y, WB.x, WB.y);
}
`;

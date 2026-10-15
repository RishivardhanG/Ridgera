import { KEYFRAMES, Vec3 } from "./keyframes";

export interface TrajectorySample {
  pos: Vec3;
  look: Vec3;
  fov: number;
  shift: number;
  r: number;
}

// Pure lerp helpers
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// Easing functions per §1.3
export function easeOutSine(s: number): number {
  return Math.sin((s * Math.PI) / 2);
}

export function easeInOutSine(s: number): number {
  return -(Math.cos(Math.PI * s) - 1) / 2;
}

export function easeInOutCubic(s: number): number {
  return s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
}

export function easeOutCubic(s: number): number {
  return 1 - Math.pow(1 - s, 3);
}

// Hermite cubic spline interpolation
export function hermite(
  s: number,
  y0: number,
  y1: number,
  m0: number,
  m1: number,
  delta: number
): number {
  const s2 = s * s;
  const s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1;
  const h10 = s3 - 2 * s2 + s;
  const h01 = -2 * s3 + 3 * s2;
  const h11 = s3 - s2;
  return h00 * y0 + h10 * delta * m0 + h01 * y1 + h11 * delta * m1;
}

// Precomputed tangent derivatives for K2-K5
function computeHermiteTangent(
  yPrev: number,
  yNext: number,
  pPrev: number,
  pNext: number
): number {
  return (yNext - yPrev) / (pNext - pPrev);
}

export function sampleTrajectory(pRaw: number): TrajectorySample {
  const p = Math.max(0, Math.min(1, pRaw));

  const K0 = KEYFRAMES[0];
  const K1 = KEYFRAMES[1];
  const K2 = KEYFRAMES[2];
  const K3 = KEYFRAMES[3];
  const K4 = KEYFRAMES[4];
  const K5 = KEYFRAMES[5];

  let pos: Vec3;
  let look: Vec3;
  let fov: number;
  let shift: number;
  let r = 1.0;

  if (p < 0.2) {
    // Segment 0: [0.00, 0.20)
    const s = p / 0.2;
    const sPos = easeOutSine(s);
    const sLook = easeInOutSine(s);

    pos = lerpVec3(K0.pos, K1.pos, sPos);
    look = lerpVec3(K0.look, K1.look, sLook);
    fov = lerp(K0.fov, K1.fov, s);
    shift = lerp(K0.shift, K1.shift, s);

    // Approximate distance to pad origin
    r = Math.sqrt(pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]);
  } else if (p < 0.45) {
    // Segment 1: [0.20, 0.45)
    const s = (p - 0.2) / 0.25;
    const u = easeInOutCubic(s);

    const C1: Vec3 = [-1.15, 0.95, 1.65];
    const C2: Vec3 = [-0.75, 0.62, 0.55];

    const inv = 1 - u;
    const b0 = inv * inv * inv;
    const b1 = 3 * inv * inv * u;
    const b2 = 3 * inv * u * u;
    const b3 = u * u * u;

    pos = [
      b0 * K1.pos[0] + b1 * C1[0] + b2 * C2[0] + b3 * K2.pos[0],
      b0 * K1.pos[1] + b1 * C1[1] + b2 * C2[1] + b3 * K2.pos[1],
      b0 * K1.pos[2] + b1 * C1[2] + b2 * C2[2] + b3 * K2.pos[2],
    ];

    look = lerpVec3(K1.look, K2.look, easeOutCubic(s));
    fov = lerp(K1.fov, K2.fov, u);
    shift = lerp(K1.shift, K2.shift, u);

    r = Math.sqrt(pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]);
  } else {
    // Hermite segment: [0.45, 1.00]
    // Indices: K2 (idx 2, p=0.45), K3 (idx 3, p=0.65), K4 (idx 4, p=0.85), K5 (idx 5, p=1.00)
    let k = 2;
    if (p >= 0.85) {
      k = 4;
    } else if (p >= 0.65) {
      k = 3;
    }

    const Ka = KEYFRAMES[k];
    const Kb = KEYFRAMES[k + 1];
    const delta = Kb.p - Ka.p;
    const s = delta > 0 ? (p - Ka.p) / delta : 0;

    // Tangents m_K2 = 0, m_K5 = 0
    const m_r_K2 = 0;
    const m_r_K5 = 0;
    const m_r_K3 = computeHermiteTangent(K2.r!, K4.r!, K2.p, K4.p);
    const m_r_K4 = computeHermiteTangent(K3.r!, K5.r!, K3.p, K5.p);

    const m_e_K2 = 0;
    const m_e_K5 = 0;
    const m_e_K3 = computeHermiteTangent(K2.e!, K4.e!, K2.p, K4.p);
    const m_e_K4 = computeHermiteTangent(K3.e!, K5.e!, K3.p, K5.p);

    const m_phi_K2 = 0;
    const m_phi_K5 = 0;
    const m_phi_K3 = computeHermiteTangent(K2.phi!, K4.phi!, K2.p, K4.p);
    const m_phi_K4 = computeHermiteTangent(K3.phi!, K5.phi!, K3.p, K5.p);

    const m_fov_K2 = 0;
    const m_fov_K5 = 0;
    const m_fov_K3 = computeHermiteTangent(K2.fov, K4.fov, K2.p, K4.p);
    const m_fov_K4 = computeHermiteTangent(K3.fov, K5.fov, K3.p, K5.p);

    const m_shift_K2 = 0;
    const m_shift_K5 = 0;
    const m_shift_K3 = computeHermiteTangent(K2.shift, K4.shift, K2.p, K4.p);
    const m_shift_K4 = computeHermiteTangent(K3.shift, K5.shift, K3.p, K5.p);

    const m_look_K2: Vec3 = [0, 0, 0];
    const m_look_K5: Vec3 = [0, 0, 0];
    const m_look_K3: Vec3 = [
      computeHermiteTangent(K2.look[0], K4.look[0], K2.p, K4.p),
      computeHermiteTangent(K2.look[1], K4.look[1], K2.p, K4.p),
      computeHermiteTangent(K2.look[2], K4.look[2], K2.p, K4.p),
    ];
    const m_look_K4: Vec3 = [
      computeHermiteTangent(K3.look[0], K5.look[0], K3.p, K5.p),
      computeHermiteTangent(K3.look[1], K5.look[1], K3.p, K5.p),
      computeHermiteTangent(K3.look[2], K5.look[2], K3.p, K5.p),
    ];

    // Select tangents for current span [Ka, Kb]
    let m0_r = m_r_K2;
    let m1_r = m_r_K3;
    let m0_e = m_e_K2;
    let m1_e = m_e_K3;
    let m0_phi = m_phi_K2;
    let m1_phi = m_phi_K3;
    let m0_fov = m_fov_K2;
    let m1_fov = m_fov_K3;
    let m0_shift = m_shift_K2;
    let m1_shift = m_shift_K3;
    let m0_look = m_look_K2;
    let m1_look = m_look_K3;

    if (k === 3) {
      m0_r = m_r_K3;
      m1_r = m_r_K4;
      m0_e = m_e_K3;
      m1_e = m_e_K4;
      m0_phi = m_phi_K3;
      m1_phi = m_phi_K4;
      m0_fov = m_fov_K3;
      m1_fov = m_fov_K4;
      m0_shift = m_shift_K3;
      m1_shift = m_shift_K4;
      m0_look = m_look_K3;
      m1_look = m_look_K4;
    } else if (k === 4) {
      m0_r = m_r_K4;
      m1_r = m_r_K5;
      m0_e = m_e_K4;
      m1_e = m_e_K5;
      m0_phi = m_phi_K4;
      m1_phi = m_phi_K5;
      m0_fov = m_fov_K4;
      m1_fov = m_fov_K5;
      m0_shift = m_shift_K4;
      m1_shift = m_shift_K5;
      m0_look = m_look_K4;
      m1_look = m_look_K5;
    }

    r = hermite(s, Ka.r!, Kb.r!, m0_r, m1_r, delta);
    const e = hermite(s, Ka.e!, Kb.e!, m0_e, m1_e, delta);
    const phi = hermite(s, Ka.phi!, Kb.phi!, m0_phi, m1_phi, delta);

    fov = hermite(s, Ka.fov, Kb.fov, m0_fov, m1_fov, delta);
    shift = hermite(s, Ka.shift, Kb.shift, m0_shift, m1_shift, delta);

    look = [
      hermite(s, Ka.look[0], Kb.look[0], m0_look[0], m1_look[0], delta),
      hermite(s, Ka.look[1], Kb.look[1], m0_look[1], m1_look[1], delta),
      hermite(s, Ka.look[2], Kb.look[2], m0_look[2], m1_look[2], delta),
    ];

    // Orbit coordinates to Cartesian position
    // pos = T + r · [cos e · cos phi, sin e, cos e · sin phi]
    pos = [
      r * Math.cos(e) * Math.cos(phi),
      r * Math.sin(e),
      r * Math.cos(e) * Math.sin(phi),
    ];
  }

  // §1.3: Clamp pos.y >= 0.07 as collision guard
  if (pos[1] < 0.07) {
    pos[1] = 0.07;
  }

  return { pos, look, fov, shift, r };
}

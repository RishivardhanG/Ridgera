import { KEYFRAMES, Vec3 } from "./keyframes";

export interface TrajectorySample {
  pos: Vec3;
  look: Vec3;
  fov: number;
  shift: number;
  r: number;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

const KEYS = KEYFRAMES.map((kf) => kf.p);

/**
 * 7-Beat Hermite Spline Evaluator
 * Evaluates position, look-at, fov, and lens shift according to The Architect's blueprint (§2).
 */
export function sampleTrajectory(pRaw: number): TrajectorySample {
  const p = Math.max(0, Math.min(1, pRaw));

  // Find active segment k
  let k = 0;
  for (let i = 0; i < KEYS.length - 1; i++) {
    if (p >= KEYS[i]) {
      k = i;
    }
  }
  k = Math.min(k, KEYS.length - 2);

  const kf0 = KEYFRAMES[k];
  const kf1 = KEYFRAMES[k + 1];

  const h = kf1.p - kf0.p;
  const t = Math.max(0, Math.min(1, (p - kf0.p) / h));

  const t2 = t * t;
  const t3 = t2 * t;

  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  // Position interpolation
  const pos: Vec3 = [
    h00 * kf0.pos[0] + h10 * h * kf0.m_pos[0] + h01 * kf1.pos[0] + h11 * h * kf1.m_pos[0],
    h00 * kf0.pos[1] + h10 * h * kf0.m_pos[1] + h01 * kf1.pos[1] + h11 * h * kf1.m_pos[1],
    h00 * kf0.pos[2] + h10 * h * kf0.m_pos[2] + h01 * kf1.pos[2] + h11 * h * kf1.m_pos[2],
  ];

  // Look-at interpolation
  const look: Vec3 = [
    h00 * kf0.look[0] + h10 * h * kf0.m_look[0] + h01 * kf1.look[0] + h11 * h * kf1.m_look[0],
    h00 * kf0.look[1] + h10 * h * kf0.m_look[1] + h01 * kf1.look[1] + h11 * h * kf1.m_look[1],
    h00 * kf0.look[2] + h10 * h * kf0.m_look[2] + h01 * kf1.look[2] + h11 * h * kf1.m_look[2],
  ];

  // Scalar hermite interpolation
  const fov = h00 * kf0.fov + h10 * h * kf0.m_fov + h01 * kf1.fov + h11 * h * kf1.m_fov;
  const shift = h00 * kf0.shift + h10 * h * kf0.m_shift + h01 * kf1.shift + h11 * h * kf1.m_shift;

  // Approximate distance to look focus
  const dx = pos[0] - look[0];
  const dy = pos[1] - look[1];
  const dz = pos[2] - look[2];
  const r = Math.sqrt(dx * dx + dy * dy + dz * dz);

  return { pos, look, fov, shift, r };
}

/**
 * Phone Rig Channels (§2 & §3)
 */
export interface PhoneRigState {
  pos: Vec3;
  rotDeg: Vec3; // [rx, ry, rz] in degrees
  chassisAlpha: number;
  screenAlpha: number;
  totalAlpha: number;
}

export function samplePhoneRig(pRaw: number): PhoneRigState {
  const p = Math.max(0, Math.min(1, pRaw));

  let pos: Vec3 = [0.68, -0.05, 0.0];
  let rotDeg: Vec3 = [-6, 172, 2.5];

  if (p < 0.18) {
    // 1. Hero: Phone glides from right side to center
    const t = smoothstep(0.0, 0.18, p);
    pos = [
      lerp(0.68, 0.0, t),
      lerp(-0.05, 0.0, t),
      0.0,
    ];
    rotDeg = [
      lerp(-6, 0, t),
      lerp(172, 180, t),
      lerp(2.5, 0, t),
    ];
  } else if (p < 0.32) {
    // 2. Picture Fill: Phone stays perfectly centered and upright facing viewer
    pos = [0.0, 0.0, 0.0];
    rotDeg = [0, 180, 0];
  } else if (p < 0.46) {
    // 3. Collinear zoom: Shift phone so waving hand index finger (-0.225, 0.248) moves to world origin (0, 0, 0)
    const t = smoothstep(0.32, 0.44, p);
    pos = [
      lerp(0.0, 0.225, t),
      lerp(0.0, -0.248, t),
      0.0,
    ];
    rotDeg = [0, 180, 0];
  } else if (p < 0.88) {
    // 4. Macro Hand chapters (Beats 4, 5, 6): Phone strictly hidden
    pos = [0, 0, -20.0];
    rotDeg = [0, 180, 0];
  } else {
    // 5. Studio Hero: Phone glides in on the right side
    const t = smoothstep(0.88, 0.96, p);
    pos = [
      lerp(0.0, 0.90, t),
      lerp(0.0, -0.05, t),
      lerp(-2.0, 0.20, t),
    ];
    rotDeg = [
      lerp(0, -5, t),
      lerp(180, 168, t),
      lerp(0, 2, t),
    ];
  }

  // Crossfade channels: phone stays 100% visible during picture zoom up to p=0.40, then fades to hand
  const chassisAlpha = p < 0.46 ? (1 - smoothstep(0.38, 0.46, p)) : (p >= 0.88 ? smoothstep(0.88, 0.95, p) : 0.0);
  const screenAlpha = p < 0.46 ? (1 - smoothstep(0.40, 0.48, p)) : (p >= 0.88 ? smoothstep(0.88, 0.95, p) : 0.0);
  const totalAlpha = Math.max(chassisAlpha, screenAlpha);

  return { pos, rotDeg, chassisAlpha, screenAlpha, totalAlpha };
}

/**
 * Hand Crossfade Channel
 * Seamless crossfade from photo to 3D hand between p=0.40 and p=0.48.
 */
export function sampleHandAlpha(pRaw: number): number {
  const p = Math.max(0, Math.min(1, pRaw));
  return smoothstep(0.40, 0.48, p);
}

/**
 * Levitation Harmonic Envelopes (§3.1)
 * E(p) = 1 - S(0.22, 0.30, p) + S(0.90, 0.97, p)
 */
export function sampleLevitationEnvelope(pRaw: number): number {
  const p = Math.max(0, Math.min(1, pRaw));
  return 1 - smoothstep(0.22, 0.30, p) + smoothstep(0.90, 0.97, p);
}

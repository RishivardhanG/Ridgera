export type Vec3 = [number, number, number];

export interface CameraKeyframe {
  p: number;
  beat: string;
  pos: Vec3;
  look: Vec3;
  fov: number;
  shift: number;
  m_pos: Vec3;
  m_look: Vec3;
  m_fov: number;
  m_shift: number;
}

export const DEG2RAD = Math.PI / 180;

/**
 * 6-Beat Cinematic Camera Trajectory around the 3D Dermal Friction Ridge Subject
 *
 * Beat 0 (p=0.00): Opening Silhouette & Studio Void (Wide, contemplative framing)
 * Beat 1 (p=0.20): Chapter 1 — Discover Dermal Architecture (Dolly in, 45° grazing light on ridges)
 * Beat 2 (p=0.40): Chapter 2 — Surveillance Extraction Lock (Tight macro focus on whorl, scanner sweep)
 * Beat 3 (p=0.60): Chapter 3 — Signature Phase Scrambling (Intimate ridge valley canyon, morphing GLSL)
 * Beat 4 (p=0.80): Chapter 4 — Zero-Drift Architectural Verification (Elevated 3/4 overview, spatial annotations)
 * Beat 5 (p=1.00): Chapter 5 & Final — Open Architecture & Developer Terminal Call (Grounded, interactive)
 */
export const KEYFRAMES: CameraKeyframe[] = [
  {
    p: 0.00,
    beat: "0 Opening",
    pos: [0.55, -0.05, 4.30],
    look: [0.00, 0.00, 0.00],
    fov: 38.0,
    shift: 0.00,
    m_pos: [0.0, 0.2, 4.8],
    m_look: [0.0, 0.0, 0.0],
    m_fov: 42.0,
    m_shift: 0.0,
  },
  {
    p: 0.20,
    beat: "1 Dermal Architecture",
    pos: [0.65, -0.15, 2.40],
    look: [0.05, 0.08, 0.00],
    fov: 30.0,
    shift: 0.00,
    m_pos: [0.0, 0.1, 2.9],
    m_look: [0.0, 0.0, 0.0],
    m_fov: 36.0,
    m_shift: 0.0,
  },
  {
    p: 0.40,
    beat: "2 Threat Surveillance",
    pos: [0.20, 0.16, 1.55],
    look: [0.00, 0.10, 0.00],
    fov: 28.0,
    shift: 0.00,
    m_pos: [0.0, 0.05, 1.9],
    m_look: [0.0, 0.0, 0.0],
    m_fov: 32.0,
    m_shift: 0.0,
  },
  {
    p: 0.60,
    beat: "3 Signature Scramble",
    pos: [-0.35, 0.06, 1.15],
    look: [0.00, 0.02, 0.00],
    fov: 25.0,
    shift: 0.00,
    m_pos: [0.0, 0.0, 1.4],
    m_look: [0.0, 0.0, 0.0],
    m_fov: 30.0,
    m_shift: 0.0,
  },
  {
    p: 0.80,
    beat: "4 Zero Drift Verification",
    pos: [0.95, 0.45, 2.30],
    look: [0.00, 0.00, 0.00],
    fov: 32.0,
    shift: 0.00,
    m_pos: [0.0, 0.1, 2.8],
    m_look: [0.0, 0.0, 0.0],
    m_fov: 36.0,
    m_shift: 0.0,
  },
  {
    p: 1.00,
    beat: "5 Architecture & SDK",
    pos: [0.00, 0.05, 3.50],
    look: [0.00, 0.00, 0.00],
    fov: 36.0,
    shift: 0.00,
    m_pos: [0.0, 0.0, 4.0],
    m_look: [0.0, 0.0, 0.0],
    m_fov: 40.0,
    m_shift: 0.0,
  },
];

export interface AtmosphereKeyframe {
  p: number;
  exposure: number;
  fogDensity: number;
  haze: number;
  rim: number;
  rake: number;
}

export const ATMOSPHERE_TABLE: AtmosphereKeyframe[] = [
  { p: 0.00, exposure: 1.0, fogDensity: 0.02, haze: 0.1, rim: 0.5, rake: 0.3 },
  { p: 0.20, exposure: 1.1, fogDensity: 0.015, haze: 0.1, rim: 0.7, rake: 0.4 },
  { p: 0.40, exposure: 1.2, fogDensity: 0.01, haze: 0.08, rim: 0.8, rake: 0.5 },
  { p: 0.60, exposure: 1.3, fogDensity: 0.01, haze: 0.08, rim: 1.0, rake: 0.6 },
  { p: 0.80, exposure: 1.1, fogDensity: 0.015, haze: 0.1, rim: 0.8, rake: 0.4 },
  { p: 1.00, exposure: 1.0, fogDensity: 0.02, haze: 0.12, rim: 0.6, rake: 0.3 },
];

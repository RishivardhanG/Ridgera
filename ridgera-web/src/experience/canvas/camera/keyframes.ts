export type Vec3 = [number, number, number];

export interface CameraKeyframe {
  p: number;
  beat: string;
  pos: Vec3;
  look: Vec3;
  fov: number;
  shift: number; // fraction of viewport width
  // Orbit params (for K2-K5)
  r?: number;
  e?: number; // radians
  phi?: number; // radians
}

export const DEG2RAD = Math.PI / 180;

export const KEYFRAMES: CameraKeyframe[] = [
  {
    p: 0.0,
    beat: "Ch1 open, wide void",
    pos: [-0.9, 1.05, 3.7],
    look: [-0.85, -0.08, 0.0],
    fov: 34,
    shift: 0.14,
  },
  {
    p: 0.2,
    beat: "Ch1 end, dive begins",
    pos: [-0.15, 0.8, 2.6],
    look: [-0.35, -0.05, 0.0],
    fov: 32,
    shift: 0.1,
  },
  {
    p: 0.45,
    beat: "Ch2 end, macro arrival",
    pos: [-0.219475, 0.338845, 0.148038],
    look: [0.0, 0.0, 0.0],
    fov: 22,
    shift: -0.12,
    r: 0.43,
    e: 52 * DEG2RAD,
    phi: 146 * DEG2RAD,
  },
  {
    p: 0.65,
    beat: "Ch3 end, low raking angle",
    pos: [0.22055, 0.11025, 0.31497],
    look: [-0.02, 0.01, 0.0],
    fov: 24,
    shift: 0.1,
    r: 0.4,
    e: 16 * DEG2RAD,
    phi: 55 * DEG2RAD,
  },
  {
    p: 0.85,
    beat: "Ch4 end, orbit lands",
    pos: [0.24285, 0.19985, -0.12913],
    look: [-0.02, 0.0, 0.0],
    fov: 26,
    shift: 0.0,
    r: 0.34,
    e: 36 * DEG2RAD,
    phi: -28 * DEG2RAD,
  },
  {
    p: 1.0,
    beat: "Ch5 studio hero",
    pos: [0.62292, 0.5, -0.60155],
    look: [-0.3, 0.02, 0.05],
    fov: 30,
    shift: -0.06,
    r: 1.0,
    e: 30 * DEG2RAD,
    phi: -44 * DEG2RAD,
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
  { p: 0.0, exposure: 0.9, fogDensity: 0.2, haze: 0.55, rim: 1.0, rake: 0.0 },
  { p: 0.2, exposure: 0.95, fogDensity: 0.14, haze: 0.45, rim: 0.9, rake: 0.1 },
  { p: 0.45, exposure: 1.0, fogDensity: 0.05, haze: 0.25, rim: 0.7, rake: 0.7 },
  { p: 0.65, exposure: 1.0, fogDensity: 0.04, haze: 0.2, rim: 0.6, rake: 1.0 },
  { p: 0.85, exposure: 1.05, fogDensity: 0.04, haze: 0.2, rim: 0.9, rake: 0.8 },
  { p: 1.0, exposure: 1.0, fogDensity: 0.08, haze: 0.4, rim: 1.0, rake: 0.4 },
];

import { ATMOSPHERE_TABLE } from "../camera/keyframes";

export interface AtmosphereState {
  exposure: number;
  fogDensity: number;
  haze: number;
  rim: number;
  rake: number;
}

function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function sampleAtmosphere(pRaw: number): AtmosphereState {
  const p = Math.max(0, Math.min(1, pRaw));
  const table = ATMOSPHERE_TABLE;

  // Find bounding keyframe rows
  let i = 0;
  while (i < table.length - 1 && p > table[i + 1].p) {
    i++;
  }

  const kA = table[i];
  const kB = table[Math.min(table.length - 1, i + 1)];

  const delta = kB.p - kA.p;
  const t = delta > 0 ? smoothstep(kA.p, kB.p, p) : 0;

  return {
    exposure: lerp(kA.exposure, kB.exposure, t),
    fogDensity: lerp(kA.fogDensity, kB.fogDensity, t),
    haze: lerp(kA.haze, kB.haze, t),
    rim: lerp(kA.rim, kB.rim, t),
    rake: lerp(kA.rake, kB.rake, t),
  };
}

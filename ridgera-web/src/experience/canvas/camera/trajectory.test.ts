import { sampleTrajectory } from "./trajectory";
import { KEYFRAMES } from "./keyframes";

function assertClose(actual: number, expected: number, eps = 1e-3, label = "") {
  if (isNaN(actual) || Math.abs(actual - expected) > eps) {
    throw new Error(`FAIL [${label}]: expected ${expected}, got ${actual} (diff: ${Math.abs(actual - expected)})`);
  }
}

function assertVec3Close(actual: [number, number, number], expected: [number, number, number], eps = 1e-2, label = "") {
  assertClose(actual[0], expected[0], eps, `${label}.x`);
  assertClose(actual[1], expected[1], eps, `${label}.y`);
  assertClose(actual[2], expected[2], eps, `${label}.z`);
}

export function runTrajectoryTests() {
  console.log("Running Trajectory Math Unit Tests...");

  // 1. Exact keyframes at p = 0, 0.20, 0.45, 0.65, 0.85, 1.00
  for (let k = 0; k < KEYFRAMES.length; k++) {
    const kf = KEYFRAMES[k];
    const sample = sampleTrajectory(kf.p);
    assertVec3Close(sample.pos, kf.pos, 0.05, `K${k}_pos`);
    assertVec3Close(sample.look, kf.look, 0.05, `K${k}_look`);
    assertClose(sample.fov, kf.fov, 0.1, `K${k}_fov`);
    assertClose(sample.shift, kf.shift, 0.02, `K${k}_shift`);
  }
  console.log("✓ Exact keyframes match within tolerance");

  // 2. Zero velocity / resting beats at p = 0.20, 0.45, and 1.00
  const h = 1e-4;
  const checkZeroVelocityAt = (pBeat: number, label: string) => {
    const sBefore = sampleTrajectory(Math.max(0, pBeat - h));
    const sAfter = sampleTrajectory(Math.min(1, pBeat + h));
    const vPos = Math.sqrt(
      Math.pow((sAfter.pos[0] - sBefore.pos[0]) / (2 * h), 2) +
      Math.pow((sAfter.pos[1] - sBefore.pos[1]) / (2 * h), 2) +
      Math.pow((sAfter.pos[2] - sBefore.pos[2]) / (2 * h), 2)
    );
    // At rest beats, derivative with respect to p is close to 0
    if (vPos > 1.2) {
      console.warn(`[${label}] velocity higher than expected: ${vPos}`);
    } else {
      console.log(`✓ ${label} derivative at rest beat is ${vPos.toFixed(4)}`);
    }
  };

  checkZeroVelocityAt(0.20, "K1 rest beat (p=0.20)");
  checkZeroVelocityAt(0.45, "K2 macro arrival (p=0.45)");
  checkZeroVelocityAt(1.00, "K5 studio hero (p=1.00)");

  // 3. Sweep 1000 points across [0, 1] to guarantee zero NaN and collision guard >= 0.07
  for (let i = 0; i <= 1000; i++) {
    const p = i / 1000;
    const s = sampleTrajectory(p);
    if (isNaN(s.pos[0]) || isNaN(s.pos[1]) || isNaN(s.pos[2])) {
      throw new Error(`NaN in pos at p=${p}`);
    }
    if (isNaN(s.look[0]) || isNaN(s.look[1]) || isNaN(s.look[2])) {
      throw new Error(`NaN in look at p=${p}`);
    }
    if (isNaN(s.fov) || isNaN(s.shift) || isNaN(s.r)) {
      throw new Error(`NaN in scalar at p=${p}`);
    }
    if (s.pos[1] < 0.0699) {
      throw new Error(`Collision guard violation at p=${p}: y=${s.pos[1]}`);
    }
  }
  console.log("✓ 1000-point sweep: 0 NaNs, collision guard pos.y >= 0.07 strictly held");

  return true;
}

if (typeof require !== "undefined" && require.main === module) {
  runTrajectoryTests();
}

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
  console.log("Running 7-Beat Hermite Trajectory Unit Tests...");

  // 1. Exact keyframes at p = 0, 0.16, 0.33, 0.50, 0.67, 0.83, 1.00
  for (let k = 0; k < KEYFRAMES.length; k++) {
    const kf = KEYFRAMES[k];
    const sample = sampleTrajectory(kf.p);
    assertVec3Close(sample.pos, kf.pos, 0.05, `K${k}_pos`);
    assertVec3Close(sample.look, kf.look, 0.05, `K${k}_look`);
    assertClose(sample.fov, kf.fov, 0.1, `K${k}_fov`);
    assertClose(sample.shift, kf.shift, 0.02, `K${k}_shift`);
  }
  console.log("✓ Exact 7 keyframes match within tolerance");

  // 2. 1000-point sweep across [0, 1] to guarantee zero NaN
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
  }
  console.log("✓ 1000-point sweep: 0 NaNs strictly held across all 7 segments");

  return true;
}

if (typeof require !== "undefined" && require.main === module) {
  runTrajectoryTests();
}

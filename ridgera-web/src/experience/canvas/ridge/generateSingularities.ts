export interface Singularity {
  x: number;
  y: number;
  charge: number; // +1 for core/ending, -1 for delta/bifurcation
}

export interface RidgeFieldParameters {
  lambdaA: number;
  lambdaB: number;
  thetaA: number; // radians
  thetaB: number; // radians
  seedA: number;
  seedB: number;
  singularitiesA: Float32Array; // Flattened [x, y, charge, ...] for GLSL uniform
  singularitiesB: Float32Array;
  countA: number;
  countB: number;
}

// Deterministic 32-bit PRNG (Mulberry32)
export function createMulberry32(seed: number) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Test whether (x,y) lies inside the pad ellipse with radius rx, ry
function insideEllipse(x: number, y: number, rx = 0.44, ry = 0.54): boolean {
  return (x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.0;
}

export function generateSingularities(seed = 1337): RidgeFieldParameters {
  const rngA = createMulberry32(seed);
  const rngB = createMulberry32(seed + 9999);

  const lambdaBase = 1.0 / 24.0; // ~24 ridges across the pad

  // Generate Print A (Authentic fingerprint)
  const lambdaA = lambdaBase;
  const thetaA = 0.08; // primary orientation
  const seedA = 42.0;

  // 1 Core (+1) and 1 Delta (-1) separated by at least 0.22 units
  const coreA: Singularity = {
    x: (rngA() - 0.5) * 0.18,
    y: 0.08 + (rngA() - 0.5) * 0.12,
    charge: 1.0,
  };

  let deltaA: Singularity;
  let distA = 0;
  do {
    deltaA = {
      x: (rngA() - 0.5) * 0.35,
      y: -0.18 - rngA() * 0.15,
      charge: -1.0,
    };
    const dx = deltaA.x - coreA.x;
    const dy = deltaA.y - coreA.y;
    distA = Math.sqrt(dx * dx + dy * dy);
  } while (distA < 0.22);

  const listA: Singularity[] = [coreA, deltaA];

  // Seeded Poisson-disc minutiae: 36 points (18 +1, 18 -1), min spacing 4λ = 4/24 = 0.166
  const minSpacingA = 4.0 * lambdaA;
  const minSpacingSqA = minSpacingA * minSpacingA;

  let attemptsA = 0;
  while (listA.length < 38 && attemptsA < 2000) {
    attemptsA++;
    const x = (rngA() - 0.5) * 0.85;
    const y = (rngA() - 0.5) * 1.05;
    if (!insideEllipse(x, y)) continue;

    let tooClose = false;
    for (let i = 0; i < listA.length; i++) {
      const dx = x - listA[i].x;
      const dy = y - listA[i].y;
      if (dx * dx + dy * dy < minSpacingSqA) {
        tooClose = true;
        break;
      }
    }

    if (!tooClose) {
      // 18 endings (+1), 18 bifurcations (-1)
      const charge = listA.length % 2 === 0 ? 1.0 : -1.0;
      listA.push({ x, y, charge });
    }
  }

  // Generate Print B (Alternate stealth print)
  // Same lambda (±4%), carrier rotated 18° to 35°, new core/delta & minutiae
  const lambdaB = lambdaBase * (1.0 + (rngB() - 0.5) * 0.08);
  const rotDeg = 18.0 + rngB() * 17.0; // 18° - 35°
  const thetaB = thetaA + (rotDeg * Math.PI) / 180.0;
  const seedB = 108.0;

  const coreB: Singularity = {
    x: (rngB() - 0.5) * 0.22,
    y: 0.12 + (rngB() - 0.5) * 0.14,
    charge: 1.0,
  };

  let deltaB: Singularity;
  let distB = 0;
  do {
    deltaB = {
      x: (rngB() - 0.5) * 0.38,
      y: -0.14 - rngB() * 0.18,
      charge: -1.0,
    };
    const dx = deltaB.x - coreB.x;
    const dy = deltaB.y - coreB.y;
    distB = Math.sqrt(dx * dx + dy * dy);
  } while (distB < 0.22);

  const listB: Singularity[] = [coreB, deltaB];
  const minSpacingB = 4.0 * lambdaB;
  const minSpacingSqB = minSpacingB * minSpacingB;

  let attemptsB = 0;
  while (listB.length < 38 && attemptsB < 2000) {
    attemptsB++;
    const x = (rngB() - 0.5) * 0.85;
    const y = (rngB() - 0.5) * 1.05;
    if (!insideEllipse(x, y)) continue;

    let tooClose = false;
    for (let i = 0; i < listB.length; i++) {
      const dx = x - listB[i].x;
      const dy = y - listB[i].y;
      if (dx * dx + dy * dy < minSpacingSqB) {
        tooClose = true;
        break;
      }
    }

    if (!tooClose) {
      const charge = listB.length % 2 === 0 ? 1.0 : -1.0;
      listB.push({ x, y, charge });
    }
  }

  // Pack into Float32Array: [x0, y0, charge0, x1, y1, charge1, ...] (MAX_S = 64)
  const MAX_S = 64;
  const singularitiesA = new Float32Array(MAX_S * 3);
  const singularitiesB = new Float32Array(MAX_S * 3);

  for (let i = 0; i < listA.length && i < MAX_S; i++) {
    singularitiesA[i * 3 + 0] = listA[i].x;
    singularitiesA[i * 3 + 1] = listA[i].y;
    singularitiesA[i * 3 + 2] = listA[i].charge;
  }

  for (let i = 0; i < listB.length && i < MAX_S; i++) {
    singularitiesB[i * 3 + 0] = listB[i].x;
    singularitiesB[i * 3 + 1] = listB[i].y;
    singularitiesB[i * 3 + 2] = listB[i].charge;
  }

  return {
    lambdaA,
    lambdaB,
    thetaA,
    thetaB,
    seedA,
    seedB,
    singularitiesA,
    singularitiesB,
    countA: Math.min(listA.length, MAX_S),
    countB: Math.min(listB.length, MAX_S),
  };
}

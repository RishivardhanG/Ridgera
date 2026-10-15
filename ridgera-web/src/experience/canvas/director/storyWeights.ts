export interface StoryWeights {
  wS: number;
  wB: number;
  wJ: number;
  wM: number;
  mosaicCells: number;
  uReveal: number;
  uWavefront: number;
}

export interface FinalShaderWeights {
  uW: [number, number, number, number]; // [stealth, blur, jitter, mosaic]
  uWavefront: number;
  uReveal: number;
  mosaicCells: number;
}

export function smoothstep(min: number, max: number, value: number): number {
  if (value <= min) return 0;
  if (value >= max) return 1;
  const t = (value - min) / (max - min);
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Pure formulas per §2.5
export function computeStoryWeights(pRaw: number): StoryWeights {
  const p = Math.max(0, Math.min(1, pRaw));

  // wB = S(.455,.53,p)·(1 − S(.82,.84,p))
  const sB1 = smoothstep(0.455, 0.53, p);
  const sB2 = smoothstep(0.82, 0.84, p);
  const wB = sB1 * (1.0 - sB2);

  // wM = S(.54,.62,p)·(1 − S(.82,.84,p))
  const sM1 = smoothstep(0.54, 0.62, p);
  const sM2 = smoothstep(0.82, 0.84, p);
  const wM = sM1 * (1.0 - sM2);

  // mosaic cells = mix(96, 11, S(.54,.62,p))
  const mosaicCells = Math.round(lerp(96, 11, sM1));

  // wS = S(.655,.665,p); uReveal = S(.66,.83,p); uWavefront = (p < .85) ? 1 : 0; wJ = 0
  const wS = smoothstep(0.655, 0.665, p);
  const uReveal = smoothstep(0.66, 0.83, p);
  const uWavefront = p < 0.85 ? 1.0 : 0.0;
  const wJ = 0.0;

  return {
    wS,
    wB,
    wJ,
    wM,
    mosaicCells,
    uReveal,
    uWavefront,
  };
}

export function computeFinalWeights(
  pRaw: number,
  story: StoryWeights,
  userW: { s: number; b: number; j: number; m: number }
): FinalShaderWeights {
  const p = Math.max(0, Math.min(1, pRaw));

  // Final blend factor: S(.84, .88, p)
  const blendToUser = smoothstep(0.84, 0.88, p);

  const finalS = lerp(story.wS, userW.s, blendToUser);
  const finalB = lerp(story.wB, userW.b, blendToUser);
  const finalJ = lerp(story.wJ, userW.j, blendToUser);
  const finalM = lerp(story.wM, userW.m, blendToUser);

  // uWavefront = 0 once userW governs (p >= 0.85)
  const uWavefront = p < 0.85 ? story.uWavefront : 0.0;

  return {
    uW: [finalS, finalB, finalJ, finalM],
    uWavefront,
    uReveal: story.uReveal,
    mosaicCells: story.mosaicCells,
  };
}

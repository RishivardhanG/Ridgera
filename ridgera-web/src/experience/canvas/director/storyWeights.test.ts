import {
  computeStoryWeights,
  computeFinalWeights,
} from "./storyWeights";

export function runStoryWeightsTests() {
  console.log("Running StoryWeights Unit Tests...");

  // 1. Check p = 0.0 (wide void): all weights 0
  const w0 = computeStoryWeights(0.0);
  if (w0.wS !== 0 || w0.wB !== 0 || w0.wJ !== 0 || w0.wM !== 0) {
    throw new Error(`FAIL: p=0 expected zero weights, got ${JSON.stringify(w0)}`);
  }
  console.log("✓ p=0.00: all weights zero");

  // 2. Check Gaussian arrival around p = 0.50
  const w50 = computeStoryWeights(0.50);
  if (w50.wB <= 0) {
    throw new Error(`FAIL: p=0.50 expected Gaussian blur active, got wB=${w50.wB}`);
  }
  console.log(`✓ p=0.50: Gaussian active (wB=${w50.wB.toFixed(3)})`);

  // 3. Check Mosaic arrival around p = 0.60
  const w60 = computeStoryWeights(0.60);
  if (w60.wM <= 0) {
    throw new Error(`FAIL: p=0.60 expected Mosaic active, got wM=${w60.wM}`);
  }
  console.log(`✓ p=0.60: Mosaic active (wM=${w60.wM.toFixed(3)}, cells=${w60.mosaicCells})`);

  // 4. Check Stealth arrival around p = 0.70
  const w70 = computeStoryWeights(0.70);
  if (w70.wS <= 0 || w70.uReveal <= 0) {
    throw new Error(`FAIL: p=0.70 expected Stealth & Reveal active, got wS=${w70.wS}, reveal=${w70.uReveal}`);
  }
  console.log(`✓ p=0.70: Stealth active (wS=${w70.wS.toFixed(3)}, reveal=${w70.uReveal.toFixed(3)})`);

  // 5. Check p >= 0.88 with default userW (stealth: 1, 0, 0, 0)
  const userW = { s: 1, b: 0, j: 0, m: 0 };
  const storyAt88 = computeStoryWeights(0.90);
  const final88 = computeFinalWeights(0.90, storyAt88, userW);

  if (Math.abs(final88.uW[0] - 1.0) > 1e-3 || final88.uW[1] > 1e-3 || final88.uW[2] > 1e-3 || final88.uW[3] > 1e-3) {
    throw new Error(`FAIL: p=0.90 expected one-hot stealth (1,0,0,0), got ${JSON.stringify(final88.uW)}`);
  }
  if (final88.uWavefront !== 0) {
    throw new Error(`FAIL: p=0.90 expected uWavefront=0, got ${final88.uWavefront}`);
  }
  console.log("✓ p>=0.88: exactly yields one-hot user weights (1,0,0,0) and uWavefront=0");

  return true;
}

if (typeof require !== "undefined" && require.main === module) {
  runStoryWeightsTests();
}

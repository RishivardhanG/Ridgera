export interface Chapter {
  id: string;
  index: number;
  range: [number, number]; // [start, end] progress
  eyebrow: string;
  headline: string;
  headlineHighlight?: string;
  subline: string;
  layout: "hero-split" | "left" | "right" | "bottom-center" | "studio-hero";
  statusChip?: {
    label: string;
    type: "idle" | "threat" | "shield";
  };
  metrics?: {
    opticalRes: string;
    matchScore: string;
    boundaryDrift: string;
  };
}

export const CHAPTERS: Chapter[] = [
  {
    id: "opening",
    index: 0,
    range: [0.00, 0.18],
    eyebrow: "RIDGERA BIOMETRIC DEFENSE // v2.4",
    headline: "The Biometric",
    headlineHighlight: "Attack Surface.",
    subline: "A microscopic three-dimensional exploration into epidermal friction ridge privacy. Scroll to begin the continuous 3D journey.",
    layout: "hero-split",
    statusChip: { label: "● 3D SURFACE LOADED", type: "idle" },
    metrics: { opticalRes: "50 µm / 1000 DPI", matchScore: "99.4%", boundaryDrift: "0.00 px" },
  },
  {
    id: "discover",
    index: 1,
    range: [0.18, 0.38],
    eyebrow: "CHAPTER 01 // DERMAL ARCHITECTURE",
    headline: "Unique, delicate, unalterable.",
    headlineHighlight: "Passwords etched into human skin.",
    subline: "Formed in utero, epidermal friction ridges channel sweat and provide tactile grip. But modern 48MP lenses now resolve their 50-micron contours from meters away.",
    layout: "left",
    statusChip: { label: "● RESOLUTION 1000 DPI", type: "idle" },
    metrics: { opticalRes: "50 µm / 1000 DPI", matchScore: "99.4%", boundaryDrift: "0.00 px" },
  },
  {
    id: "threat",
    index: 2,
    range: [0.38, 0.56],
    eyebrow: "CHAPTER 02 // CONTACTLESS EXTRACTION",
    headline: "To an automated AI scraper,",
    headlineHighlight: "every photo is an identity leak.",
    subline: "Telephoto optics and neural crawlers extract minutiae bifurcation coordinates straight out of public photo feeds—synthesizing matchable templates without physical contact.",
    layout: "right",
    statusChip: { label: "▲ THREAT DETECTED (99.4% MATCH)", type: "threat" },
    metrics: { opticalRes: "Active Harvester", matchScore: "99.4%", boundaryDrift: "0.00 px" },
  },
  {
    id: "scramble",
    index: 3,
    range: [0.56, 0.74],
    eyebrow: "CHAPTER 03 // MATHEMATICAL SCRAMBLING",
    headline: "Aesthetic stealth.",
    headlineHighlight: "Observable topological morph.",
    subline: "Ridgera perturbs the ridge phase field in real time—scrambling minutiae orientation vectors so automated AFIS matchers fail completely, while natural skin pores remain intact.",
    layout: "left",
    statusChip: { label: "● PHASE-FIELD SCRAMBLE ACTIVE", type: "shield" },
    metrics: { opticalRes: "Phase Perturbed", matchScore: "0.00%", boundaryDrift: "0.00 px" },
  },
  {
    id: "technology",
    index: 4,
    range: [0.74, 0.88],
    eyebrow: "CHAPTER 04 // ZERO-DRIFT GUARANTEE",
    headline: "Zero blur. Zero pixelation.",
    headlineHighlight: "Mathematically invariant silhouette.",
    subline: "Unlike destructive filters that ruin photo realism, Ridgera modifies only biometric frequency components. Finger contours, fingernails, and epidermal texture remain untouched.",
    layout: "bottom-center",
    statusChip: { label: "✓ BOUNDARY INVARIANT (0.00 px)", type: "shield" },
    metrics: { opticalRes: "Zero Drift", matchScore: "0.00%", boundaryDrift: "0.00 px" },
  },
  {
    id: "mission",
    index: 5,
    range: [0.88, 1.00],
    eyebrow: "CHAPTER 05 // OPEN ARCHITECTURE",
    headline: "Sovereign biometric privacy",
    headlineHighlight: "engineered for everyone.",
    subline: "Open-source Python and C++ pipeline running locally with zero telemetry. Explore the technical documentation, verify the benchmarks, or integrate the SDK.",
    layout: "studio-hero",
    statusChip: { label: "● FULLY PROTECTED", type: "shield" },
    metrics: { opticalRes: "Air-Gapped", matchScore: "0.00%", boundaryDrift: "0.00 px" },
  },
];

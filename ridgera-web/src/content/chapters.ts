export interface Chapter {
  id: string;
  index: number;
  range: [number, number]; // [start, end] progress
  headline: string;
  subline: string;
  layout: "left" | "right" | "bottom-center" | "hero";
}

export const CHAPTERS: Chapter[] = [
  {
    id: "void",
    index: 0,
    range: [0.00, 0.20],
    headline: "A biometric identity captured in light.",
    subline: "High-resolution cameras expose fingerprint ridges across everyday digital interactions.",
    layout: "left",
  },
  {
    id: "dive",
    index: 1,
    range: [0.20, 0.45],
    headline: "Every ridge is a mathematical vector.",
    subline: "Contactless surface topology parsed as an AM-FM phase field with discrete minutiae singularities.",
    layout: "right",
  },
  {
    id: "macro",
    index: 2,
    range: [0.45, 0.65],
    headline: "Zero boundary displacement. Zero artifacts.",
    subline: "Preserving natural skin albedo, pores, and specular sheen while neutralizing extraction vectors.",
    layout: "left",
  },
  {
    id: "wavefront",
    index: 3,
    range: [0.65, 0.85],
    headline: "Aesthetic stealth re-knits the topological field.",
    subline: "Continuous phase re-inflation transforms identity dynamically from base to fingertip.",
    layout: "bottom-center",
  },
  {
    id: "hero",
    index: 4,
    range: [0.85, 1.00],
    headline: "The Four Defense Transforms",
    subline: "Direct comparison between synthetic stealth, Gaussian diffusion, sample jitter, and mosaic quantization.",
    layout: "hero",
  },
];

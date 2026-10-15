export type ModeId = "stealth" | "gaussian" | "disrupt" | "mosaic";

export interface ModeDefinition {
  id: ModeId;
  label: string;
  fullName: string;
  oneHot: [number, number, number, number]; // [wS, wB, wJ, wM]
  caption: string;
}

export const MODES: ModeDefinition[] = [
  {
    id: "stealth",
    label: "Stealth",
    fullName: "Aesthetic Stealth",
    oneHot: [1, 0, 0, 0],
    caption: "Aesthetic Stealth: Complex phase field re-inflation replacing authentic minutiae with plausible synthetic topology.",
  },
  {
    id: "gaussian",
    label: "Gaussian",
    fullName: "Enhanced Gaussian",
    oneHot: [0, 1, 0, 0],
    caption: "Enhanced Gaussian: Depth-aware 8-tap Vogel diffusion destroying high-frequency edge gradients across the friction ridge pad.",
  },
  {
    id: "disrupt",
    label: "Sub-pixel",
    fullName: "Sub-Pixel Disruption",
    oneHot: [0, 0, 1, 0],
    caption: "Sub-Pixel Disruption: High-frequency stochastic phase and coordinate jitter destabilizing automatic feature extractors at 30 Hz.",
  },
  {
    id: "mosaic",
    label: "Mosaic",
    fullName: "Pixelate Mosaic",
    oneHot: [0, 0, 0, 1],
    caption: "Pixelate Mosaic: Structured cellular UV quantization producing hard facet normals and ridge luminance averaging.",
  },
];

export const DEFAULT_MODE_ID: ModeId = "stealth";

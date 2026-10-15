export type QualityTier = "high" | "medium" | "low";

export interface QualityConfig {
  tier: QualityTier;
  bakeSize: number;
  dprCap: number;
  blurTaps: number;
  postFx: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityConfig> = {
  high: {
    tier: "high",
    bakeSize: 2048,
    dprCap: 2.0,
    blurTaps: 8,
    postFx: true,
  },
  medium: {
    tier: "medium",
    bakeSize: 1024,
    dprCap: 1.5,
    blurTaps: 8,
    postFx: true,
  },
  low: {
    tier: "low",
    bakeSize: 1024,
    dprCap: 1.0,
    blurTaps: 5,
    postFx: false,
  },
};

export function detectDefaultQuality(): QualityTier {
  if (typeof window === "undefined") return "high";
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile) return "medium";
  return "high";
}

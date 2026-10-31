import { ModeId } from "@/content/modes";
import { QualityTier } from "./quality";

export interface DebugParams {
  pOverride: number | null;
  modeOverride: ModeId | null;
  debugCam: boolean;
  qualityOverride: QualityTier | null;
  captureMode: boolean;
}

export function parseDebugParams(): DebugParams {
  if (typeof window === "undefined") {
    return {
      pOverride: null,
      modeOverride: null,
      debugCam: false,
      qualityOverride: null,
      captureMode: false,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const pRaw = params.get("p");
  const modeRaw = params.get("mode");
  const debugRaw = params.get("debug");
  const qualityRaw = params.get("quality");
  const captureRaw = params.get("capture");

  const pOverride = pRaw !== null && !isNaN(Number(pRaw)) ? Math.max(0, Math.min(1, Number(pRaw))) : null;

  const validModes: ModeId[] = ["stealth", "gaussian", "disrupt", "mosaic"];
  const modeOverride = validModes.includes(modeRaw as ModeId) ? (modeRaw as ModeId) : null;

  const debugCam = debugRaw === "cam" || debugRaw === "1" || params.get("debugCam") === "1";

  const validQualities: QualityTier[] = ["high", "medium", "low"];
  const qualityOverride = validQualities.includes(qualityRaw as QualityTier)
    ? (qualityRaw as QualityTier)
    : null;

  const captureMode = captureRaw === "1" || captureRaw === "true";

  return {
    pOverride,
    modeOverride,
    debugCam,
    qualityOverride,
    captureMode,
  };
}

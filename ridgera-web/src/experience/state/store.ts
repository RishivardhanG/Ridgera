import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { ModeId, DEFAULT_MODE_ID } from "@/content/modes";
import { QualityTier } from "@/config/quality";

export type AppPhase = "boot" | "loading" | "ready" | "failed";

export interface RidgeStoreState {
  mode: ModeId;
  chapter: number;
  scrollProgress: number;
  phase: AppPhase;
  canvasActive: boolean;
  reducedMotion: boolean;
  quality: QualityTier;
  setMode: (mode: ModeId) => void;
  setChapter: (chapter: number) => void;
  setScrollProgress: (progress: number) => void;
  setPhase: (phase: AppPhase) => void;
  setCanvasActive: (active: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setQuality: (quality: QualityTier) => void;
}

export const useRidgeStore = create<RidgeStoreState>()(
  subscribeWithSelector((set) => ({
    mode: DEFAULT_MODE_ID,
    chapter: 0,
    scrollProgress: 0,
    phase: "ready",
    canvasActive: true,
    reducedMotion: false,
    quality: "high",
    setMode: (mode) => set({ mode }),
    setChapter: (chapter) => set({ chapter }),
    setScrollProgress: (scrollProgress) => set({ scrollProgress }),
    setPhase: (phase) => set({ phase }),
    setCanvasActive: (canvasActive) => set({ canvasActive }),
    setReducedMotion: (reducedMotion) => set({ reducedMotion }),
    setQuality: (quality) => set({ quality }),
  }))
);

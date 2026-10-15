import { gsap } from "gsap";
import { MODES, ModeId } from "@/content/modes";
import { useRidgeStore } from "./store";

export interface UserWeights {
  s: number; // Stealth
  b: number; // Blur (Gaussian)
  j: number; // Jitter (Disrupt)
  m: number; // Mosaic
}

// Plain mutable singleton read directly by ShaderDirector in useFrame
export const userWeights: UserWeights = {
  s: 1,
  b: 0,
  j: 0,
  m: 0,
};

// Imperative subscribe to Zustand mode changes (zero React re-renders)
if (typeof window !== "undefined") {
  useRidgeStore.subscribe(
    (state) => state.mode,
    (modeId: ModeId) => {
      const mode = MODES.find((m) => m.id === modeId) || MODES[0];
      const [targetS, targetB, targetJ, targetM] = mode.oneHot;

      gsap.to(userWeights, {
        s: targetS,
        b: targetB,
        j: targetJ,
        m: targetM,
        duration: 0.7,
        ease: "power3.inOut",
        overwrite: "auto",
      });
    }
  );
}

"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollState, pointerState } from "./scrollState";
import { useRidgeStore } from "@/experience/state/store";
import { CHAPTERS } from "@/content/chapters";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function ScrollController() {
  const setChapter = useRidgeStore((s) => s.setChapter);
  const setScrollProgress = useRidgeStore((s) => s.setScrollProgress);
  const setCanvasActive = useRidgeStore((s) => s.setCanvasActive);
  const currentChapterRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // Initialize Lenis per spec
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      syncTouch: false,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    // Pointer tracker
    const handlePointerMove = (e: PointerEvent) => {
      pointerState.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerState.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    // ScrollTrigger on #journey spacer (600svh)
    const journeyTrigger = ScrollTrigger.create({
      trigger: "#journey",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        scrollState.progress = self.progress;
        scrollState.velocity = self.getVelocity();
        scrollState.direction = self.direction;
        setScrollProgress(self.progress);

        const p = self.progress;
        const cur = currentChapterRef.current;
        const currentRange = CHAPTERS[cur].range;
        const HYSTERESIS = 0.004;

        let nextChapter = cur;
        if (cur < CHAPTERS.length - 1 && p > currentRange[1] + HYSTERESIS) {
          for (let i = cur + 1; i < CHAPTERS.length; i++) {
            if (p >= CHAPTERS[i].range[0] && p <= CHAPTERS[i].range[1]) {
              nextChapter = i;
              break;
            }
          }
        } else if (cur > 0 && p < currentRange[0] - HYSTERESIS) {
          for (let i = cur - 1; i >= 0; i--) {
            if (p >= CHAPTERS[i].range[0] && p <= CHAPTERS[i].range[1]) {
              nextChapter = i;
              break;
            }
          }
        }

        if (nextChapter !== cur) {
          currentChapterRef.current = nextChapter;
          setChapter(nextChapter);
        }
      },
    });

    // ScrollTrigger on #docs to toggle canvasActive
    const docsEl = document.getElementById("docs");
    let docsTrigger: ScrollTrigger | null = null;
    if (docsEl) {
      docsTrigger = ScrollTrigger.create({
        trigger: docsEl,
        start: "top top",
        onEnter: () => setCanvasActive(false),
        onLeaveBack: () => setCanvasActive(true),
      });
    }

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      journeyTrigger.kill();
      if (docsTrigger) docsTrigger.kill();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
    };
  }, [setChapter, setCanvasActive]);

  return null;
}

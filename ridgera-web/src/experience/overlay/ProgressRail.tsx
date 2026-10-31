"use client";

import React from "react";
import { CHAPTERS } from "@/content/chapters";
import { useRidgeStore } from "@/experience/state/store";
import styles from "./ProgressRail.module.css";

export function ProgressRail() {
  const currentChapter = useRidgeStore((s) => s.chapter);
  const scrollProgress = useRidgeStore((s) => s.scrollProgress);

  const scrollToChapter = (index: number) => {
    const journey = document.getElementById("journey");
    if (!journey) return;
    const journeyTop = journey.offsetTop;
    const journeyHeight = journey.offsetHeight;
    const viewportHeight = window.innerHeight;
    const targetProgress = CHAPTERS[index].range[0];

    const targetY = journeyTop + targetProgress * (journeyHeight - viewportHeight);
    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  if (scrollProgress >= 0.98) return null;

  return (
    <nav className={styles.rail} aria-label="Journey progress navigation">
      {CHAPTERS.map((ch, idx) => {
        const isActive = currentChapter === idx;
        const numeral = String(idx + 1).padStart(2, "0");

        return (
          <button
            key={ch.id}
            className={styles.item}
            onClick={() => scrollToChapter(idx)}
            aria-label={`Scroll to chapter ${idx + 1}: ${ch.headline}`}
            aria-current={isActive ? "step" : undefined}
          >
            <span
              className={`${styles.tick} ${isActive ? styles.tickActive : ""}`}
            />
            <span
              className={`${styles.numeral} ${
                isActive ? styles.numeralActive : ""
              }`}
            >
              {numeral}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

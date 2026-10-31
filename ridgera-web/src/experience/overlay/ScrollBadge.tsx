"use client";

import React, { useState, useEffect } from "react";
import { scrollState } from "@/experience/scroll/scrollState";
import styles from "./ScrollBadge.module.css";

export function ScrollBadge() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let animId: number;
    const checkScroll = () => {
      setProgress(scrollState.progress);
      animId = requestAnimationFrame(checkScroll);
    };
    animId = requestAnimationFrame(checkScroll);
    return () => cancelAnimationFrame(animId);
  }, []);

  if (progress >= 0.98) return null;

  return (
    <footer className={styles.bottomBar} role="contentinfo">
      {/* Left: Journey Progress Track (Video Frame 00:00 - 00:10) */}
      <div className={styles.progressTrackWrapper}>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressThumb}
            style={{ left: `${Math.min(96, Math.max(0, progress * 100))}%` }}
          />
        </div>
      </div>

      {/* Right: Sparkle & Scroll Directive */}
      <div className={styles.scrollDirective}>
        <span className={styles.sparkleIcon}>✦</span>
        <span className={styles.directiveText}>Scroll to dive in ↓</span>
      </div>
    </footer>
  );
}

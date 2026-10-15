"use client";

import React from "react";
import { CanvasHost } from "./CanvasHost";
import { ScrollController } from "./scroll/ScrollController";
import { ChapterOverlay } from "./overlay/ChapterOverlay";
import { ModeSwitcher } from "./overlay/ModeSwitcher";
import { ProgressRail } from "./overlay/ProgressRail";
import { useRidgeStore } from "@/experience/state/store";
import styles from "./Experience.module.css";

export function Experience() {
  const phase = useRidgeStore((s) => s.phase);

  return (
    <div className={styles.experienceContainer}>
      {/* 4.3 Preloader Wordmark & Readiness Gate */}
      <div
        className={`${styles.preloader} ${phase === "ready" ? styles.preloaderHidden : ""}`}
        aria-hidden={phase === "ready"}
      >
        <div className={styles.loaderWordmark}>RIDGERA</div>
        <div className={styles.loaderSubline}>MATHEMATICAL BIOMETRIC DEFENSE</div>
        <div className={styles.loaderBar}>
          <div className={styles.loaderBarFill} />
        </div>
      </div>

      {/* Headless Scroll & Input Engine */}
      <ScrollController />

      {/* Fixed Fullscreen 3D & 2D Stage */}
      <section className={styles.fixedStage} aria-label="Interactive 3D Stage">
        <CanvasHost />
        <ChapterOverlay />
        <ModeSwitcher />
        <ProgressRail />
      </section>

      {/* 600svh Scroll Space Driver */}
      <div id="journey" className={styles.journeySpacer} aria-hidden="true" />
    </div>
  );
}

"use client";

import React, { useEffect } from "react";
import { CanvasHost } from "./CanvasHost";
import { ScrollController } from "./scroll/ScrollController";
import { Navbar } from "./overlay/Navbar";
import { ScrollBadge } from "./overlay/ScrollBadge";
import { ChapterOverlay } from "./overlay/ChapterOverlay";
import { ModeSwitcher } from "./overlay/ModeSwitcher";
import { ProgressRail } from "./overlay/ProgressRail";
import { useRidgeStore } from "@/experience/state/store";
import styles from "./Experience.module.css";

export function Experience() {
  const phase = useRidgeStore((s) => s.phase);
  const setPhase = useRidgeStore((s) => s.setPhase);

  // Fallback gate timeout: never leave user on preloader screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase("ready");
    }, 1000);
    return () => clearTimeout(timer);
  }, [setPhase]);

  return (
    <div className={styles.experienceContainer}>
      {/* Preloader Wordmark & Readiness Gate */}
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

      {/* Floating Glassmorphic Navbar */}
      <Navbar />

      {/* Headless Scroll & Input Engine */}
      <ScrollController />

      {/* Fixed Fullscreen 3D & 2D Stage */}
      <section className={styles.fixedStage} aria-label="Interactive 3D Stage">
        <CanvasHost />
        <ChapterOverlay />
        <ModeSwitcher />
        <ProgressRail />
        <ScrollBadge />
      </section>

      {/* 800vh Scroll Space Driver per Master Blueprint */}
      <div id="journey" className={styles.journeySpacer} aria-hidden="true" />
    </div>
  );
}

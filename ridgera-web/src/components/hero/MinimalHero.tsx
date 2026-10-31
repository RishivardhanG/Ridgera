"use client";

import React, { useState } from "react";
import styles from "./MinimalHero.module.css";

export function MinimalHero() {
  const [copied, setCopied] = useState(false);

  const copyInstall = () => {
    navigator.clipboard.writeText("pip install ridgera");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className={styles.heroSection} aria-label="Hero">
      <div className={styles.ambientGlow} />

      <div className={styles.heroContainer}>
        {/* Status Pill */}
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          <span className={styles.badgeText}>CAMERA-ADAPTIVE STEALTH // OPEN-SOURCE</span>
        </div>

        {/* Main Title */}
        <h1 className={styles.title}>
          Protect your fingerprints without <span className={styles.titleHighlight}>ugly blur.</span>
        </h1>

        {/* Concise, Clear Subtitle */}
        <p className={styles.subtitle}>
          Ridgera synthesizes subtle, natural friction-ridge whorls matching your camera&apos;s resolution, noise floor, and lighting.
          To human eyes, your fingers look smooth, clear, and unblemished. To automated biometric extractors, your identity is completely unmatchable.
        </p>

        {/* Action CTAs */}
        <div className={styles.ctaGroup}>
          <a href="#studio" className={styles.primaryBtn}>
            Open Adaptive Studio ↓
          </a>
          <a
            href="https://github.com/RishivardhanG/Ridgera"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondaryBtn}
          >
            GitHub Repository ↗
          </a>
          <button
            type="button"
            className={styles.terminalPill}
            onClick={copyInstall}
            aria-label="Copy install command"
          >
            <span className={styles.terminalPrefix}>$</span>
            <code>pip install ridgera</code>
            <span className={styles.copyIcon}>{copied ? "✓ Copied" : "⎘"}</span>
          </button>
        </div>

        {/* Feature Verification Chips */}
        <div className={styles.metricChips}>
          <div className={styles.chip}>
            <span className={styles.chipCheck}>✓</span>
            <span>0.00% AFIS Minutiae Match</span>
          </div>
          <div className={styles.chip}>
            <span className={styles.chipCheck}>✓</span>
            <span>Pore & Albedo Continuity</span>
          </div>
          <div className={styles.chip}>
            <span className={styles.chipCheck}>✓</span>
            <span>100% Local & Air-Gapped</span>
          </div>
        </div>
      </div>
    </section>
  );
}

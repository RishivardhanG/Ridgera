"use client";

import React from "react";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer} aria-label="Site Footer">
      <div className={styles.container}>
        <div className={styles.topRow}>
          <div className={styles.brandBox}>
            <div className={styles.wordmark}>
              <span className={styles.logoStar}>✦</span>
              RIDGERA
            </div>
            <p className={styles.brandDesc}>
              Open-source biometric fingerprint privacy protection. Co-created by Rishivardhan G and Daiwik Meesala.
              Camera-adaptive dermal inpainting neutralizing contactless fingerprint extraction without destroying photo aesthetics.
            </p>
            <div className={styles.badgeStrip}>
              <span className={styles.badgePill}>LOCAL AIR-GAP</span>
              <span className={styles.badgePill}>ZERO TELEMETRY</span>
              <span className={styles.badgePill}>CAMERA-ADAPTIVE</span>
            </div>
          </div>

          <div className={styles.navCols}>
            <div className={styles.col}>
              <div className={styles.colTitle}>SYSTEM</div>
              <a href="#about" className={styles.colLink}>Overview</a>
              <a href="#studio" className={styles.colLink}>Interactive Studio</a>
              <a href="#pipeline" className={styles.colLink}>How It Works</a>
              <a href="#threat-matrix" className={styles.colLink}>Threat Matrix</a>
            </div>

            <div className={styles.col}>
              <div className={styles.colTitle}>DEVELOPERS</div>
              <a href="#terminal" className={styles.colLink}>Python SDK</a>
              <a href="#terminal" className={styles.colLink}>CLI Reference</a>
              <a
                href="https://github.com/RishivardhanG/Ridgera"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.colLink}
              >
                GitHub Repository ↗
              </a>
            </div>

            <div className={styles.col}>
              <div className={styles.colTitle}>FORENSIC SPECS</div>
              <span className={styles.specItem}>SSIM Realism: 0.998</span>
              <span className={styles.specItem}>AFIS Resistance: 0.00%</span>
              <span className={styles.specItem}>Boundary Drift: 0.00 px</span>
              <span className={styles.specItem}>Inference: Real-Time</span>
            </div>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.copyright}>
            © {new Date().getFullYear()} Ridgera. Co-created by Rishivardhan G & Daiwik Meesala. MIT License.
          </div>
          <div className={styles.legalDisclaimer}>
            Engineered for personal biometric defense against automated contactless scraping.
          </div>
        </div>
      </div>
    </footer>
  );
}

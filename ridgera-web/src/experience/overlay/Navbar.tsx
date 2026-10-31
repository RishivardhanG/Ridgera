"use client";

import React, { useState, useEffect } from "react";
import { scrollState } from "@/experience/scroll/scrollState";
import styles from "./Navbar.module.css";

export function Navbar() {
  const [status, setStatus] = useState<"idle" | "threat" | "shield">("idle");
  const [statusText, setStatusText] = useState("3D SURFACE LOADED");

  useEffect(() => {
    let animId: number;
    const checkStatus = () => {
      const p = scrollState.progress;
      if (p >= 0.55) {
        setStatus("shield");
        setStatusText("PHASE SCRAMBLE ACTIVE (0.00%)");
      } else if (p >= 0.35) {
        setStatus("threat");
        setStatusText("THREAT DETECTED (99.4%)");
      } else {
        setStatus("idle");
        setStatusText("TOPOGRAPHY // 1000 DPI");
      }
      animId = requestAnimationFrame(checkStatus);
    };
    animId = requestAnimationFrame(checkStatus);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <header className={styles.navbarWrapper} role="banner">
      <nav className={styles.navbar}>
        {/* Brand Group */}
        <div className={styles.navLeft}>
          <a href="#" className={styles.brandTitle}>
            <span className={styles.brandLogo}>✦</span>
            RIDGERA
          </a>
          <span className={styles.brandPill}>v2.4 AIR-GAP</span>
        </div>

        {/* Dynamic Telemetry Status Capsule */}
        <div className={styles.navCenter}>
          <div className={`${styles.statusCapsule} ${styles[status]}`}>
            <span className={styles.statusDot} />
            <span className={styles.statusText}>{statusText}</span>
          </div>
        </div>

        {/* Navigation Anchors & CTAs */}
        <div className={styles.navRight}>
          <a href="#defense-lab" className={styles.navLink}>
            Defense Lab
          </a>
          <a href="#threat-matrix" className={styles.navLink}>
            Threat Vectors
          </a>
          <a href="#docs" className={styles.navLink}>
            Specification
          </a>
          <a href="#terminal" className={styles.navLink}>
            SDK
          </a>
          <a
            href={process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com/RishivardhanG/Ridgera"}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.pillButton}
          >
            GitHub ↗
          </a>
        </div>
      </nav>
    </header>
  );
}

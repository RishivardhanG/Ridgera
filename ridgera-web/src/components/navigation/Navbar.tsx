"use client";

import React, { useState, useEffect } from "react";
import styles from "./Navbar.module.css";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`${styles.navbarWrapper} ${scrolled ? styles.navbarScrolled : ""}`}>
      <nav className={styles.navbar} aria-label="Main Navigation">
        {/* Brand Identity */}
        <div className={styles.brandGroup}>
          <a href="#" className={styles.brandWordmark}>
            <span className={styles.brandLogo}>✦</span>
            RIDGERA
          </a>
          <span className={styles.systemTag}>MIT OPEN SOURCE</span>
        </div>

        {/* Navigation Anchors */}
        <div className={styles.navLinks}>
          <a href="#about" className={styles.navLink}>
            Overview
          </a>
          <a href="#studio" className={styles.navLink}>
            Studio Demo
          </a>
          <a href="#pipeline" className={styles.navLink}>
            Pipeline
          </a>
          <a href="#threat-matrix" className={styles.navLink}>
            Threat Matrix
          </a>
          <a href="#terminal" className={styles.navLink}>
            CLI Terminal
          </a>
        </div>

        {/* Direct Action */}
        <div className={styles.actionGroup}>
          <span style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            fontSize: "0.75rem",
            padding: "0.25rem 0.65rem",
            background: "rgba(16, 185, 129, 0.1)",
            border: "1px solid rgba(16, 185, 129, 0.25)",
            color: "#10b981",
            borderRadius: "9999px",
            fontWeight: 500,
          }}>
            <span style={{
              width: "6px",
              height: "6px",
              background: "#10b981",
              borderRadius: "50%",
              boxShadow: "0 0 6px #10b981",
            }} />
            Camera-Adaptive Stealth
          </span>
          <a
            href="https://github.com/RishivardhanG/Ridgera"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ctaButton}
          >
            GitHub ↗
          </a>
        </div>
      </nav>
    </header>
  );
}

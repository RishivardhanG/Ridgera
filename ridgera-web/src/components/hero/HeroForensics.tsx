"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { animate } from "animejs";
import styles from "./HeroForensics.module.css";

// Synthetic minutiae candidate points for realistic forensic telemetry
const RAW_MINUTIAE = [
  { x: 34, y: 28, type: "bifurcation", angle: 45 },
  { x: 42, y: 36, type: "ending", angle: 110 },
  { x: 48, y: 22, type: "ending", angle: 60 },
  { x: 38, y: 52, type: "core", angle: 0 },
  { x: 55, y: 44, type: "bifurcation", angle: 135 },
  { x: 62, y: 32, type: "ending", angle: 75 },
  { x: 68, y: 50, type: "delta", angle: 220 },
  { x: 46, y: 64, type: "ending", angle: 180 },
  { x: 58, y: 68, type: "bifurcation", angle: 195 },
  { x: 30, y: 42, type: "ending", angle: 30 },
  { x: 72, y: 38, type: "ending", angle: 90 },
  { x: 52, y: 58, type: "ending", angle: 160 },
];

export function HeroForensics() {
  const [loupeActive, setLoupeActive] = useState(false);
  const [shieldEngaged, setShieldEngaged] = useState(false);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50 });
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [metrics, setMetrics] = useState({
    coords: "X: 482.14 Y: 891.02",
    minutiaeCount: 42,
    matchRate: "99.4%",
    status: "VULNERABLE",
  });

  const heroFrameRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const minutiaeGroupRef = useRef<SVGGElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // Smooth lerp tracking for tactile spring feel
  const currentPosRef = useRef({ x: 50, y: 50 });

  useEffect(() => {
    const updateLoupeKinematics = () => {
      const lerpFactor = 0.18;
      currentPosRef.current.x += (targetPos.x - currentPosRef.current.x) * lerpFactor;
      currentPosRef.current.y += (targetPos.y - currentPosRef.current.y) * lerpFactor;

      setLoupePos({
        x: Math.round(currentPosRef.current.x * 100) / 100,
        y: Math.round(currentPosRef.current.y * 100) / 100,
      });

      animFrameRef.current = requestAnimationFrame(updateLoupeKinematics);
    };

    animFrameRef.current = requestAnimationFrame(updateLoupeKinematics);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [targetPos]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroFrameRef.current) return;
    const rect = heroFrameRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const clampedX = Math.max(8, Math.min(92, x));
    const clampedY = Math.max(8, Math.min(92, y));

    setTargetPos({ x: clampedX, y: clampedY });
    setMetrics((prev) => ({
      ...prev,
      coords: `X: ${(clampedX * 12.8).toFixed(1)} Y: ${(clampedY * 9.6).toFixed(1)}`,
    }));
  }, []);

  const toggleShield = () => {
    const nextState = !shieldEngaged;
    setShieldEngaged(nextState);

    if (nextState) {
      if (minutiaeGroupRef.current) {
        const targets = minutiaeGroupRef.current.querySelectorAll("circle, line, path");
        animate(targets, {
          scale: 0,
          opacity: 0,
          duration: 400,
          ease: "outExpo",
        });
      }
      setMetrics((prev) => ({
        ...prev,
        minutiaeCount: 0,
        matchRate: "0.00%",
        status: "PROTECTED",
      }));
    } else {
      if (minutiaeGroupRef.current) {
        const targets = minutiaeGroupRef.current.querySelectorAll("circle, line, path");
        animate(targets, {
          scale: 1,
          opacity: 1,
          duration: 600,
          ease: "outElastic(1, .8)",
        });
      }
      setMetrics((prev) => ({
        ...prev,
        minutiaeCount: 42,
        matchRate: "99.4%",
        status: "VULNERABLE",
      }));
    }
  };

  return (
    <section id="loupe" className={styles.heroSection} aria-label="Hero Forensics Section">
      {/* Background Ambience Grid */}
      <div className={styles.ambienceGrid} />

      <div className={styles.container}>
        {/* Editorial Header */}
        <header className={styles.heroHeader}>
          <div className={styles.eyebrowBadge}>
            <span className={styles.eyebrowDot} />
            <span className={styles.eyebrowText}>
              IEEE TRANSACTIONS ON INFORMATION FORENSICS // SPECIFICATION v2.4
            </span>
          </div>
          <h1 className={styles.headline}>
            NEUTRALIZE <span className={styles.gradientHighlight}>BIOMETRIC</span> EXTRACTION.
          </h1>
          <p className={styles.subline}>
            Every 48MP smartphone photo exposes your epidermal friction ridges to automated AI scrapers.
            Ridgera perturbs minutiae constellations using an analytical AM-FM complex phase field—destroying
            biometric identity while keeping natural skin pores, albedo, and finger contours 100% intact.
          </p>

          <div className={styles.ctaRow}>
            <a href="#defense-lab" className={styles.primaryCta}>
              Explore Biometric Defense Lab →
            </a>
            <button
              type="button"
              className={`${styles.secondaryBtn} ${shieldEngaged ? styles.activeShieldBtn : ""}`}
              onClick={toggleShield}
            >
              {shieldEngaged ? "✓ Phase Shield Engaged" : "⚡ Engage Phase Shield"}
            </button>
          </div>
        </header>

        {/* Live Forensic Loupe Stage */}
        <div
          ref={heroFrameRef}
          className={styles.stageFrame}
          onMouseEnter={() => setLoupeActive(true)}
          onMouseLeave={() => setLoupeActive(false)}
          onMouseMove={handleMouseMove}
        >
          {/* Main Editorial Image: Selfie with Peace Sign */}
          <div className={styles.imageBackdrop}>
            <img
              src="/assets/editorial_selfie.jpg"
              alt="High resolution selfie with raised hand facing camera"
              className={styles.backdropImg}
            />

            {/* Targeted Scanning Region (Around Raised Fingers) */}
            <div className={styles.surveillanceBox}>
              <div className={styles.cornerTL} />
              <div className={styles.cornerTR} />
              <div className={styles.cornerBL} />
              <div className={styles.cornerBR} />
              <div className={styles.scanLine} />
              <div className={styles.targetLabel}>
                <span className={styles.targetPill}>SURVEILLANCE VECTOR</span>
                <span className={styles.targetCoords}>{metrics.coords}</span>
              </div>
            </div>
          </div>

          {/* Floating Instruction Callout */}
          {!loupeActive && (
            <div className={styles.cursorPrompt}>
              <span className={styles.promptIcon}>✛</span>
              Hover cursor over image to engage 10x Forensic Loupe
            </div>
          )}

          {/* Real-Time Forensic Loupe (Magnifier Reticle) */}
          <div
            ref={loupeRef}
            className={`${styles.loupe} ${loupeActive ? styles.loupeVisible : ""}`}
            style={{
              left: `${loupePos.x}%`,
              top: `${loupePos.y}%`,
            }}
          >
            {/* Magnified Optical Canvas */}
            <div
              className={styles.loupeMagnifiedLayer}
              style={{
                backgroundImage: `url('/assets/macro_fingertips_raw.jpg')`,
                backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
                filter: shieldEngaged ? "contrast(108%) brightness(98%)" : "none",
              }}
            >
              {/* Synthetic Minutiae Overlay Grid */}
              <svg className={styles.minutiaeSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
                <g ref={minutiaeGroupRef}>
                  {RAW_MINUTIAE.map((m, idx) => (
                    <g key={idx} className={shieldEngaged ? styles.minutiaeProtected : styles.minutiaeActive}>
                      <circle
                        cx={m.x}
                        cy={m.y}
                        r={m.type === "core" ? "4.5" : "3"}
                        className={shieldEngaged ? styles.circleSafe : styles.circleThreat}
                      />
                      {m.type === "bifurcation" && (
                        <line
                          x1={m.x}
                          y1={m.y}
                          x2={m.x + Math.cos((m.angle * Math.PI) / 180) * 8}
                          y2={m.y + Math.sin((m.angle * Math.PI) / 180) * 8}
                          className={shieldEngaged ? styles.lineSafe : styles.lineThreat}
                        />
                      )}
                      {m.type === "ending" && (
                        <circle
                          cx={m.x}
                          cy={m.y}
                          r="1.2"
                          className={styles.centerDot}
                        />
                      )}
                    </g>
                  ))}
                </g>
              </svg>

              {/* Phase Perturbation Shield Ripple */}
              {shieldEngaged && <div className={styles.shieldRippleEffect} />}
            </div>

            {/* Precision Optical Reticle HUD Ring */}
            <div className={styles.reticleRing}>
              <div className={styles.crosshairH} />
              <div className={styles.crosshairV} />
              <div className={styles.reticleTicks} />
            </div>

            {/* Precision HUD Pill */}
            <div className={styles.loupeHud}>
              <div className={styles.hudTop}>
                <span className={styles.hudPill}>10x OPTICAL LOUPE</span>
                <span className={shieldEngaged ? styles.hudSafe : styles.hudDanger}>
                  {shieldEngaged ? "0 MATCHES" : "AFIS MATCH 99.4%"}
                </span>
              </div>
              <div className={styles.hudBottom}>
                <span>{metrics.coords}</span>
                <span>{shieldEngaged ? "CLOAK ACTIVE" : "42 MINUTIAE DETECTED"}</span>
              </div>
            </div>
          </div>

          {/* Quick HUD Status Card Attached to Frame Bottom */}
          <div className={styles.stageStatusCard}>
            <div className={styles.statusCol}>
              <div className={styles.statusLabel}>Defense Status</div>
              <div className={shieldEngaged ? styles.statusValSafe : styles.statusValDanger}>
                {shieldEngaged ? "● Phase-Field Perturbation Active" : "▲ Critical Biometric Exposure"}
              </div>
            </div>
            <div className={styles.statusCol}>
              <div className={styles.statusLabel}>Minutiae Extractability</div>
              <div className={styles.statusValMono}>{metrics.matchRate}</div>
            </div>
            <div className={styles.statusCol}>
              <div className={styles.statusLabel}>Boundary Edge Drift</div>
              <div className={styles.statusValMono}>0.00 px (Invariant)</div>
            </div>
            <div className={styles.statusCol}>
              <div className={styles.statusLabel}>Epidermal Fidelity</div>
              <div className={styles.statusValMono}>99.8% (SSIM Index)</div>
            </div>
            <button
              type="button"
              className={styles.quickToggleBtn}
              onClick={toggleShield}
            >
              {shieldEngaged ? "Deactivate Shield" : "Engage Shield"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

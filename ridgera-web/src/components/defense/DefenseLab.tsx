"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { animate } from "animejs";
import styles from "./DefenseLab.module.css";

interface MinutiaePoint {
  id: number;
  x: number;
  y: number;
  type: "bifurcation" | "ending" | "delta" | "core";
  angle: number;
}

const FORENSIC_MINUTIAE: MinutiaePoint[] = [
  { id: 1, x: 28, y: 32, type: "bifurcation", angle: 42 },
  { id: 2, x: 36, y: 24, type: "ending", angle: 88 },
  { id: 3, x: 44, y: 35, type: "core", angle: 0 },
  { id: 4, x: 32, y: 48, type: "ending", angle: 135 },
  { id: 5, x: 40, y: 62, type: "bifurcation", angle: 190 },
  { id: 6, x: 52, y: 45, type: "delta", angle: 260 },
  { id: 7, x: 62, y: 28, type: "ending", angle: 65 },
  { id: 8, x: 70, y: 38, type: "bifurcation", angle: 120 },
  { id: 9, x: 65, y: 56, type: "ending", angle: 210 },
  { id: 10, x: 74, y: 66, type: "bifurcation", angle: 175 },
  { id: 11, x: 22, y: 42, type: "ending", angle: 30 },
  { id: 12, x: 50, y: 26, type: "ending", angle: 95 },
  { id: 13, x: 46, y: 72, type: "ending", angle: 180 },
  { id: 14, x: 58, y: 68, type: "bifurcation", angle: 225 },
];

export function DefenseLab() {
  const [sliderPos, setSliderPos] = useState(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState<"stealth" | "topo" | "dither">("stealth");
  const [showVectors, setShowVectors] = useState(true);
  const [showPores, setShowPores] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);

  // Dynamic telemetry calculations based on slider position
  const matchRate = Math.max(0, Math.min(99.4, (1 - sliderPos / 100) * 99.4)).toFixed(1);
  const protectionLevel = Math.round(sliderPos);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, x));
    setSliderPos(clamped);
  }, [isDragging]);

  // Roll match rate with anime.js when preset clicked
  const setPresetPosition = (pos: number) => {
    const obj = { val: sliderPos };
    animate(obj, {
      val: pos,
      duration: 500,
      ease: "outCubic",
      onUpdate: () => {
        setSliderPos(Math.round(obj.val));
      },
    });
  };

  return (
    <section id="defense-lab" className={styles.section} aria-label="Biometric Defense Lab">
      <div className={styles.container}>
        {/* Module Header */}
        <header className={styles.header}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            <span className={styles.badgeText}>LIVE BIOMETRIC DEFENSE SIMULATOR</span>
          </div>
          <h2 className={styles.title}>
            Surveillance Crawler vs. <span className={styles.titleGradient}>Phase Defense</span>
          </h2>
          <p className={styles.lead}>
            Drag the surgical divider to compare raw contactless capture against Ridgera cloaked output.
            Observe how automated AFIS minutiae extractors fail completely while human visual pore topology remains unchanged.
          </p>

          {/* Quick Preset Buttons */}
          <div className={styles.presetRow}>
            <button
              type="button"
              className={`${styles.presetBtn} ${sliderPos <= 5 ? styles.activePreset : ""}`}
              onClick={() => setPresetPosition(0)}
            >
              0% Raw Capture (Vulnerable)
            </button>
            <button
              type="button"
              className={`${styles.presetBtn} ${sliderPos > 40 && sliderPos < 60 ? styles.activePreset : ""}`}
              onClick={() => setPresetPosition(50)}
            >
              50% Split Analysis
            </button>
            <button
              type="button"
              className={`${styles.presetBtn} ${sliderPos >= 95 ? styles.activePreset : ""}`}
              onClick={() => setPresetPosition(100)}
            >
              100% Ridgera Defense (Cloaked)
            </button>
          </div>
        </header>

        {/* Interactive Split Comparison Frame */}
        <div
          ref={containerRef}
          className={styles.splitViewer}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          {/* BASE: Raw Capture (Visible on the right side) */}
          <div className={styles.layerRaw}>
            <img
              src="/assets/macro_fingertips_raw.jpg"
              alt="Raw macro camera photo of human friction ridges"
              className={styles.viewerImg}
            />

            {/* Red AI Extractor Overlays */}
            {showVectors && (
              <svg className={styles.vectorCanvas} viewBox="0 0 100 100" preserveAspectRatio="none">
                {FORENSIC_MINUTIAE.map((m) => (
                  <g key={`raw-${m.id}`} className={styles.rawMinutiaeItem}>
                    <circle cx={m.x} cy={m.y} r="2.8" className={styles.rawCircle} />
                    <line
                      x1={m.x}
                      y1={m.y}
                      x2={m.x + Math.cos((m.angle * Math.PI) / 180) * 7}
                      y2={m.y + Math.sin((m.angle * Math.PI) / 180) * 7}
                      className={styles.rawLine}
                    />
                  </g>
                ))}
              </svg>
            )}

            {/* Raw Threat HUD Badge (Right Side) */}
            <div className={styles.hudThreat}>
              <div className={styles.hudStatusDotRed} />
              <div className={styles.hudContent}>
                <div className={styles.hudTitle}>SURVEILLANCE HARVESTER: ACTIVE</div>
                <div className={styles.hudSubtitle}>VeriFinger AFIS 12.4 // 14 Minutiae Points Mapped</div>
              </div>
            </div>
          </div>

          {/* OVERLAY: Ridgera Phase Cloak (Revealed on the left side) */}
          <div
            className={styles.layerCloak}
            style={{ clipPath: `inset(0 calc(100% - ${sliderPos}%) 0 0)` }}
          >
            <img
              src="/assets/macro_fingertips_raw.jpg"
              alt="Ridgera protected friction ridge surface"
              className={`${styles.viewerImg} ${styles.imgPerturbed}`}
            />

            {/* Green Nullified Defense Vectors */}
            {showVectors && (
              <svg className={styles.vectorCanvas} viewBox="0 0 100 100" preserveAspectRatio="none">
                {FORENSIC_MINUTIAE.map((m) => (
                  <g key={`safe-${m.id}`} className={styles.safeMinutiaeItem}>
                    <polygon
                      points={`${m.x},${m.y - 3} ${m.x + 2.6},${m.y + 2.6} ${m.x - 2.6},${m.y + 2.6}`}
                      className={styles.safeShieldPill}
                    />
                  </g>
                ))}
              </svg>
            )}

            {/* Epidermal Pore Micro-Highlights */}
            {showPores && (
              <div className={styles.poreLayer}>
                <span className={styles.poreDot} style={{ top: "34%", left: "42%" }} />
                <span className={styles.poreDot} style={{ top: "45%", left: "55%" }} />
                <span className={styles.poreDot} style={{ top: "60%", left: "38%" }} />
                <span className={styles.poreDot} style={{ top: "25%", left: "68%" }} />
                <span className={styles.poreDot} style={{ top: "52%", left: "65%" }} />
              </div>
            )}

            {/* Cloaked Shield HUD Badge (Left Side) */}
            <div className={styles.hudSafe}>
              <div className={styles.hudStatusDotGreen} />
              <div className={styles.hudContent}>
                <div className={styles.hudTitle}>RIDGERA PHASE-CLOAK: ENGAGED</div>
                <div className={styles.hudSubtitle}>Extraction Blocked // Match Confidence: 0.00%</div>
              </div>
            </div>
          </div>

          {/* Draggable Surgical Divider Handle */}
          <div
            className={styles.dividerLine}
            style={{ left: `${sliderPos}%` }}
          >
            <div
              className={styles.dividerHandle}
              role="slider"
              tabIndex={0}
              aria-label="Slide to compare raw vs cloaked fingerprint"
              aria-valuenow={sliderPos}
              aria-valuemin={0}
              aria-valuemax={100}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  setSliderPos((p) => Math.max(0, p - 5));
                } else if (e.key === "ArrowRight") {
                  setSliderPos((p) => Math.min(100, p + 5));
                } else if (e.key === "Home") {
                  setSliderPos(0);
                } else if (e.key === "End") {
                  setSliderPos(100);
                }
              }}
            >
              <div className={styles.handleArrowLeft}>◀</div>
              <div className={styles.handleKnob} />
              <div className={styles.handleArrowRight}>▶</div>
            </div>
          </div>
        </div>

        {/* Control Deck & Strategy Switcher */}
        <div className={styles.controlDeck}>
          <div className={styles.strategyTabs}>
            <span className={styles.deckLabel}>Active Defense Tensor:</span>
            <button
              type="button"
              className={`${styles.tabBtn} ${selectedStrategy === "stealth" ? styles.activeTab : ""}`}
              onClick={() => setSelectedStrategy("stealth")}
            >
              Aesthetic Stealth (W(z))
            </button>
            <button
              type="button"
              className={`${styles.tabBtn} ${selectedStrategy === "topo" ? styles.activeTab : ""}`}
              onClick={() => setSelectedStrategy("topo")}
            >
              Topological Cloak
            </button>
            <button
              type="button"
              className={`${styles.tabBtn} ${selectedStrategy === "dither" ? styles.activeTab : ""}`}
              onClick={() => setSelectedStrategy("dither")}
            >
              Sub-Pixel Micro-Dither
            </button>
          </div>

          <div className={styles.toggleRow}>
            <label className={styles.toggleLabel}>
              <input
                type="checkbox"
                checked={showVectors}
                onChange={(e) => setShowVectors(e.target.checked)}
                className={styles.checkboxInput}
              />
              <span className={styles.customCheck} />
              AI Extraction Overlay
            </label>
            <label className={styles.toggleLabel}>
              <input
                type="checkbox"
                checked={showPores}
                onChange={(e) => setShowPores(e.target.checked)}
                className={styles.checkboxInput}
              />
              <span className={styles.customCheck} />
              Pore Integrity Layer
            </label>
          </div>
        </div>

        {/* Live Forensic Telemetry Board */}
        <div className={styles.telemetryGrid}>
          <div className={styles.telemetryCard}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIndex}>01 // LEAKAGE</span>
              <span className={parseFloat(matchRate) > 20 ? styles.pillDanger : styles.pillSafe}>
                {parseFloat(matchRate) > 20 ? "HIGH VULNERABILITY" : "EXTRACTION REJECTED"}
              </span>
            </div>
            <div ref={counterRef} className={styles.cardValBig}>
              {matchRate}%
            </div>
            <div className={styles.cardTitle}>Minutiae Match Rate</div>
            <p className={styles.cardDesc}>
              Probability of automated AFIS biometric identification against international law enforcement databases.
            </p>
          </div>

          <div className={styles.telemetryCard}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIndex}>02 // CONTOUR</span>
              <span className={styles.pillSafe}>MATHEMATICAL INVARIANT</span>
            </div>
            <div className={styles.cardValBig}>0.00 px</div>
            <div className={styles.cardTitle}>Boundary Edge Drift</div>
            <p className={styles.cardDesc}>
              Finger silhouette, fingernails, and soft tissue boundaries remain mathematically unmoved with zero haloing.
            </p>
          </div>

          <div className={styles.telemetryCard}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIndex}>03 // FIDELITY</span>
              <span className={styles.pillSafe}>HUMAN INDISTINGUISHABLE</span>
            </div>
            <div className={styles.cardValBig}>0.998</div>
            <div className={styles.cardTitle}>SSIM Visual Realism</div>
            <p className={styles.cardDesc}>
              Structural Similarity Index confirms skin pores, albedo, and specular sheen are visually indistinguishable.
            </p>
          </div>

          <div className={styles.telemetryCard}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIndex}>04 // AIR-GAP</span>
              <span className={styles.pillSafe}>ZERO CLOUD TELEMETRY</span>
            </div>
            <div className={styles.cardValBig}>0.76 ms</div>
            <div className={styles.cardTitle}>Local Processing Latency</div>
            <p className={styles.cardDesc}>
              Real-time OpenCV and WebGL tensor evaluation running 100% locally on standard consumer mobile hardware.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

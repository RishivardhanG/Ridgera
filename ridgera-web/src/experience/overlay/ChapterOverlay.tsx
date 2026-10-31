"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CHAPTERS } from "@/content/chapters";
import { useRidgeStore } from "@/experience/state/store";
import { SplitWords } from "./SplitWords";
import styles from "./ChapterOverlay.module.css";

export function ChapterOverlay() {
  const containerRef = useRef<HTMLDivElement>(null);
  const currentChapter = useRidgeStore((s) => s.chapter);
  const prevChapterRef = useRef<number>(-1);

  useGSAP(
    () => {
      const cur = Math.max(0, Math.min(CHAPTERS.length - 1, currentChapter));
      const prev = prevChapterRef.current;
      prevChapterRef.current = cur;

      const panes = gsap.utils.toArray<HTMLElement>(`.${styles.chapterPane}`);
      if (panes.length === 0) return;

      panes.forEach((pane, idx) => {
        const words = pane.querySelectorAll(`.${styles.wordInner}`);
        const subline = pane.querySelector(`.${styles.subline}`);
        const extras = pane.querySelectorAll(
          `.${styles.buttonGroup}, .${styles.glassCard}, .${styles.warningBadge}, .${styles.topBadgeRow}`
        );

        if (idx === cur) {
          gsap.killTweensOf([pane, words, subline, ...extras]);
          pane.style.display = "flex";

          const isScrollDown = prev === -1 || cur >= prev;
          const startY = isScrollDown ? 40 : -40;

          gsap.fromTo(
            pane,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.45, ease: "power3.out" }
          );

          gsap.fromTo(
            words,
            { yPercent: startY, opacity: 0 },
            { yPercent: 0, opacity: 1, stagger: 0.015, duration: 0.5, ease: "power3.out" }
          );

          if (subline) {
            gsap.fromTo(
              subline,
              { opacity: 0, y: isScrollDown ? 14 : -14 },
              { opacity: 1, y: 0, duration: 0.45, delay: 0.08, ease: "power3.out" }
            );
          }

          if (extras.length > 0) {
            gsap.fromTo(
              extras,
              { opacity: 0, y: isScrollDown ? 16 : -16 },
              { opacity: 1, y: 0, duration: 0.5, delay: 0.12, ease: "power3.out" }
            );
          }
        } else if (idx === prev && prev !== -1) {
          gsap.killTweensOf([pane, words, subline, ...extras]);
          const isScrollDown = cur > prev;
          const exitY = isScrollDown ? -30 : 30;

          gsap.to(words, {
            yPercent: exitY,
            opacity: 0,
            stagger: 0.008,
            duration: 0.25,
            ease: "power2.in",
          });

          if (subline) {
            gsap.to(subline, {
              opacity: 0,
              y: isScrollDown ? -10 : 10,
              duration: 0.2,
              ease: "power2.in",
            });
          }

          if (extras.length > 0) {
            gsap.to(extras, {
              opacity: 0,
              y: isScrollDown ? -10 : 10,
              duration: 0.2,
              ease: "power2.in",
            });
          }

          gsap.to(pane, {
            autoAlpha: 0,
            duration: 0.28,
            ease: "power2.in",
            onComplete: () => {
              pane.style.display = "none";
            },
          });
        } else {
          gsap.killTweensOf([pane, words, subline, ...extras]);
          gsap.set(pane, { autoAlpha: 0 });
          pane.style.display = "none";
        }
      });
    },
    { dependencies: [currentChapter], scope: containerRef }
  );

  return (
    <div ref={containerRef} className={styles.stage} aria-live="polite">
      {CHAPTERS.map((ch, idx) => {
        return (
          <div
            key={ch.id}
            className={`${styles.chapterPane} ${styles[`slide_${idx}`]} ${idx === currentChapter ? styles.chapterPaneActive : ""}`}
            id={`chapter-pane-${idx}`}
          >
            {/* Left Content Column */}
            <div className={styles.leftCol}>
              {/* Eyebrow */}
              <div className={styles.eyebrow}>
                <span>{ch.eyebrow}</span>
              </div>

              {/* Headline with split typography */}
              <h2 className={styles.headline}>
                <SplitWords text={ch.headline} innerClassName={styles.wordInner} />{" "}
                {ch.headlineHighlight && (
                  <span
                    className={
                      idx === 2
                        ? styles.highlightThreat
                        : idx === 3 || idx === 4
                        ? styles.highlightEmerald
                        : styles.highlightViolet
                    }
                  >
                    <SplitWords text={ch.headlineHighlight} innerClassName={styles.wordInner} />
                  </span>
                )}
              </h2>

              {/* Subline */}
              <p className={styles.subline}>{ch.subline}</p>

              {/* Slide 0: Hero CTAs */}
              {idx === 0 && (
                <div className={styles.buttonGroup}>
                  <button
                    className={styles.btnPrimary}
                    onClick={() => {
                      window.scrollTo({ top: window.innerHeight * 2, behavior: "smooth" });
                    }}
                  >
                    Enter 3D Journey <span>↓</span>
                  </button>
                  <a href="#docs" className={styles.btnSecondary}>
                    Technical Docs <span>↗</span>
                  </a>
                </div>
              )}

              {/* Slide 5: Mission CTAs */}
              {idx === 5 && (
                <div className={styles.buttonGroup}>
                  <a href="#docs" className={styles.btnPrimary}>
                    View Architecture &amp; Math <span>→</span>
                  </a>
                  <a
                    href={process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com/RishivardhanG/Ridgera"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.btnSecondary}
                  >
                    GitHub Repository ↗
                  </a>
                </div>
              )}
            </div>

            {/* Floating Contextual Glass Cards for Middle Chapters */}
            {idx === 1 && (
              <div className={`${styles.glassCard} ${styles.cardLensSpecs}`}>
                <div className={styles.cardHeader}>
                  <span>SURFACE TOPOGRAPHY SPEC</span>
                </div>
                <div className={styles.cardRow}>
                  <span>Dermal Resolution</span>
                  <strong>50 µm / 1000 DPI</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Topological Class</span>
                  <strong>Concentric Whorl</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Epidermal Pores</span>
                  <strong>Continuously Intact</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Stratum Corneum</span>
                  <strong>Fresnel Sheen Active</strong>
                </div>
              </div>
            )}

            {idx === 2 && (
              <div className={`${styles.glassCard} ${styles.cardThreat}`}>
                <div className={styles.cardHeaderThreat}>
                  <span>SURVEILLANCE HARVESTER ACTIVE</span>
                </div>
                <div className={styles.cardRow}>
                  <span>Target Extractor</span>
                  <strong>VeriFinger AFIS 12.4</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Minutiae Cataloged</span>
                  <strong style={{ color: "#FF3B30" }}>42 Bifurcations &amp; Endings</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Match Vulnerability</span>
                  <strong style={{ color: "#FF3B30" }}>99.4% (Critical)</strong>
                </div>
              </div>
            )}

            {idx === 3 && (
              <div className={`${styles.glassCard} ${styles.cardShield}`}>
                <div className={styles.cardHeaderShield}>
                  <span>RIDGERA PHASE SCRAMBLE</span>
                </div>
                <div className={styles.cardRow}>
                  <span>Tensor Operator</span>
                  <strong>Analytical W(z) Phase</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>AFIS Match Rate</span>
                  <strong style={{ color: "#00F0A8" }}>0.00% (REJECTED)</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Boundary Drift</span>
                  <strong style={{ color: "#00F0A8" }}>0.00 px (Strict)</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Execution Latency</span>
                  <strong>0.74 ms Local CUDA</strong>
                </div>
              </div>
            )}

            {idx === 4 && (
              <div className={`${styles.glassCard} ${styles.cardTech}`}>
                <div className={styles.cardHeader}>
                  <span>FORENSIC VERIFICATION MATRIX</span>
                </div>
                <div className={styles.cardRow}>
                  <span>Visual SSIM Score</span>
                  <strong>0.998 (Indistinguishable)</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Fingerprint Silhouette</span>
                  <strong>Invariant Contour</strong>
                </div>
                <div className={styles.cardRow}>
                  <span>Air-Gapped Execution</span>
                  <strong>Zero Network Telemetry</strong>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

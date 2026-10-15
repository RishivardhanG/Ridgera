"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS } from "@/content/chapters";
import { useRidgeStore } from "@/experience/state/store";
import { SplitWords } from "./SplitWords";
import styles from "./ChapterOverlay.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function ChapterOverlay() {
  const containerRef = useRef<HTMLDivElement>(null);

  const currentChapter = useRidgeStore((s) => s.chapter);
  const prevChapterRef = useRef<number>(-1);

  useGSAP(
    () => {
      const cur = currentChapter;
      const prev = prevChapterRef.current;
      prevChapterRef.current = cur;

      const panes = gsap.utils.toArray<HTMLElement>(`.${styles.chapterPane}`);
      if (panes.length === 0) return;

      panes.forEach((pane, idx) => {
        const words = pane.querySelectorAll(`.${styles.wordInner}`);
        const subline = pane.querySelector(`.${styles.subline}`);

        if (idx === cur) {
          // Active chapter: strictly exclusive display, animate in
          gsap.killTweensOf([pane, words, subline]);
          pane.style.display = "flex";

          const isScrollDown = prev === -1 || cur >= prev;
          const startY = isScrollDown ? 105 : -105;

          gsap.fromTo(
            pane,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.45, ease: "power3.out" }
          );

          gsap.fromTo(
            words,
            { yPercent: startY },
            { yPercent: 0, stagger: 0.01, duration: 0.5, ease: "power4.out" }
          );

          if (subline) {
            gsap.fromTo(
              subline,
              { opacity: 0, y: isScrollDown ? 16 : -16 },
              { opacity: 1, y: 0, duration: 0.45, delay: 0.06, ease: "power3.out" }
            );
          }
        } else if (idx === prev && prev !== -1) {
          // Previously active chapter: exit cleanly then hide display
          gsap.killTweensOf([pane, words, subline]);
          const isScrollDown = cur > prev;
          const exitY = isScrollDown ? -105 : 105;

          gsap.to(words, {
            yPercent: exitY,
            stagger: 0.006,
            duration: 0.32,
            ease: "power3.in",
          });

          if (subline) {
            gsap.to(subline, {
              opacity: 0,
              y: isScrollDown ? -12 : 12,
              duration: 0.28,
              ease: "power3.in",
            });
          }

          gsap.to(pane, {
            autoAlpha: 0,
            duration: 0.32,
            ease: "power3.in",
            onComplete: () => {
              pane.style.display = "none";
            },
          });
        } else {
          // All other inactive chapters: immediately hide with zero display
          gsap.killTweensOf([pane, words, subline]);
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
        const layoutClass =
          ch.layout === "left"
            ? styles.left
            : ch.layout === "right"
            ? styles.right
            : ch.layout === "bottom-center"
            ? styles.bottomCenter
            : styles.hero;

        return (
          <div
            key={ch.id}
            className={`${styles.chapterPane} ${layoutClass}`}
            id={`chapter-pane-${idx}`}
          >
            {idx === 0 ? (
              <h1 className={styles.headline}>
                <SplitWords text={ch.headline} innerClassName={styles.wordInner} />
              </h1>
            ) : (
              <h2 className={styles.headline}>
                <SplitWords text={ch.headline} innerClassName={styles.wordInner} />
              </h2>
            )}
            <p className={styles.subline}>{ch.subline}</p>
          </div>
        );
      })}
    </div>
  );
}

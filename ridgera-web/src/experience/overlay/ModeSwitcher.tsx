"use client";

import React, { useEffect, useRef, useState, useLayoutEffect, useCallback } from "react";
import { MODES, ModeId } from "@/content/modes";
import { useRidgeStore } from "@/experience/state/store";
import styles from "./ModeSwitcher.module.css";

export function ModeSwitcher() {
  const currentMode = useRidgeStore((s) => s.mode);
  const setMode = useRidgeStore((s) => s.setMode);
  const chapter = useRidgeStore((s) => s.chapter);

  const isVisible = chapter >= 5;

  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumbRect, setThumbRect] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const activeIndex = MODES.findIndex((m) => m.id === currentMode);
  const activeMode = MODES[activeIndex >= 0 ? activeIndex : 0];

  const updateThumb = useCallback(() => {
    const el = buttonRefs.current[activeIndex];
    if (el) {
      setThumbRect({
        left: el.offsetLeft,
        width: el.offsetWidth,
      });
    }
  }, [activeIndex]);

  useLayoutEffect(() => {
    updateThumb();
  }, [updateThumb]);

  useEffect(() => {
    window.addEventListener("resize", updateThumb);
    return () => window.removeEventListener("resize", updateThumb);
  }, [updateThumb]);

  const handleSelect = (id: ModeId) => {
    setMode(id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("mode", id);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let targetIndex = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      targetIndex = (index + 1) % MODES.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      targetIndex = (index - 1 + MODES.length) % MODES.length;
    }

    if (targetIndex !== -1) {
      e.preventDefault();
      const targetMode = MODES[targetIndex];
      handleSelect(targetMode.id);
      buttonRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <nav
      className={`${styles.wrapper} ${isVisible ? styles.visible : styles.hidden}`}
      aria-hidden={!isVisible}
      inert={!isVisible ? true : undefined}
      aria-label="Fingerprint defense mode switcher"
    >
      <div className={styles.capsule} role="radiogroup" aria-label="Defense Modes">
        <div
          className={styles.thumb}
          style={{
            transform: `translateX(${thumbRect.left}px)`,
            width: `${thumbRect.width}px`,
          }}
        />

        {MODES.map((mode, idx) => {
          const isSelected = mode.id === currentMode;
          return (
            <button
              key={mode.id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className={`${styles.button} ${isSelected ? styles.buttonActive : ""}`}
              onClick={() => handleSelect(mode.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              {mode.label}
            </button>
          );
        })}
      </div>

      <div className={styles.caption} aria-live="polite">
        {activeMode.caption}
      </div>
    </nav>
  );
}

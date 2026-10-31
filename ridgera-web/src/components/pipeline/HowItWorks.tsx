"use client";

import React from "react";
import styles from "./HowItWorks.module.css";

const STEPS = [
  {
    step: "01",
    title: "Skin & Hand Detection",
    desc: "Isolates hand geometry and distal phalanx regions in images using dual-space YCrCb and HSV skin segmentation with adaptive illumination compensation.",
    tag: "OpenCV Segmentor // Adaptive OTSU",
  },
  {
    step: "02",
    title: "Ridge Field Orientation",
    desc: "Calculates local ridge flow angles θ(x,y) and carrier frequency f₀ using gradient-squared covariance tensors to map the natural dermal topography.",
    tag: "AM-FM Carrier Tensor // 500 DPI",
  },
  {
    step: "03",
    title: "Phase-Field Scrambling",
    desc: "Injects synthetic Poisson minutiae vortices via complex analytic signal W(z) = A(z)e^{iΦ(z)}, rerouting ridge flow so automated AFIS extractors find null vectors.",
    tag: "W(z) Analytic Perturbation",
  },
  {
    step: "04",
    title: "Zero-Drift Reconstruction",
    desc: "Applies multi-scale Poisson boundary blending with epidermal pore anchoring, ensuring 0.00 px contour shift and perfectly natural human skin appearance.",
    tag: "Poisson Seamless Blend // Δx = 0.00 px",
  },
];

export function HowItWorks() {
  return (
    <section id="pipeline" className={styles.section} aria-label="How Ridgera Works">
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.badge}>MATHEMATICAL PIPELINE</div>
          <h2 className={styles.title}>How Ridgera Cloaks Fingerprints</h2>
          <p className={styles.subtitle}>
            A four-stage local computer vision architecture that eliminates biometric recovery without relying on heavy blur, pixelation, or visual corruption.
          </p>
        </div>

        <div className={styles.grid}>
          {STEPS.map((s) => (
            <div key={s.step} className={styles.card}>
              <div className={styles.stepNum}>{s.step} // STAGE</div>
              <h3 className={styles.cardTitle}>{s.title}</h3>
              <p className={styles.cardDesc}>{s.desc}</p>
              <div className={styles.techTag}>{s.tag}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

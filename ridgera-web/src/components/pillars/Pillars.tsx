import React from "react";
import styles from "./Pillars.module.css";

const PILLARS = [
  {
    num: "01 / ADAPTIVE CAM",
    title: "Sensor Field Effect",
    desc: "Profiles your webcam's noise floor and optical sharpness in real-time. Dynamically scales the synthesized ridges so they blend seamlessly without looking like an out-of-place 4K sticker on a 1080p camera."
  },
  {
    num: "02 / AESTHETICS",
    title: "Dermal Inpainting",
    desc: "Replaces muddy pixel smudges with clean, beauty-grade skin smoothing and gentle procedural whorls derived from 2,900+ contactless reference prints."
  },
  {
    num: "03 / PRECISION",
    title: "3D Thumb Vector Gating",
    desc: "Dual-angle opposition tracking accurately secures thumbs-up and side gestures while cleanly rejecting the thumb when folded across the palm."
  }
];

export function Pillars() {
  return (
    <section className={styles.section} id="about" aria-label="Key Pillars">
      <div className={styles.grid}>
        {PILLARS.map((p, idx) => (
          <div key={idx} className={styles.card}>
            <div className={styles.num}>{p.num}</div>
            <h3 className={styles.title}>{p.title}</h3>
            <p className={styles.desc}>{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

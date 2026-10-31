"use client";

import React, { useState } from "react";
import styles from "./ThreatMatrix.module.css";

interface ThreatCardData {
  id: string;
  tag: string;
  title: string;
  distance: string;
  resolution: string;
  exposure: string;
  description: string;
  image: string;
  telemetryLog: string[];
}

const THREATS: ThreatCardData[] = [
  {
    id: "social",
    tag: "VECTOR 01 // SOCIAL MEDIA SCRAPERS",
    title: "High-Resolution Selfies & Feed Harvesting",
    distance: "0.5 – 3.0 m",
    resolution: "48–108 Megapixels",
    exposure: "Critical",
    description:
      "Automated web crawlers systematically ingest public social media uploads. When users raise a peace sign or gesture toward the lens, deep neural models isolate finger pads and extract minutiae points without physical contact.",
    image: "/assets/editorial_selfie.jpg",
    telemetryLog: [
      "Target isolated: Distal phalanx (Index & Middle)",
      "Luminance gradient extraction: 98.4% SNR",
      "Minutiae constellation cataloged: 38 points",
      "Cryptographic hash synthesized: [EXPOSED]",
    ],
  },
  {
    id: "telephoto",
    tag: "VECTOR 02 // LONG-RANGE OPTICS",
    title: "Press Photo Calls & VIP Telephoto Lenses",
    distance: "15 – 35 m",
    resolution: "800mm F/5.6 Telephoto",
    exposure: "High",
    description:
      "At political summits and press conferences, telephoto lenses with optical stabilization capture politicians and executives waving to crowds. Dermal ridges are extracted cleanly from over 20 meters away under sunlight.",
    image: "/assets/threat_telephoto.jpg",
    telemetryLog: [
      "Optical zoom engaged: 800mm focal equivalent",
      "Distance sensor: 22.4 meters line-of-sight",
      "Sub-pixel deconvolution applied",
      "AFIS template successfully synthesized",
    ],
  },
  {
    id: "transit",
    tag: "VECTOR 03 // CONTACTLESS TRANSIT",
    title: "Overhead 4K Transit & Turnstile Cams",
    distance: "1.0 – 2.5 m",
    resolution: "4K 60FPS Infrared",
    exposure: "Passive",
    description:
      "Modern contactless transport terminals utilize high-speed infrared cameras to authenticate commuters. Unshielded hands passing through turnstiles are passively cataloged and cross-referenced with national databases.",
    image: "/assets/threat_transit.jpg",
    telemetryLog: [
      "Infrared strobe burst: 850nm active illumination",
      "Motion vector compensation: 1.4 m/s transit velocity",
      "Palmar friction ridge mapped",
      "Central database sync: 0.24ms response",
    ],
  },
];

export function ThreatMatrix() {
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);

  const toggleSimulation = (id: string) => {
    setActiveSimulation((prev) => (prev === id ? null : id));
  };

  return (
    <section id="threat-matrix" className={styles.section} aria-label="Threat Simulation Matrix">
      <div className={styles.container}>
        {/* Module Header */}
        <header className={styles.header}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            <span className={styles.badgeText}>SURVEILLANCE EXPOSURE TAXONOMY</span>
          </div>
          <h2 className={styles.title}>
            Three Vectors of <span className={styles.titleHighlight}>Biometric Theft</span>
          </h2>
          <p className={styles.lead}>
            Biometric identity theft no longer requires physical latent prints lifted from glass.
            Modern optical surveillance harvests your friction ridges straight out of thin air.
          </p>
        </header>

        {/* 3-Card Interactive Grid */}
        <div className={styles.grid}>
          {THREATS.map((threat) => {
            const isSimulating = activeSimulation === threat.id;

            return (
              <div
                key={threat.id}
                className={`${styles.card} ${isSimulating ? styles.cardActive : ""}`}
              >
                {/* Visual Imagery Box */}
                <div className={styles.cardImageWrapper}>
                  <img
                    src={threat.image}
                    alt={threat.title}
                    className={styles.cardImg}
                  />

                  {/* Threat HUD Overlay */}
                  <div className={styles.imageOverlay}>
                    <span className={styles.exposureTag}>{threat.exposure} Risk</span>
                    <span className={styles.distanceTag}>{threat.distance}</span>
                  </div>

                  {/* Active Simulation Scan Lines */}
                  {isSimulating && (
                    <div className={styles.simScannerLayer}>
                      <div className={styles.simScanLine} />
                      <div className={styles.simReticle} />
                    </div>
                  )}
                </div>

                {/* Card Content Body */}
                <div className={styles.cardBody}>
                  <div className={styles.cardTag}>{threat.tag}</div>
                  <h3 className={styles.cardTitle}>{threat.title}</h3>
                  <p className={styles.cardDesc}>{threat.description}</p>

                  {/* Optical Hardware Specs */}
                  <div className={styles.specsRow}>
                    <div className={styles.specItem}>
                      <span className={styles.specLabel}>Resolution</span>
                      <span className={styles.specVal}>{threat.resolution}</span>
                    </div>
                    <div className={styles.specItem}>
                      <span className={styles.specLabel}>Vulnerability Range</span>
                      <span className={styles.specVal}>{threat.distance}</span>
                    </div>
                  </div>

                  {/* Interactive Attack Simulator Button */}
                  <button
                    type="button"
                    className={`${styles.simBtn} ${isSimulating ? styles.simBtnActive : ""}`}
                    onClick={() => toggleSimulation(threat.id)}
                  >
                    {isSimulating ? "■ Stop Attack Simulation" : "▶ Simulate Optical Capture"}
                  </button>

                  {/* Live Simulation Console Terminal */}
                  {isSimulating && (
                    <div className={styles.simConsole}>
                      <div className={styles.simConsoleHeader}>
                        <span className={styles.consoleDot} />
                        ATTACK PIPELINE TELEMETRY
                      </div>
                      <div className={styles.simConsoleBody}>
                        {threat.telemetryLog.map((log, index) => (
                          <div key={index} className={styles.logLine}>
                            <span className={styles.logPrompt}>&gt;</span> {log}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

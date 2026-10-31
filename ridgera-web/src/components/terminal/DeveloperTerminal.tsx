"use client";

import React, { useState } from "react";
import styles from "./DeveloperTerminal.module.css";

const CODE_EXAMPLES = {
  cli: `# 1. Install Ridgera biometric defense suite
pip install ridgera

# 2. Defend a high-resolution selfie with zero boundary drift
python -m ridgera protect-image \\
  --input portrait.jpg \\
  --strategy stealth \\
  --carrier-rotation 28 \\
  --output protected_portrait.png

# 3. Stream 30+ FPS real-time protection over live camera feeds
python -m ridgera stream --device 0 --strategy stealth`,

  python: `from ridgera.pipeline import RidgeraPipeline
from ridgera.defense import AestheticStealthDefense
import cv2

# Initialize zero-telemetry local defense pipeline
pipeline = RidgeraPipeline(
    strategy=AestheticStealthDefense(
        carrier_lambda=1.0 / 24.0,  # Match human dermal ridge frequency
        minutiae_charge_balance=True,
        reinflate_amplitude=True
    ),
    device="cuda"  # Zero cloud transmission; runs 100% locally
)

# Process high-resolution frame
frame = cv2.imread("contactless_capture.jpg")
result = pipeline.process_frame(frame)

print(f"Protection active: {result.finger_count} fingers sanitized.")
print(f"AFIS Extraction resistance: {result.attenuation_pct:.2f}%")
cv2.imwrite("sanitized_output.png", result.sanitized_image)`,

  cpp: `#include <ridgera/pipeline.hpp>
#include <opencv2/opencv.hpp>

int main(int argc, char** argv) {
    // Ultra-low latency C++ / CUDA engine
    ridgera::PipelineConfig config;
    config.strategy = ridgera::Strategy::AestheticStealth;
    config.preserve_skin_pores = true;
    config.max_boundary_drift_px = 0.0f;

    ridgera::FrictionRidgeEngine engine(config);
    cv::Mat frame = cv::imread("high_res_photo.png");

    ridgera::DefenseResult result = engine.neutralize(frame);
    cv::imwrite("defended_output.png", result.output_frame);
    return 0;
}`,
};

const EXECUTION_LOGS = [
  "[+] Ridgera v2.4 initialized. Device: NVIDIA RTX (CUDA 12.2)",
  "[+] Ingested frame: portrait.jpg (4032x3024 RGB24)",
  "[+] 3D Landmark Locator: 2 distal phalanges detected (Index: 0.992, Middle: 0.988)",
  "[+] Mapped friction ridge bounding ROI: [x: 1840, y: 1220, w: 412, h: 580]",
  "[+] Synthesizing AM-FM complex phase tensor W(z)...",
  "[+] Poisson singularity constellation balanced: 36 poles (charge sum: 0)",
  "[+] Amplitude re-inflation applied. Boundary drift: 0.000 px.",
  "[+] Defense completed in 0.74 ms.",
  "[✓] Output saved: protected_portrait.png (AFIS Match: 0.00% // Rejected)",
];

export function DeveloperTerminal() {
  const [activeTab, setActiveTab] = useState<"cli" | "python" | "cpp">("cli");
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [simLogs, setSimLogs] = useState<string[]>([]);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(CODE_EXAMPLES[activeTab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const runSimulation = () => {
    if (isRunning) return;
    setIsRunning(true);
    setSimLogs([]);

    EXECUTION_LOGS.forEach((log, index) => {
      setTimeout(() => {
        setSimLogs((prev) => [...prev, log]);
        if (index === EXECUTION_LOGS.length - 1) {
          setIsRunning(false);
        }
      }, (index + 1) * 220);
    });
  };

  return (
    <section id="terminal" className={styles.section} aria-label="Developer Terminal Section">
      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            <span className={styles.badgeText}>DEVELOPER SDK &amp; INTEGRATION</span>
          </div>
          <h2 className={styles.title}>
            Zero-Telemetry <span className={styles.titleHighlight}>Air-Gapped SDK</span>
          </h2>
          <p className={styles.lead}>
            Integrate Ridgera into image processing servers, social media client apps, and surveillance countermeasures.
            Zero cloud calls, zero network dependencies, 100% deterministic local math.
          </p>
        </header>

        {/* Terminal Chrome Window */}
        <div className={styles.terminalWindow}>
          {/* Top Window Bar */}
          <div className={styles.windowBar}>
            <div className={styles.windowControls}>
              <span className={styles.dotRed} />
              <span className={styles.dotYellow} />
              <span className={styles.dotGreen} />
            </div>

            <div className={styles.tabList}>
              <button
                type="button"
                className={`${styles.tabItem} ${activeTab === "cli" ? styles.activeTabItem : ""}`}
                onClick={() => setActiveTab("cli")}
              >
                CLI (Bash)
              </button>
              <button
                type="button"
                className={`${styles.tabItem} ${activeTab === "python" ? styles.activeTabItem : ""}`}
                onClick={() => setActiveTab("python")}
              >
                Python SDK
              </button>
              <button
                type="button"
                className={`${styles.tabItem} ${activeTab === "cpp" ? styles.activeTabItem : ""}`}
                onClick={() => setActiveTab("cpp")}
              >
                OpenCV C++
              </button>
            </div>

            <div className={styles.windowActions}>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={handleCopy}
              >
                {copied ? "✓ Copied" : "Copy Snippet"}
              </button>
            </div>
          </div>

          {/* Code Viewer */}
          <div className={styles.codeBody}>
            <pre className={styles.codePre}>
              <code>{CODE_EXAMPLES[activeTab]}</code>
            </pre>
          </div>

          {/* Live Execution Bar & Output */}
          <div className={styles.runBar}>
            <div className={styles.runBarInfo}>
              <span className={styles.envTag}>ENV: LOCAL CPU / CUDA 12</span>
              <span className={styles.latTag}>LATENCY: &lt; 0.8 MS</span>
            </div>
            <button
              type="button"
              className={`${styles.runBtn} ${isRunning ? styles.runBtnRunning : ""}`}
              onClick={runSimulation}
              disabled={isRunning}
            >
              {isRunning ? "Running Defense Pipeline..." : "▶ Test Run Defense Pipeline"}
            </button>
          </div>

          {/* Simulated Console Output */}
          {simLogs.length > 0 && (
            <div className={styles.simConsole}>
              <div className={styles.simConsoleHeader}>
                <span className={styles.promptArrow}>$</span> ridgera protect --input portrait.jpg --strategy stealth
              </div>
              <div className={styles.simLogContainer}>
                {simLogs.map((log, idx) => (
                  <div key={idx} className={styles.simLogItem}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

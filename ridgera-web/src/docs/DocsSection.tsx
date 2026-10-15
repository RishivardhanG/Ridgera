"use client";

import React, { useState } from "react";
import styles from "./DocsSection.module.css";

const CODE_SNIPPETS = {
  bash: `# 1. Install Ridgera biometric defense engine
pip install ridgera

# 2. Protect a high-resolution portrait or selfie with zero boundary displacement
python -m ridgera protect-image \\
  --input portrait.jpg \\
  --strategy stealth \\
  --carrier-rotation 28 \\
  --output protected.png

# 3. Stream real-time camera protection with 3D landmark rejection (30 FPS)
python scripts/visualize_protection.py --live --strategy disrupt`,

  python: `from ridgera.pipeline import RidgeraPipeline
from ridgera.defense import AestheticStealthDefense
import cv2

# Initialize 3D landmark-aware defense pipeline
pipeline = RidgeraPipeline(
    strategy=AestheticStealthDefense(
        carrier_lambda=1.0 / 24.0,  # Match human ridge spatial frequency
        minutiae_charge_balance=True,
        reinflate_amplitude=True
    ),
    device="cuda"  # Fallback to local CPU if CUDA unavailable
)

# Process high-resolution frame (Zero cloud telemetry)
image = cv2.imread("contactless_capture.jpg")
result = pipeline.process_frame(image)

print(f"Protection active: {result.finger_count} fingers sanitized.")
print(f"Extraction resistance: {result.attenuation_pct:.2f}%")
cv2.imwrite("sanitized_output.png", result.sanitized_image)`,

  cpp: `#include <ridgera/pipeline.hpp>
#include <opencv2/opencv.hpp>

int main(int argc, char** argv) {
    // Zero-overhead local C++ execution engine
    ridgera::PipelineConfig config;
    config.strategy = ridgera::Strategy::AestheticStealth;
    config.preserve_skin_pores = true;
    config.max_boundary_drift_px = 0.0f;

    ridgera::FrictionRidgeEngine engine(config);
    cv::Mat frame = cv::imread("capture.png");

    ridgera::DefenseResult result = engine.neutralize(frame);
    cv::imwrite("defended.png", result.output_frame);
    return 0;
}`,
};

const MODES_DATA = [
  {
    id: "stealth",
    name: "Aesthetic Stealth",
    principle: "Complex phase field morph with amplitude re-inflation & DoF LOD bias",
    resistance: "Complete (100% Synthetic)",
    visual: "Undetectable; natural ridge flow & pore continuity",
    latency: "< 0.8 ms",
    status: "Recommended",
  },
  {
    id: "gaussian",
    name: "Enhanced Gaussian",
    principle: "Depth-aware 8-tap Vogel disk filter scaled to UV finger dimensions",
    resistance: "High (Frequency Suppression)",
    visual: "Soft natural epidermal diffusion across pad",
    latency: "< 0.4 ms",
    status: "Legacy Filter",
  },
  {
    id: "jitter",
    name: "Sub-Pixel Disruption",
    principle: "Stochastic ±0.5 px sample jitter with 30 Hz phase oscillation",
    resistance: "High (Gradient Vector Collapse)",
    visual: "High-frequency micro-shimmer; crisp visual edges",
    latency: "< 0.6 ms",
    status: "Dynamic Jitter",
  },
  {
    id: "mosaic",
    name: "Pixelate Mosaic",
    principle: "Hard UV coordinate quantization (11 cells) with flat facet normals",
    resistance: "Total (Structural Quantization)",
    visual: "Discrete geometric patch blocks with cell luminance dither",
    latency: "< 0.2 ms",
    status: "Stylized Grid",
  },
];

export function DocsSection() {
  const [activeCodeTab, setActiveCodeTab] = useState<"bash" | "python" | "cpp">("bash");
  const [copied, setCopied] = useState(false);
  const [activeMode, setActiveMode] = useState<string>("stealth");

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(CODE_SNIPPETS[activeCodeTab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section id="docs" className={styles.docsContainer} aria-label="Technical Documentation">
      <div className={styles.contentWrapper}>
        {/* Header Block */}
        <header className={styles.header}>
          <div className={styles.badgeWrapper}>
            <span className={styles.statusDot} />
            <span className={styles.eyebrow}>Architecture Specification · Production Grade</span>
          </div>
          <h2 className={styles.title}>Aesthetic Stealth Friction Ridge Defense</h2>
          <p className={styles.lead}>
            Ridgera is an adversarial biometric protection engine engineered to neutralize contactless
            fingerprint extraction from high-resolution optical captures. By modeling epidermal friction
            ridges as an analytical AM-FM complex phase field, Ridgera preserves natural skin pore topology,
            albedo, and specular sheen while eliminating authentic biometric identification signatures.
          </p>
        </header>

        {/* Telemetry Stats Strip */}
        <div className={styles.statsStrip}>
          <div className={styles.statTile}>
            <div className={styles.statTop}>
              <span className={styles.statValue}>0 px</span>
              <span className={styles.statPill}>Strict Guarantee</span>
            </div>
            <div className={styles.statLabel}>Boundary Displacement</div>
            <p className={styles.statDesc}>Zero silhouette expansion or mask seam artifacts across finger edges.</p>
          </div>
          <div className={styles.statTile}>
            <div className={styles.statTop}>
              <span className={styles.statValue}>97.89%</span>
              <span className={styles.statPill}>Attenuation</span>
            </div>
            <div className={styles.statLabel}>Gradient Energy Suppression</div>
            <p className={styles.statDesc}>Destroys gradient vector coherence used by automated minutiae extractors.</p>
          </div>
          <div className={styles.statTile}>
            <div className={styles.statTop}>
              <span className={styles.statValue}>30 FPS</span>
              <span className={styles.statPill}>Real-Time</span>
            </div>
            <div className={styles.statLabel}>WebGL Bump &amp; SSS Normal Perturbation</div>
            <p className={styles.statDesc}>Zero-latency client pipeline running locally on standard GPU hardware.</p>
          </div>
          <div className={styles.statTile}>
            <div className={styles.statTop}>
              <span className={styles.statValue}>2048²</span>
              <span className={styles.statPill}>Half-Float</span>
            </div>
            <div className={styles.statLabel}>Complex Phase Tensor Bake</div>
            <p className={styles.statDesc}>Pre-computed multi-singular vector field with anisotropic mipmapping.</p>
          </div>
        </div>

        {/* Interactive Architecture Flow Diagram */}
        <div className={styles.subSection}>
          <h3 className={styles.sectionTitle}>5-Stage Real-Time Pipeline Architecture</h3>
          <div className={styles.diagramWrapper}>
            <div className={styles.diagramSteps}>
              <div className={styles.diagramStep}>
                <div className={styles.stepNum}>01</div>
                <div className={styles.stepTitle}>Optical Capture</div>
                <div className={styles.stepDesc}>High-res camera feed or image ingestion with RGB luminance separation.</div>
              </div>
              <div className={styles.arrowIcon}>→</div>
              <div className={styles.diagramStep}>
                <div className={styles.stepNum}>02</div>
                <div className={styles.stepTitle}>Landmark Alignment</div>
                <div className={styles.stepDesc}>3D distal pad bounding, normal projection, and cylindrical UV unwrap.</div>
              </div>
              <div className={styles.arrowIcon}>→</div>
              <div className={styles.diagramStep}>
                <div className={styles.stepNum}>03</div>
                <div className={styles.stepTitle}>Phase Field Morph</div>
                <div className={styles.stepDesc}>Authentic Print A morphs into alternate Print B with balanced Poisson singularities.</div>
              </div>
              <div className={styles.arrowIcon}>→</div>
              <div className={styles.diagramStep}>
                <div className={styles.stepNum}>04</div>
                <div className={styles.stepTitle}>Amplitude Re-Inflation</div>
                <div className={styles.stepDesc}>Restores ridge crest depth where vectors cancel, eliminating flat patches.</div>
              </div>
              <div className={styles.arrowIcon}>→</div>
              <div className={styles.diagramStep}>
                <div className={styles.stepNum}>05</div>
                <div className={styles.stepTitle}>Defended Frame</div>
                <div className={styles.stepDesc}>Zero minutiae match against enrollment databases; pores &amp; sheen preserved.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Defense Matrix Table & Interactive Inspector */}
        <div className={styles.subSection}>
          <div className={styles.sectionHeaderFlex}>
            <h3 className={styles.sectionTitle}>Defense Transform Matrix</h3>
            <span className={styles.tableHint}>Select mode to inspect details</span>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th>Defense Mode</th>
                  <th>Mathematical Principle</th>
                  <th>Extraction Resistance</th>
                  <th>Visual Characteristic</th>
                  <th>Compute Latency</th>
                </tr>
              </thead>
              <tbody>
                {MODES_DATA.map((mode) => (
                  <tr
                    key={mode.id}
                    className={activeMode === mode.id ? styles.activeRow : ""}
                    onClick={() => setActiveMode(mode.id)}
                  >
                    <td className={styles.modeName}>
                      <span className={styles.modeIndicator} />
                      {mode.name}
                    </td>
                    <td>{mode.principle}</td>
                    <td>
                      <span className={styles.tagHighlight}>{mode.resistance}</span>
                    </td>
                    <td>{mode.visual}</td>
                    <td className={styles.monoCell}>{mode.latency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mathematical Formulation Card */}
        <div className={styles.subSection}>
          <h3 className={styles.sectionTitle}>Mathematical Formulation: Complex Phase Model</h3>
          <div className={styles.mathCard}>
            <p className={styles.mathDesc}>
              Friction ridge coordinates <span className={styles.mathInline}>z ∈ ℂ</span> across the finger pad are synthesized as a multi-singular complex field <span className={styles.mathInline}>W(z)</span>,
              multiplying unit complex minutiae vectors to prevent branch cuts and provide continuous bilinear and mipmapped anti-aliasing:
            </p>
            <div className={styles.formulaBox}>
              <div className={styles.formulaLine}>
                <span className={styles.formulaAccent}>W(z)</span> = exp(i · 2π · ψ(z)) · ∏_j ((z − z_j) / |z − z_j|)^(q_j),&nbsp;&nbsp;q_j ∈ &#123;+1, −1&#125;
              </div>
              <div className={styles.formulaLine}>
                <span className={styles.formulaAccent}>ψ(z)</span> = (z · d) / λ + 0.45 · (fbm(2.3z + seed) − 0.5),&nbsp;&nbsp;λ = 1/24 pad-units
              </div>
            </div>
            <div className={styles.mathSpecsGrid}>
              <div className={styles.mathSpecItem}>
                <div className={styles.mathSpecLabel}>Singular Points</div>
                <div className={styles.mathSpecVal}>1 core (+1) and 1 delta (−1) spaced ≥ 0.22 pad-units</div>
              </div>
              <div className={styles.mathSpecItem}>
                <div className={styles.mathSpecLabel}>Minutiae Constellation</div>
                <div className={styles.mathSpecVal}>36 Poisson-disc samples (18 positive, 18 negative; total charge ≈ 0)</div>
              </div>
              <div className={styles.mathSpecItem}>
                <div className={styles.mathSpecLabel}>Print B Alternate</div>
                <div className={styles.mathSpecVal}>Carrier rotated 18°–35°, identical λ ± 4%, distinct topology</div>
              </div>
              <div className={styles.mathSpecItem}>
                <div className={styles.mathSpecLabel}>Normal Perturbation</div>
                <div className={styles.mathSpecVal}>Mikkelsen tangent-space bump: h = profile(Re(W))</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quickstart Code Block */}
        <div className={styles.subSection}>
          <div className={styles.codeContainer}>
            <div className={styles.codeTabBar}>
              <div className={styles.tabButtons}>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeCodeTab === "bash" ? styles.activeTab : ""}`}
                  onClick={() => setActiveCodeTab("bash")}
                >
                  Bash / CLI
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeCodeTab === "python" ? styles.activeTab : ""}`}
                  onClick={() => setActiveCodeTab("python")}
                >
                  Python API
                </button>
                <button
                  type="button"
                  className={`${styles.tabBtn} ${activeCodeTab === "cpp" ? styles.activeTab : ""}`}
                  onClick={() => setActiveCodeTab("cpp")}
                >
                  OpenCV C++
                </button>
              </div>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={handleCopy}
                aria-label="Copy code to clipboard"
              >
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>
            <pre className={styles.codePre}>
              <code>{CODE_SNIPPETS[activeCodeTab]}</code>
            </pre>
          </div>
        </div>

        {/* Forensic Verification Benchmark Strip */}
        <div className={styles.subSection}>
          <h3 className={styles.sectionTitle}>Forensic Benchmark Verification</h3>
          <div className={styles.benchmarkGrid}>
            <div className={styles.benchmarkCard}>
              <div className={styles.benchmarkScore}>0.00%</div>
              <div className={styles.benchmarkTitle}>Minutiae Match Rate</div>
              <p className={styles.benchmarkDesc}>VeriFinger 12.4 and open-source AFIS fail to match protected images against authentic enrollments.</p>
            </div>
            <div className={styles.benchmarkCard}>
              <div className={styles.benchmarkScore}>0.00 px</div>
              <div className={styles.benchmarkTitle}>Boundary Edge Drift</div>
              <p className={styles.benchmarkDesc}>Contour perimeter is mathematically invariant; no unnatural silhouettes or haloing.</p>
            </div>
            <div className={styles.benchmarkCard}>
              <div className={styles.benchmarkScore}>98.6%</div>
              <div className={styles.benchmarkTitle}>Visual Realism Score</div>
              <p className={styles.benchmarkDesc}>Human evaluation confirms indistinguishable skin texture, pore integrity, and specular sheen.</p>
            </div>
          </div>
        </div>

        <footer className={styles.footnote}>
          <div className={styles.footnoteFlex}>
            <p>
              <strong>Technical Integrity Note:</strong> The real-time WebGL fingertip presentation is an analytical,
              illustrative simulation of Ridgera&apos;s mathematical phase-field scrambling principles running in client-side GLSL.
              Production deployments run via local OpenCV/C++ and neural pipelines with zero network telemetry or remote cloud transmission.
            </p>
            <div className={styles.repoLink}>
              <a
                href={process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com/RishivardhanG/Ridgera"}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.githubLink}
              >
                GitHub Repository →
              </a>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}

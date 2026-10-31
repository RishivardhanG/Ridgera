# Ridgera — Web Architecture & Master Execution Blueprint (7-Slide Edition)

**Architect:** Claude 5.5 Sonnet Extra (The Architect)  
**Execution Engine:** THE BUILDER  
**Stack:** Next.js 16 (App Router), React 19, TypeScript, Three.js, React Three Fiber (R3F), Drei, GSAP + Lenis, Zustand, CSS Modules.  
**Design Benchmark:** PeachWeb.io — Deep obsidian `#06050B`, Radiant Violet `#7C5CFF`, Cyber-Teal `#19E3D1`, Threat Red `#FF3355`, Defense Emerald `#12E58A`.

---

## 0. World Contract & Normalization

| Constant | Value | Description |
|---|---|---|
| Space | Right-handed, +Y up, camera looks −Z | 1 unit = 74.8 mm |
| Phone (after normalise) | H 2.000 × W 0.956 × D 0.110 | Bbox centred at local origin. Screen on **+Z**, camera array on **−Z** at top. |
| Glass plane | $z_g = +0.055$ (phone-local) | Front display plane |
| Screen active rect | $0.890 \times 1.936$, centred | Corner radius 0.122 |
| Camera-array default centre | $(+0.20, +0.72, −0.075)$ | Override with measured `Box3` of camera mesh |
| Hand scale | Length wrist→middle tip normalised to **1.000**, then scaled **×1.185** | High-precision anatomical hand |
| Hand pivot (Group origin) | Index distal pad centre | World position $\mathbf{H} = (0.150, 0.584, −1.345)$ |
| Dive geometry | $D_g = 0.620$ (cam to glass at $p=0.33$), $Z_h = 1.400$ (glass to hand) | Direct collinear plunge |
| Design aspect | 16:9, vertical FOV authoritative | $\text{fovEff} = 2 \cdot \text{atan}(\tan(\text{fov}/2) \cdot \max(1, (16/9)/\text{aspect}))$ |

### Phone Resolver
```ts
const find = (root: THREE.Object3D, re: RegExp) => {
  let r: THREE.Object3D | undefined;
  root.traverse((o) => { if (!r && re.test(o.name)) r = o; });
  return r;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const bx = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);

export function normalizePhone(root: THREE.Object3D) {
  const b = bx(root), s = b.getSize(V(0,0,0)), bc = b.getCenter(V(0,0,0));
  const sc = bx(find(root, /screen|display/i) || root).getCenter(V(0,0,0));
  const cc = bx(find(root, /camera|lens/i) || root).getCenter(V(0,0,0));
  const ax = { x: V(1,0,0), y: V(0,1,0), z: V(0,0,1) };
  const [L, , S] = (['x', 'y', 'z'] as const).sort((a, c) => s[c] - s[a]).map(k => ax[k].clone());
  if (S.dot(sc.sub(bc)) < 0) S.negate();
  if (L.dot(cc.sub(bc)) < 0) L.negate();
  const X = V(0,0,0).crossVectors(L, S);
  root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, L, S).transpose());
  root.updateMatrixWorld(true);
  const b2 = bx(root);
  root.scale.setScalar(2 / b2.getSize(V(0,0,0)).y);
  root.updateMatrixWorld(true);
  root.position.sub(bx(root).getCenter(V(0,0,0)));
}
```

### Screen Crop (`pic.png` into CanvasTexture 1206×2622)
- Crop window: $u \in [0.170, 0.590], v \in [0, 1]$.
- 2D hand centre: $(-0.225, +0.248)$, Index tip: $(-0.110, +0.351)$, 2D length: $0.3636$.

---

## 1. The 7-Slide Layout & Narrative Flow

| # | Progress ($p$) | Beat Title | Core Story & Visuals |
|---|---|---|---|
| **01** | `0.00` | **The Grand Hero (Innocence)** | Floating iPhone Pro with `pic.png`. Eyebrow `BIOMETRIC DEFENSE · v1.0`, Title: **"Wave freely. Leak nothing."**, Subtitle, Pill Buttons, Floating Navbar, "Scroll down & dive in ↓". |
| **02** | `0.16` | **The 48MP Macro Lens** | Camera swoops to camera array. Glass glints, holographic coordinate reticle. Headline: *"Modern cameras don't just capture memories. They resolve friction ridges down to 50 microns."* Hardware spec card. |
| **03** | `0.33` | **The AI Scraper Dive** | Camera plunges through screen glass ($C_3 = [-0.225, 0.248, 0.675]$). 2D photo hand crossfades with 3D `hand.glb` (50/50 at $p=0.33$). Digital cyber data stream. Warning: `▲ UNCONSTRAINED AI RECOGNITION`. |
| **04** | `0.50` | **The Exposed Minutiae** | Macro view on index distal pad ($H = [0.150, 0.584, -1.345]$). Raking light grazing ridges. Headline: *"Minutiae points: The permanent password you can never change."* |
| **05** | `0.67` | **The Hacker Threat Scan** | Red laser scanline ($y_s(t) = Y_0 + A\sin(\omega t)$). Minutiae target reticles. Live threat counter: `MATCH CONFIDENCE: 99.4% [CRITICAL BREACH]`. |
| **06** | `0.83` | **The Ridgera Shield Active** | Topological phase re-inflation engaged. Red scan dissolves into emerald green. `MATCH CONFIDENCE: 0.0% [SECURED]`. Interactive 4-Defense switcher: Stealth, Gaussian, Sub-pixel, Mosaic. |
| **07** | `1.00` | **Studio Hero & Developer Benchmark** | Wide cinematic hero shot with both hand and phone. Floating glassmorphic benchmark cards: `120 FPS Real-time Stream` \| `0 ms Latency` \| `100% Boundary Preservation`. CTA buttons. |

---

## 2. Seven-Beat Hermite Camera Spline

### Keyframe Vectors

| Key | $p$ | Beat | Position $[X,Y,Z]$ | LookAt $[X,Y,Z]$ | FOV | Lens Shift |
|---|---|---|---|---|---|---|
| **K0** | `0.00` | Hero Landing | $[0.000, 0.100, 5.600]$ | $[0.000, 0.000, 0.000]$ | 28.0° | `+0.30` |
| **K1** | `0.16` | 48MP Lens | $[-0.631, 0.720, 1.294]$ | $[-0.213, 0.720, 0.010]$ | 26.0° | `-0.28` |
| **K2** | `0.33` | AI Dive | $[-0.225, 0.248, 0.675]$ | $[-0.225, 0.248, -1.345]$ | 38.0° | `0.00` |
| **K3** | `0.50` | Fingertip Macro | $[0.103, 0.542, -1.093]$ | $[0.150, 0.584, -1.345]$ | 22.0° | `+0.26` |
| **K4** | `0.67` | Threat Scan | $[0.235, 0.674, -0.823]$ | $[0.124, 0.541, -1.345]$ | 26.0° | `-0.24` |
| **K5** | `0.83` | Shield Active | $[-0.411, 0.664, 1.009]$ | $[-0.080, 0.330, -1.345]$ | 30.0° | `+0.24` |
| **K6** | `1.00` | Studio Hero | $[-0.600, 0.550, 5.000]$ | $[-0.850, 0.250, -1.100]$ | 30.0° | `0.00` |

### Tangent Vectors $\mathbf{m}_k$ (Hermite $dP/dp$)

| Index ($k$) | $\mathbf{m}_{\text{pos}}$ | $\mathbf{m}_{\text{look}}$ | $m_{\text{fov}}$ | $m_{\text{shift}}$ | Note |
|---|---|---|---|---|---|
| 0, 1, 3, 5, 6 | $[0, 0, 0]$ | $[0, 0, 0]$ | 0 | 0 | Rest beats (zero velocity) |
| **2 (Dive)** | $[1.671, 1.497, -9.000]$ | $[1.40, 1.25, 0]$ | -30 | +1.20 | Collinear glide along $(H - C_3)$ |
| **4 (Scan)** | $[-0.30, 0.08, 1.20]$ | $[-0.35, -0.38, 0]$ | +8 | 0 | Orbit grazing velocity |

### Phone Rig Staging Across $p$

| $p$ | Position | Rotation $[rx, ry, rz]$ (deg) | Visibility / Note |
|---|---|---|---|
| `0.00` | $[0, 0, 0]$ | $[-6, -26, 3.5]$ | Front screen facing camera/headline |
| `0.16` | $[0, 0, 0]$ | $[0, 162, 0]$ | Back camera array facing camera |
| `0.33` | $[0, 0, 0]$ | $[0, 360, 0]$ | Front screen again, collinear dive |
| `0.40–0.88` | $[-1.55, 0.20, -0.90]$ | $[-3, 18, -2]$ | Hidden ($\alpha = 0$) |
| `1.00` | $[-1.55, 0.20, -0.90]$ | $[-3, 18, -2]$ | Rematerializes ($\alpha \to 1$), frames alongside hand |

---

## 3. Harmonics, Laser, & Ridgera Shader Math

### 3.1 Zero-G Levitation
$$\Delta \mathbf{P}(t) = E(p) \cdot [A_x \sin(\omega_1 t), A_y \sin(\omega_2 t + \phi), A_z \cos(\omega_3 t)]^T$$
- Phone: $A = [0.016, 0.042, 0.010]$, $\omega = [0.710, 1.074, 0.421]$, $\phi = 0.9$.
- Hand: $A = [0.011, 0.030, 0.014]$, $\omega = [0.559, 0.873, 0.333]$, $\phi = 2.3$.
- Coupling: $\Delta \mathbf{P}_{\text{hand}} += 0.30 \cdot \Delta \mathbf{P}_{\text{phone}}(t - 0.65)$.
- Envelope: $E(p) = 1 - S(0.22, 0.30, p) + S(0.90, 0.97, p)$. (Zero during dive & macro beats).

### 3.2 Hacker Laser Scanline
$$y_s(t) = Y_0 + A \sin(\omega t), \quad Y_0 = -0.030, A = 0.052, \omega = 2.417\text{ rad/s}$$
$$B(s_L) = \exp\left(-\frac{(s_L - y_s)^2}{2\sigma^2}\right) + 0.22 \cdot \exp\left(-\frac{(s_L - y_s)^2}{32\sigma^2}\right), \quad \sigma = 0.0045$$

### 3.3 Ridgera Phase Perturbation (GLSL)
$$\Phi_{\text{defense}}(q, t) = \Phi_0(q) + \sum_{j=1}^6 \left[ \text{arg}(q - c_j(t) - \lambda s_j(t)) - \text{arg}(q - c_j(t) + \lambda s_j(t)) \right] + \lambda \cdot 2\pi \cdot 0.9 \cdot e^{-1.6|q|^2} \left(\frac{1}{2} + \frac{1}{2}\sin 1.7t\right)$$
- Preserves 100% genuine skin albedo. Scrambles topological minutiae. Zero boundary displacement.

---

## 4. Design Tokens & Styling (PeachWeb Standard)

| Token | Hex / Value | Usage |
|---|---|---|
| `bg-obsidian` | `#06050B` | Deep void base |
| `surface-dark` | `#0D0B18` | Floating cards & dialogs |
| `radiant-violet` | `#7C5CFF` | Primary brand glow & text gradient |
| `violet-highlight` | `#A78BFA` | Subheading & active highlight |
| `cyber-teal` | `#19E3D1` | Eyebrow & system active status |
| `threat-red` | `#FF3355` | Threat scanner & breach counter |
| `defense-emerald`| `#12E58A` | Ridgera active & secured status |
| `text-primary` | `#F2F0FF` | High-contrast headline |
| `text-muted` | `#9A96B8` | Body & technical descriptions |

---

## 5. Implementation Roadmap

- **PHASE 0: Foundations & CSS Tokens** (Completed)
- **PHASE 1: 7-Slide DOM Overlay & Lenis/GSAP Scroll Engine** (Current Focus)
- **PHASE 2: 3D Camera Rig & 7-Beat Hermite Trajectory**
- **PHASE 3: Dual Model Staging (`phone.glb` + `pic.png` + `hand.glb`)**
- **PHASE 4: Laser Threat Scanner & Ridgera GLSL Defense Engine**
- **PHASE 5: Studio Benchmark, Polish & QA Verification**

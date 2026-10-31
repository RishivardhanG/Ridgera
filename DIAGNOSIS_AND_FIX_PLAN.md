# Ridgera — Visual Diagnosis & Comprehensive Fix Plan

**Date:** 2026-10-19  
**Objective:** Deliver an exact match to the user's reference video and PeachWeb aesthetic. Eliminate visual noise ("stars"), achieve seamless narrative zoom transitions: **Phone $\to$ Photo $\to$ Fingerprint $\to$ Shield $\to$ Studio**.

---

## 1. Identified Issues & Root Causes

### Issue 1: "What are these stars its not soo good man" (RGB Noise Points)
- **Root Cause:** `DataStream.tsx` instantiated 4,000 random floating points in a 3D bounding box between $Z = -1.6$ and $0.1$. When PostFX chromatic aberration and bloom ran, these 4,000 points became thousands of glaring red/green/blue "stars" that cluttered the viewport and ruined the clean PeachWeb aesthetic.
- **Fix:** Removed `<DataStream />` completely from `Scene.tsx`. The reference video does NOT have random particle starfields; it uses clean, smooth, dark obsidian space (`#04060A`) with focused 3D models and cyber HUD reticles.

### Issue 2: Narrative Zoom Flow ("Simply just zoom into phone and then pic will come then zoom into fingerprint")
- **User Directive:** "Simply just zoom into phone and then pic will come then zoom into fingerprint don't do much over just simple and super your just confusion soo much its easy"
- **Root Cause of Confusion:**
  1. The camera previously zoomed straight into the phone center/chest at $(0, 0.05, 0)$, while the person's waving hand in `screen_face.png` was on the left at $(-0.225, 0.248)$.
  2. The 3D hand then appeared abruptly at $(0, 0, 0)$, creating a disconnected, jarring jump.
- **Collinear Fix:**
  1. **Hero ($p = 0.00 - 0.18$):** Phone glides from right side to center. Front screen displays `screen_face.png` (smiling man waving).
  2. **Picture Zoom ($p = 0.18 - 0.32$):** Phone centers and camera pushes forward ($Z = 2.10 \to 1.30$). Photo fills the screen cleanly.
  3. **Collinear Shift to Waving Hand ($p = 0.32 - 0.44$):** Phone smoothly shifts $[0.0, 0.0, 0.0] \to [+0.225, -0.248, 0.0]$, aligning the photo's waving index fingertip directly to world origin $(0, 0, 0)$.
  4. **Seamless Fingerprint Transition ($p = 0.40 - 0.48$):** Phone fades out ($1 \to 0$) as 3D Hand model crossfades in ($0 \to 1$) right at $(0, 0, 0)$. The viewer's eye follows the waving hand in the photo straight into the 3D index fingertip pad without any jump.
  5. **Macro Hand Chapters ($p = 0.46 - 0.88$):** Phone is strictly hidden (`totalAlpha = 0.0`, `pos = [0, 0, -20.0]`).
  6. **Studio Hero ($p \ge 0.88$):** Phone re-enters on the right side ($X = 0.90$) while hand frames the left side ($X = -0.38$).

### Issue 3: Jagged Sawtooth Seam on Index Pad
- **Root Cause:** In `hand.glb`, the 6 primitives were cut along raw triangle edges in 3D modeling. Mesh 5 (the index pad) had a bright emissive material applied while Meshes 0–4 had skin material. Because the emissive map was active right up to the polygon borders, a jagged sawtooth geometric edge was visible across the finger.
- **Fix:** Created `public/textures/whorl_feathered.png` using Node.js `sharp` with an exact radial cosine feather mask centered at $(U = 0.384, V = 0.731)$. Emissive intensity smoothly tapers to 0 well before the polygon boundary, so the glowing fingerprint ridges naturally float within the skin with zero hard edges or sawtooth seams.

### Issue 4: Phone Overlap during Macro Beats
- **Root Cause:** Phone visibility channel in `trajectory.ts` did not clamp cleanly when scrolling into later beats.
- **Fix:** In `trajectory.ts`, `chassisAlpha` and `screenAlpha` are strictly set to `0.0` for all $p \in [0.46, 0.88]$, and phone position is parked at $Z = -20.0$. Phone strictly re-enters only for $p \ge 0.88$ (Studio Hero beat).

---

## 2. Completed Action Items

1. [x] Remove `<DataStream />` from `Scene.tsx` — zero RGB noise points.
2. [x] Single clean phone model `phone_single.glb` with baked `screen_face.png` (smiling man waving on left).
3. [x] Calibrate `trajectory.ts` for collinear zoom: Phone $\to$ Screen $\to$ Waving Hand $\to$ Index Fingerprint.
4. [x] Create `public/textures/whorl_feathered.png` with radial falloff to eliminate jagged polygonal seams.
5. [x] Update `HandModel.tsx` with feathered whorl texture, matching skin roughness (0.52), and upright -24° finger orientation.
6. [x] Align `LaserScanner.tsx` red sweep line to 66° perpendicular angle matching the finger orientation.
7. [x] Update `CyberHUD.tsx` so AI detection brackets track the phone's collinear motion.
8. [x] Verify `npm run build` passes Turbopack and TypeScript with 0 errors.
9. [x] Verify `pytest tests/` passes all 55 tests.

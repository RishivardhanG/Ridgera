# Ridgera — User Interactive Evaluation Checklist

**Tester:** Rishivardhan G (Project Owner)  
**Phase:** Phase 3 — Empirical Evaluation & Benchmarking (Task T6 / T6.1)  
**Web Console URL:** [http://127.0.0.1:8765/web/index.html](http://127.0.0.1:8765/web/index.html)  
**Date:** October 13, 2026  

---

## How to Use This Checklist

Open this file in your editor or markdown viewer. As you test each item below in your browser or terminal, replace `[ ]` with `[x]` and write your personal notes under **Observations**.

---

### Part 1: Live Webcam Evaluation

- [ ] **1.1 Fingertip Coordinate Alignment (Webcam Mode)**
  - **Action:** Open [http://127.0.0.1:8765/web/index.html](http://127.0.0.1:8765/web/index.html), stay on the **"Live Camera"** tab, and show your open hand facing the camera.
  - **What to check:** The Gaussian blur and cyan indicator circles render **directly over your fingertips**, not on the wall, curtains, or off to the side.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **1.2 Dual-Anchor Full Capsule Coverage**
  - **Action:** Hold your hand steady and inspect each finger closely.
  - **What to check:** Both the upper apex (the very tip) and the lower contact pad (volar cushion) are obscured with zero gap in between.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **1.3 3D Palmar Orientation & Back-of-Hand Rejection**
  - **Action:** Turn your hand around so the **back of your hand (knuckles and fingernails)** faces the camera.
  - **What to check:** **No blur** is applied to your fingernails or knuckles. Turn the palm back forward: blur immediately re-engages over the finger pads.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **1.4 Motion & Real-Time Tracking Speed**
  - **Action:** Move your hand around the frame at moderate and fast speeds.
  - **What to check:** FPS reads smoothly (~30+ FPS) and blur stays attached to moving fingers.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Part 2: Still Image Processing Evaluation

- [ ] **2.1 Web Studio Still Image Upload & Drag-and-Drop**
  - **Action:** Click the **"Still Image"** tab in the web console and drag-and-drop a photo with a visible hand (or click "Choose or drop an image").
  - **What to check:** The photo displays immediately with fingertips automatically detected and protected.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **2.2 Live Disruption / Blur Slider Adjustment**
  - **Action:** In the "Still Image" tab, adjust the **Strength** slider (e.g. from 0.35px up to 1.25px) and change the method dropdown (`Gaussian Blur`, `Ridge Disruption`, `Pixelate Mosaic`).
  - **What to check:** The canvas updates in real time without having to reload the image.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **2.3 Image Download**
  - **Action:** Click **"Download Image"**.
  - **What to check:** A clean PNG file downloads (`ridgera-protected-<timestamp>.png`) containing the protected fingertips.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **2.4 CLI Still Image Protection**
  - **Action:** Open your terminal and run:
    ```powershell
    python -m ridgera protect-image --input local_test_output/real_hand_verified.jpg --output local_test_output/my_cli_protected.png --strategy blur
    ```
  - **What to check:** Command exits with code 0 and logs `Successfully processed image`. The output file exists and the original image is completely unchanged.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Part 3: Video File Processing Evaluation

- [ ] **3.1 Web Studio Video Drag-and-Drop & Playback**
  - **Action:** Click the **"Video Sequence"** tab and drop a short MP4 or WebM video file. Click **"Play"**.
  - **What to check:** Video plays smoothly with fingertips tracked and blurred frame-by-frame.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **3.2 Web Studio Video Export**
  - **Action:** Click **"Pause"** or let the video finish, then click **"Export Video"**.
  - **What to check:** A WebM video file downloads and plays cleanly in your media player without black frames.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **3.3 CLI Video Protection**
  - **Action:** In terminal, run:
    ```powershell
    python -m ridgera protect-video --input tests/sample_hand.mp4 --output local_test_output/my_cli_video.mp4 --strategy blur
    ```
    *(Or pass any test MP4 file on your disk)*
  - **What to check:** Progress bar and average processing FPS are printed. Output video is generated.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Part 4: Privacy & Boundary Integrity Checks

- [ ] **4.1 Zero Boundary Distortion (Crisp Silhouette)**
  - **Action:** Inspect the outer edges of the fingers in downloaded snapshots.
  - **What to check:** The outer silhouette against the room background is crisp and sharp (zero smudge or smear bleeding into the background).
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

- [ ] **4.2 Zero Network Telemetry (100% Client-Side Privacy)**
  - **Action:** Press F12 in your browser, switch to the **Network** tab, filter by `Fetch/XHR`. Use camera, upload an image, and export a video.
  - **What to check:** Exactly **0 requests** are sent to any external server. All processing runs locally in browser memory.
  - **Result:** [ PASS / FAIL ]
  - **Observations:** 

---

### Final User Sign-Off

- **Overall User Verdict:** [ ACCEPTED / NEEDS ADJUSTMENT ]
- **Comments / Follow-ups for Phase 4:**

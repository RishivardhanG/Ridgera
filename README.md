# Ridgera

Protecting biometric privacy in everyday photographs and videos.

## Project Objective

Ridgera aims to protect biometric privacy by preventing fingerprint pattern extraction from publicly shared photos and videos of hands. It provides a way to protect visible fingerprint details while preserving the natural appearance, original resolution and visual quality of the media, without noticeable blur or pixelation.

---

## Main Features

- **Upload Photos & Videos:** Upload hand photographs and videos for biometric protection.
- **Live Browser Camera Access:** Live camera access through the web browser with real-time fingerprint protection.
- **Fingerprint Region Detection:** Detect fingerprint-bearing regions on fingers.
- **Pattern Modification:** Scramble or modify fingerprint patterns to prevent biometric data extraction.
- **Natural Finger Appearance:** Preserve natural finger appearance without noticeable blur or pixelation.
- **Original Resolution & Quality:** Maintain original image resolution and visual quality.
- **Download Protected Media:** Download protected images and videos.
- **Secure File Processing:** Secure file processing with minimal data storage directly in browser memory.
- **Fast & Lightweight:** Fast and lightweight processing through a simple web interface.

---

## How Ridgera Works

1. **Input:** Upload hand photographs and videos, or enable live camera access through your web browser.
2. **Detection:** Locate visible hands and detect fingerprint-bearing regions on fingers and thumbs locally in browser memory.
3. **Protection:** Scramble or adaptively modify exposed fingerprint patterns using Aesthetic Stealth (Camera-Adaptive), Sub-Pixel Disruption, Gaussian Blur, or Pixelate Mosaic while preserving surrounding image quality and resolution.
4. **Download:** Review results interactively and download protected images (`PNG`) or videos (`WEBM`) directly to your device.

---

## Project Structure

```text
Ridgera/
├── web/
│   ├── index.html          # Ridgera web application & Protection Studio UI
│   └── logo/               # Brand mark and wordmark assets
├── src/ridgera/            # Core Python package (detection, protection, I/O)
├── scripts/                # Local launcher & visualization utilities
├── tests/                  # Automated test suite
├── vercel.json             # Vercel static deployment configuration (serves web/)
├── .vercelignore           # Excludes non-web files during Vercel deployment
├── pyproject.toml
└── requirements.txt
```

---

## Running Locally

### Launch Web Studio

```bash
python scripts/launch_web_console.py
```

Or open `web/index.html` over any local HTTP server (for browser camera permissions on `localhost`).

### Python Environment & Tests

```bash
git clone https://github.com/RishivardhanG/Ridgera.git
cd Ridgera

python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux / macOS: source .venv/bin/activate

pip install -r requirements.txt
pip install -e .

pytest tests/ -q
```

---

## Hosting on Vercel

This repository is pre-configured for static hosting on Vercel via [vercel.json](vercel.json) (`outputDirectory: "web"`):

1. Push the repository to GitHub.
2. Import the repository into Vercel with default root directory settings.
3. Vercel automatically publishes `web/index.html` at `/` and `web/logo/*` at `/logo/*` with HTTPS enabled for browser camera access.

---

## Authors

Co-created by **Rishivardhan G** and **Daiwik Meesala**. See [AUTHORS.md](AUTHORS.md) for details.

## License

**MIT License** — see [LICENSE](LICENSE) for full terms.

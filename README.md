# Portfolio — Nour Mohamed (3D Coming Soon)

A lightweight, zero-build static 3D **Coming Soon** page built with **Three.js** and modular vanilla JavaScript.

## What's Inside

- **Left Plinth (`01 // PROJECTS`)** — Dropped from above with 3D bounce & stacking physics:
  - **Carkaroo 3D Digital Twin & Hardware**: Exact 2-layer emerald-green 4WD Roo AGV, BW20-12F Wi-Fi MCU, L298N Dual H-Bridge, LM2596S 5V Buck, TT Motor + Chevron Wheel, and Engineer Briefcase ported directly from [`noureldinGM/Carkaroo`](https://github.com/noureldinGM/Carkaroo).
  - **Smart Checkpoints 3D Logo**: Extruded directly from the official 3-node directed graph SVG (`smartcheckpoints.xyz`).
  - **Zij (`زيج`) 3D Seal**: Extruded directly from the official Kufic-Arabic monogram SVG mounted on a midnight-brass astrolabe medallion (`zij.watch`).
- **Right Plinth (`02 // HONORS`)** — Custom 3D award sculptures dropped from above:
  - **Yale Science & Engineering Association (YSEA)** — ISEF 2025 Special Award
  - **2nd Place — ASREN e-AGE26 Hackathon** — Bibliotheca Alexandrina (Team Traverse)
  - **UNDP & Egypt Innovators Support Fund (ISF)** — Innovation & Talent Offers
  - **Global Nominee — NASA International Space Apps Challenge 2026** — Zij

## Easy to Run

No `npm install` or build step required:

```bash
# Option 1: Instant zero-dependency Node server
npm start

# Option 2: Open index.html directly in any browser
```

## Project Structure

```
├── index.html                    # Static entry page
├── scripts/dev-server.mjs        # Zero-dependency local dev server
├── vercel.json                   # Vercel static hosting headers
├── assets/logos/                 # Official SVG marks (Carkaroo, Smart Checkpoints, Zij)
├── vendor/three.min.js           # Offline vendored Three.js
├── css/styles.css                # Studio layout, monumental COMING SOON typography & UI
└── js/
    ├── data/showcaseData.js      # Project & award metadata + drop coordinates
    ├── models/
    │   ├── carkarooModels.js     # Exact 3D Roo car & hardware from Carkaroo
    │   ├── logoModels.js         # Extruded 3D Smart Checkpoints & Zij logos
    │   └── awardModels.js        # Custom 3D trophy models for all 4 honors
    ├── physics/dropPhysics.js    # 3D drop, bounce, stacking & click-impulse physics
    └── main.js                   # Three.js studio scene, camera views & inspection
```

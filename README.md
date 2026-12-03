# کارگاهِ کامپیوترِ پارسا (Parsa PC Explorer)

An interactive Persian (RTL) 3D computer-science book and hardware laboratory built with **React 18**, **Vite 5**, **Three.js / React Three Fiber**, and **Web Audio API**.

It features a 468-piece interactive 3D gaming PC model (`public/parsa_gaming_pc.glb`) with exploded views, X-ray in-case fly-ins, 10 chapters, 8 interactive engineering labs, 5 hands-on missions, instant `⌘K` / `Ctrl+K` search, and dark/light workshop themes.

## Prerequisites

- **Node.js** 18+ and **npm** 9+

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## Available Scripts

- `npm run dev` — Start the local Vite development server with hot reload (port `5173`)
- `npm run build` — Build an optimized production bundle into `dist/`
- `npm run preview` — Preview the production build locally

## Project Structure

```text
parsa-pc-explorer/
├── index.html                  # RTL HTML shell, Vazirmatn & JetBrains Mono fonts, FOUC-safe theme script
├── vite.config.js              # Vite + React plugin configuration
├── package.json                # Dependencies & scripts
├── public/
│   ├── parsa_gaming_pc.glb     # 468-piece 3D PC model (can be imported/edited in Blender)
│   └── illustrations/          # 15 unified chapter illustrations
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # 10-chapter interactive book, thread rail, sidebar & 3D playground drawer
    ├── styles.css              # Dark obsidian workshop & light archival parchment themes
    ├── data/
    │   ├── courseMeta.js       # Chapters, missions, search glossary, localStorage persistence
    │   └── pcEducationData.js  # Hardware part specs, camera view presets & subpart callouts
    └── components/
        ├── PCScene3D.jsx       # Three.js / R3F 3D stage (exploded, 5x2 grid, isolated, X-ray in-case)
        ├── HardwareActivity.jsx# Reusable 3D inspection card with controls & WebGL error boundary
        ├── ExpandableImage.jsx # Full-width figure with native <dialog closedby="any"> lightbox
        ├── SearchModal.jsx     # Native <dialog> instant Persian concept search (Cmd/Ctrl+K)
        ├── BackgroundPixels.jsx# Subtle ambient pixel canvas backdrop
        └── labs/               # 8 interactive CS & hardware engineering labs + capstone
            ├── BinaryPixelStudio.jsx
            ├── LogicCpuLab.jsx
            ├── ThermalPhysicsLab.jsx
            ├── MemoryRaceLab.jsx
            ├── GpuPixelCanvasLab.jsx
            ├── SoundWaveSynthesizer.jsx
            ├── InternetPacketLab.jsx
            ├── CableWorkbenchMission.jsx
            └── DoctorPcCapstone.jsx
```

## Notes for Exploring & Editing

- **3D Model**: `public/parsa_gaming_pc.glb` is self-contained (all PBR textures packed inside) and can be imported directly into Blender (`File -> Import -> glTF 2.0`), edited, and re-exported.
- **Zero backend required**: Progress (visited chapters & completed missions) is stored locally in `localStorage`.

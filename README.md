# MNEMOS — The Visual Second Brain 🌌🏛️

> *"Giving the inside of your brain a space you can actually see."*

[![Status](https://img.shields.io/badge/Status-v1.0.0%20(MVP%20Released)-emerald.svg)]()
[![License](https://img.shields.io/badge/License-MIT-green.svg)]()
[![Engine](https://img.shields.io/badge/3D%20Engine-React%20Three%20Fiber%20%2F%20Three.js-black.svg)]()

**MNEMOS** (named after *Mnemosyne*, the goddess of memory) is a 3D spatial knowledge management system. It bridges the classical **Method of Loci (Memory Palace)** with a modern **Celestial 3D Knowledge Graph** to eliminate the cognitive friction and digital clutter of traditional flat note apps.

---

## 🏛️ The Dual-Plane Architecture

```
                        +Y (Zenith)
                            |
           [Celestial Sphere: Knowledge Constellation]
                  y = +15.0 to +60.0
             Ideas *     * Reflections
                      * Conversations
            * Knowledge Base
     --------------------------------------------------  y = +15.0 (Ceiling Boundary)
                            |
           [Ground Plane: 3D Memory Palace / Studio]
                  y = 0.0 to +12.0
               (Desk, Bookshelf, Plants, WASD Floor)
     --------------------------------------------------  y = 0.0 (Floor)
                            |
                        -Y (Nadir)
```

1. **Ground Plane (The Vinland Nordic Village)**: A spacious, explorable 3D Nordic fjord settlement with **5 enterable buildings** (*Traveler's Home*, *Blacksmith's Forge*, *Mead Longhouse*, *Elder's Library*, and *Runestone Sanctuary*), a central village square, **1st/3rd-person WASD exploration** with full obstacle collision, and a **playable Viking Longship** (`E` to board/disembark, camera-relative `WASD` to sail).
2. **Celestial Plane (Village Sky Constellations)**: Floating above each building under a custom GLSL Aurora Borealis and `5,000`-star `InstancedMesh` sky, knowledge notes shine as Fresnel-shaded stars scaled by connection density.
3. **Local-First + Gemini AI Engine**: Browser PDF/Markdown/text parsing, YouTube & URL ingestion, overlapping semantic chunking, 128-dim local vector cosine search, and AI auto-classification, tagging, and grounded star Q&A (with optional Gemini API key support).

---

## 🛠️ Technology Stack

| Layer | Chosen Technology |
| :--- | :--- |
| **3D Graphics Engine** | Three.js + React Three Fiber (R3F) + `@react-three/drei` + Blender GLB (Draco) |
| **Frontend Framework** | Vite + React 18 + TypeScript + Tailwind CSS v4 + `lucide-react` |
| **State Management** | Zustand (persistent knowledge store + transient 60 FPS spatial state) |
| **Ingestion & Vector Search** | `pdfjs-dist` + Local 128-dim Semantic Chunking & Cosine Vector Engine |
| **AI & Classification** | Local-First NLP + Google Gemini Flash (`gemini-2.5-flash`) |
| **Testing** | Vitest (`23/23` unit tests) |

---

## 📚 Documentation Hub

Comprehensive engineering and product documentation is located in the [`/docs`](docs/) directory:

* 📐 **[High-Level Design & Tech Stack Evaluation (HLD)](docs/architecture/HLD.md)** — Architectural flow diagrams, sequence diagrams, and deep trade-off analysis against competitive tech stacks.
* 📋 **[Documentation Index](docs/README.md)** — Complete repository documentation map and sprint logs.

---

## 🗺️ Sprint Roadmap

- [x] **Sprint 0: Product Discovery & Architecture** *(`v0.1.0`)*
  - [x] High-Level Design (HLD) & Architectural Flow
  - [x] Product Requirements Document (PRD) & Low-Level Design (LLD)
  - [x] Production Branching Strategy & Sprint Timetable
- [x] **Sprint 1: Application Foundation & Knowledge CRUD** *(`v0.2.0`)*
  - [x] Vite + React Three Fiber + Tailwind v4 Scaffolding
  - [x] Persistent Zustand Knowledge Store & Capture/Edit/Delete CRUD
  - [x] YouTube / Blog Source Links, 3D Billboard Pills & Orbital Halo Rings
  - [x] Vitest Unit Suite & Chunked Production Bundle
- [x] **Sprint 2: Vinland Nordic Village, 5 Interiors & Playable Viking Longship** *(`v0.3.0`)*
- [x] **Sprint 3: Village Sky Constellations, Fresnel Shaders & 5,000-Star Sky** *(`v0.4.0`)*
- [x] **Sprint 4: AI Ingestion, Semantic Chunking & Vector Search** *(`v0.5.0`)*
- [x] **Sprint 5: HUD Integration, Chunk Splitting & `v1.0.0` MVP Release** *(`v1.0.0`)*

---

## 📄 License
MIT © 2026 [Aaditya Aanand](https://github.com/Aaditya514)

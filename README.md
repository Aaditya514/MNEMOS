# MNEMOS — The Visual Second Brain 🌌🏛️

> *"Giving the inside of your brain a space you can actually see."*

[![Status](https://img.shields.io/badge/Status-Sprint%200%20(Architecture)-blue.svg)]()
[![License](https://img.shields.io/badge/License-MIT-green.svg)]()
[![Engine](https://img.shields.io/badge/3D%20Engine-React%20Three%20Fiber%20%2F%20Three.js-black.svg)]()
[![AI](https://img.shields.io/badge/AI-Google%20Gemini%20API-orange.svg)]()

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

1. **Ground Plane (The Memory Palace)**: A cozy, interactive 3D virtual room/studio navigable via real-time **WASD** and mouse controls. Furniture and room zones act as physical memory anchors for active projects.
2. **Celestial Plane (The Knowledge Constellation)**: Floating overhead like a galaxy is an interconnected, glowing 3D semantic graph where notes, emails, transcripts, and insights exist as luminous celestial bodies connected by dynamic synaptic threads.
3. **Autonomous Intelligence Engine**: Background AI ingestion workers (powered by Google Gemini) ingest, chunk, embed, and dynamically link knowledge nodes into meaningful clusters without manual tagging.

---

## 🛠️ Technology Stack

| Layer | Chosen Technology |
| :--- | :--- |
| **3D Graphics Engine** | Three.js + React Three Fiber (R3F) + `@react-three/drei` |
| **Frontend Framework** | Vite + React 19 + TypeScript + Tailwind CSS v4 + Radix UI |
| **State Management** | Zustand (with transient updates for 60 FPS WebGL loop) |
| **Vector DB & Storage** | LanceDB / SQLite-vec (100% Local-First Privacy) |
| **AI & Embeddings** | Google Gemini `text-embedding-004` + Gemini 2.0 / 1.5 Flash |

---

## 📚 Documentation Hub

Comprehensive engineering and product documentation is located in the [`/docs`](docs/) directory:

* 📐 **[High-Level Design & Tech Stack Evaluation (HLD)](docs/architecture/HLD.md)** — Architectural flow diagrams, sequence diagrams, and deep trade-off analysis against competitive tech stacks.
* 📋 **[Documentation Index](docs/README.md)** — Complete repository documentation map and sprint logs.

---

## 🗺️ Sprint Roadmap

- [x] **Sprint 0: Product Discovery & Architecture** *(Current)*
  - [x] High-Level Design (HLD) & Architectural Flow
  - [x] Tech Stack Evaluation vs. Alternatives
  - [ ] Low-Level Design (LLD) & Data Contracts
  - [ ] Vite + R3F + Tailwind Skeleton Scaffolding
- [ ] **Sprint 1: Application Foundation & Knowledge CRUD**
- [ ] **Sprint 2: 3D Memory Palace (The Room & WASD Movement)**
- [ ] **Sprint 3: Celestial Knowledge Graph (Glowing 3D Nodes & Synapses)**
- [ ] **Sprint 4: AI Ingestion & Semantic Engine (Gemini Embeddings)**
- [ ] **Sprint 5: HUD Integration & MVP Release**

---

## 📄 License
MIT © 2026 [Aaditya Aanand](https://github.com/Aaditya514)

# PROJECT MNEMOS — VISUAL SECOND BRAIN
## Engineering & Architecture Documentation Hub

Welcome to the documentation repository for **Project MNEMOS (Visual Second Brain)**.

---

### Documentation Suite

| Category | Document | Description |
| :--- | :--- | :--- |
| **Product** | [PRD.md](prd/PRD.md) | **Product Requirements Document, Personas, User Journeys, Acceptance Criteria** |
| **Architecture** | [HLD.md](architecture/HLD.md) | **High-Level Design, System Flow, and Tech Stack Evaluation** |
| **Architecture** | [LLD.md](architecture/LLD.md) | **Low-Level Design, TypeScript Data Contracts, 3D Physics Math, GLSL Shaders** |

---

### Core Architecture Highlights
- **Dual-Plane 3D Spatial Canvas**: A cozy, interactive ground room (WASD + mouse navigation) paired with a celestial knowledge constellation (3D force-directed semantic graph) floating in the sky.
- **Tech Stack Baseline**: Three.js + React Three Fiber (R3F) + Vite + React 19 + Tailwind CSS + Zustand + LanceDB / SQLite-vec + Google Gemini API (`text-embedding-004` & Flash 2.0).
- **Local-First Privacy**: Note contents and SQLite databases reside locally on the user's system; only anonymized text chunks are passed for embedding.
- **60 FPS Rendering Target**: Single draw call rendering via `InstancedMesh`, Frustum Culling, and Octree spatial partitioning.

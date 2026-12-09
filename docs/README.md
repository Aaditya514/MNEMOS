# PROJECT MNEMOS — VISUAL SECOND BRAIN
## Engineering & Architecture Documentation Hub

Welcome to the documentation repository for **Project MNEMOS (Visual Second Brain)**.

---

### Documentation Suite

| Category | Document | Description |
| :--- | :--- | :--- |
| **Sprints & Planning** | [SPRINT_TIMETABLE.md](sprints/SPRINT_TIMETABLE.md) | **Sprint Timetable, Gantt Schedule, Milestones & Acceptance Gates** |
| **Product** | [PRD.md](prd/PRD.md) | **Product Requirements Document, Personas, User Journeys, Acceptance Criteria** |
| **Architecture** | [HLD.md](architecture/HLD.md) | **High-Level Design, System Flow, and Tech Stack Evaluation** |
| **Architecture** | [LLD.md](architecture/LLD.md) | **Low-Level Design, TypeScript Data Contracts, 3D Physics Math, GLSL Shaders** |
| **Process** | [BRANCHING_STRATEGY.md](architecture/BRANCHING_STRATEGY.md) | **Production Branching Strategy, Conventional Commits & Release Protocol** |
| **QA & Verification** | [SPRINT_1_QA.md](qa/SPRINT_1_QA.md) | **Sprint 1 Automated Test & Acceptance Gate Report** |
| **Releases** | [v1.0.0.md](releases/v1.0.0.md) | **Sprint 5 MVP Release Notes: Vinland Nordic Village & AI Search (v1.0.0)** |
| **Releases** | [v0.2.0-sprint-1.md](releases/v0.2.0-sprint-1.md) | **Sprint 1 Release Notes: Foundation & Knowledge CRUD (v0.2.0)** |
| **Releases** | [v0.1.0-sprint-0.md](releases/v0.1.0-sprint-0.md) | **Sprint 0 Release Notes: Architecture Baseline (v0.1.0)** |
| **Releases** | [RELEASE_TEMPLATE.md](releases/RELEASE_TEMPLATE.md) | Mandatory Release Note Template for All Releases |

---

### Core Architecture Highlights
- **Dual-Plane 3D Spatial Canvas**: An explorable Vinland Nordic Village with 5 enterable Blender building interiors and a playable Viking Longship, paired with building-anchored Fresnel sky constellations and a 5,000-star `InstancedMesh` Aurora sky.
- **Tech Stack Baseline**: Three.js + React Three Fiber (R3F) + Vite + React 18 + Tailwind CSS v4 + Zustand + `pdfjs-dist` + Local 128-dim Semantic Vector Engine + optional Google Gemini Flash (`gemini-2.5-flash`).
- **Branching Policy**: `main` (Protected Production) $\leftarrow$ `release/*` $\leftarrow$ `develop` (Integration Trunk) $\leftarrow$ `feat/*`. Every release requires formal release notes.

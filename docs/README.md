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
| **QA & Verification** | [SPRINT_5_QA.md](qa/SPRINT_5_QA.md) | **Sprint 5 QA & `v1.0.0` MVP Acceptance Gate Report** |
| **QA & Verification** | [SPRINT_4_QA.md](qa/SPRINT_4_QA.md) | **Sprint 4 QA Report: AI Ingestion & Vector Search** |
| **QA & Verification** | [SPRINT_3_QA.md](qa/SPRINT_3_QA.md) | **Sprint 3 QA Report: Village Sky Constellations & Shaders** |
| **QA & Verification** | [SPRINT_2_QA.md](qa/SPRINT_2_QA.md) | **Sprint 2 QA Report: Vinland Nordic Village & Longship** |
| **QA & Verification** | [SPRINT_1_QA.md](qa/SPRINT_1_QA.md) | **Sprint 1 Automated Test & Acceptance Gate Report** |
| **Releases** | [v1.0.0.md](releases/v1.0.0.md) | **Sprint 5 MVP Release Notes: Vinland Nordic Village & AI Search (v1.0.0)** |
| **Releases** | [v0.5.0-sprint-4.md](releases/v0.5.0-sprint-4.md) | **Sprint 4 Release Notes: AI Ingestion & Vector Search (v0.5.0)** |
| **Releases** | [v0.4.0-sprint-3.md](releases/v0.4.0-sprint-3.md) | **Sprint 3 Release Notes: Village Sky Constellations & Shaders (v0.4.0)** |
| **Releases** | [v0.3.0-sprint-2.md](releases/v0.3.0-sprint-2.md) | **Sprint 2 Release Notes: Vinland Nordic Village & Longship (v0.3.0)** |
| **Releases** | [v0.2.0-sprint-1.md](releases/v0.2.0-sprint-1.md) | **Sprint 1 Release Notes: Foundation & Knowledge CRUD (v0.2.0)** |
| **Releases** | [v0.1.0-sprint-0.md](releases/v0.1.0-sprint-0.md) | **Sprint 0 Release Notes: Architecture Baseline (v0.1.0)** |
| **Releases** | [RELEASE_TEMPLATE.md](releases/RELEASE_TEMPLATE.md) | Mandatory Release Note Template for All Releases |

---

### Core Architecture Highlights
- **Dual-Plane 3D Spatial Canvas**: An explorable Vinland Nordic Village with 5 enterable Blender building interiors and a playable Viking Longship, paired with building-anchored Fresnel sky constellations and a 5,000-star `InstancedMesh` Aurora sky.
- **Tech Stack Baseline**: Three.js + React Three Fiber (R3F) + Vite + React 18 + Tailwind CSS v4 + Zustand + `pdfjs-dist` + Local 128-dim Semantic Vector Engine + optional Google Gemini Flash (`gemini-2.5-flash`).
- **Branching Policy**: `main` (Protected Production) $\leftarrow$ `release/*` $\leftarrow$ `develop` (Integration Trunk) $\leftarrow$ `feat/*`. Every release requires formal release notes.

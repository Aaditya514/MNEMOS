# SPRINT TIMETABLE & ROADMAP
## PROJECT MNEMOS — VISUAL SECOND BRAIN
**Document ID:** `PLAN-SPRINT-001`  
**Version:** `1.0.0`  
**Status:** `Active Baseline`  
**Last Updated:** `2026-11-29`  
**Sprint Cycle:** 1-Week Cadence (6 Sprints to Production MVP)  

---

## 1. Executive Timeline Overview

```mermaid
gantt
    title Project MNEMOS Sprint Delivery Schedule
    dateFormat  YYYY-MM-DD
    section Sprint 0 (Done)
    Architecture & Scaffolding Baseline     :done, s0, 2026-11-29, 2026-11-29
    section Sprint 1
    Foundation, State & Knowledge CRUD      :active, s1, 2026-11-30, 2026-12-06
    section Sprint 2
    3D Memory Palace & WASD Movement        :s2, 2026-12-07, 2026-12-13
    section Sprint 3
    Celestial Graph & Glowing Shaders       :s3, 2026-12-14, 2026-12-20
    section Sprint 4
    AI Ingestion & Gemini Vector Search     :s4, 2026-12-21, 2026-12-27
    section Sprint 5
    HUD Integration, Polish & v1.0.0 MVP    :s5, 2026-12-28, 2027-01-03
```

---

## 2. Sprint-by-Sprint Timetable & Deliverables Matrix

| Sprint | Timeline | Target Version | Feature Branch | Core Objectives & Deliverables | Acceptance Gate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Sprint 0** | **Day 0** *(Completed)* | `v0.1.0` | `develop` | • HLD, PRD & LLD authored<br>• GitFlow branching model setup<br>• Initial GitHub baseline and tag | Docs verified & pushed |
| **Sprint 1** | **Week 1** | `v0.2.0` | `feat/sprint-1-foundation` | • Vite + React 19 + TypeScript + Tailwind v4<br>• Three.js & React Three Fiber canvas boilerplate<br>• Zustand spatial & knowledge stores<br>• Local SQLite/IndexedDB mock CRUD for nodes | Zero TS errors, basic 3D canvas boots $<1\text{s}$ |
| **Sprint 2** | **Week 2** | `v0.3.0` | `feat/sprint-2-memory-palace` | • 3D Room architecture (Desk, Bookshelf, Record Player, Plants)<br>• First-person WASD movement + mouse look<br>• Floor & wall collision boundaries<br>• Spatial room zone anchors | Smooth WASD movement, zero wall clipping, $\ge 60\text{ FPS}$ |
| **Sprint 3** | **Week 3** | `v0.4.0` | `feat/sprint-3-celestial-graph` | • Floating 3D nodes in celestial sky ($y \ge 15.0$)<br>• Custom Fresnel glowing GLSL node shaders<br>• 4 Taxonomy quadrant colors (Cyan, Gold, Violet, Green)<br>• 3D Force-directed physics relaxation loop<br>• Dynamic glowing synaptic edge links | 5,000 nodes rendered via `InstancedMesh` at $\ge 60\text{ FPS}$ |
| **Sprint 4** | **Week 4** | `v0.5.0` | `feat/sprint-4-ai-ingestion` | • Multi-source parser (Notes, Gmail, Transcripts)<br>• Semantic text chunking engine<br>• Google Gemini `text-embedding-004` (768-dim)<br>• Local LanceDB / Vector store indexing<br>• Gemini Flash auto-tagging & categorization | Chunk-to-embedding pipeline latency $<1.5\text{s}$ per note |
| **Sprint 5** | **Week 5** | `v1.0.0` | `feat/sprint-5-integration-mvp` | • Glassmorphic top HUD search (Semantic + Fuzzy)<br>• Cinematic camera fly-to interpolation ($<600\text{ms}$)<br>• Right-side slide-over detail drawer with AI chat<br>• Bottom category filter pills<br>• End-to-end performance audit & release notes | Full end-to-end user journeys pass, `v1.0.0` tagged |

---

## 3. Daily Sprint Workflow Cadence

For every sprint (Sprints 1 through 5), the engineering execution follows an 8-step cycle:

1. **Sprint Kickoff**: Branch `feat/sprint-X-<name>` from `develop`.
2. **Implementation**: TDD / Component development with conventional commits.
3. **Mid-Sprint Review**: Architecture and visual alignment checkpoint.
4. **Testing & QA**: WebGL frame rate benchmark ($\ge 60\text{ FPS}$) and type checks (`tsc --noEmit`).
5. **PR & Code Review**: Open Pull Request into `develop` with screenshots/demo.
6. **Merge to Develop**: Squash and merge into `develop`.
7. **Release Preparation**: Cut `release/vX.Y.Z` from `develop`, bump version, and author `/docs/releases/vX.Y.Z.md`.
8. **Production Tag**: Merge `release/vX.Y.Z` into `main`, tag `vX.Y.Z`, and back-merge to `develop`.

---

## 4. Post-MVP Horizon (v1.1+ Preview)
* **Spatial Audio**: Ambient room acoustics and directional node resonance.
* **Apple Notes / Obsidian Direct Sync**: Real-time folder watching and bi-directional editing.
* **VR / WebXR Support**: Walk through your visual memory palace in Meta Quest / Apple Vision Pro via WebXR.
* **Multi-Palace Portals**: Create separate 3D rooms for different life domains (Work, Research, Philosophy).

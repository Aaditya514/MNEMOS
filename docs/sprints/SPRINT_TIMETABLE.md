# SPRINT TIMETABLE & ROADMAP
## PROJECT MNEMOS — VISUAL SECOND BRAIN
**Document ID:** `PLAN-SPRINT-001`  
**Version:** `1.1.0`  
**Status:** `Active Baseline`  
**Last Updated:** `2026-11-30`  
**Sprint Model:** 7-Day Sprints (Total 36 Days to Production v1.0.0 MVP)  

---

## 1. Executive Timeline & Total Duration Overview

* **Total Project Duration:** **36 Days** (~5 Weeks)
* **Cadence:** **7 Days per Sprint** (with Day 0 dedicated to Architecture Baseline)
* **Target Production Release:** `v1.0.0` on Day 35/36

```mermaid
gantt
    title Project MNEMOS Sprint Delivery Schedule (36 Days Total)
    dateFormat  YYYY-MM-DD
    axisFormat  Day %j
    section Sprint 0 (1 Day)
    Architecture & Baseline (v0.1.0)       :done, s0, 2026-11-29, 1d
    section Sprint 1 (7 Days)
    Foundation, State & CRUD (v0.2.0)      :active, s1, after s0, 7d
    section Sprint 2 (7 Days)
    3D Memory Palace & WASD (v0.3.0)       :s2, after s1, 7d
    section Sprint 3 (7 Days)
    Celestial Galaxies & Shaders (v0.4.0)  :s3, after s2, 7d
    section Sprint 4 (7 Days)
    AI Ingestion & Vector Search (v0.5.0)  :s4, after s3, 7d
    section Sprint 5 (7 Days)
    HUD Integration & v1.0.0 MVP           :s5, after s4, 7d
```

---

## 2. Sprint Duration & Deliverables Matrix

| Sprint | Duration (Days) | Day Range | Target Version | Feature Branch | Core Objectives & Deliverables | Acceptance Gate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Sprint 0** | **1 Day** | **Day 0** | `v0.1.0` | `develop` | • HLD, PRD & LLD specifications<br>• GitFlow branching model & release template<br>• Initial GitHub repo setup on `main` & `develop` | ✅ Baseline pushed & tagged |
| **Sprint 1** | **7 Days** | **Days 1–7** | `v0.2.0` | `feat/sprint-1-knowledge-crud` | • Vite + React 19 + TypeScript + Tailwind v4<br>• Three.js & React Three Fiber canvas boilerplate<br>• Zustand local persistence & CRUD actions<br>• Instant Capture modal, Drawer edit/delete, & Link support<br>• 3D Billboard badge pills & orbital rings | Zero TS errors, persistent CRUD, canvas boots $<1\text{s}$ |
| **Sprint 2** | **7 Days** | **Days 8–14** | `v0.3.0` | `feat/sprint-2-memory-palace` | • 3D Room architecture (Herringbone floor, glass frames, stairs)<br>• Furniture anchors (Dual-monitor desk, vinyl credenza, bookshelf, plants)<br>• First-person / third-person WASD controls + collision<br>• Ambient studio lighting & warm shadows | Smooth WASD, zero wall clipping, $\ge 60\text{ FPS}$ |
| **Sprint 3** | **7 Days** | **Days 15–21** | `v0.4.0` | `feat/sprint-3-celestial-graph` | • Full 4-Galaxy astronomical layout (Spiral arms & stardust)<br>• Custom Fresnel glowing GLSL star shaders & lens flares<br>• Star magnitude based on connection density<br>• 3D Force-directed physics relaxation loop<br>• Dynamic glowing synaptic edge filaments with pulse waves | 5,000 stars rendered via `InstancedMesh` at $\ge 60\text{ FPS}$ |
| **Sprint 4** | **7 Days** | **Days 22–28** | `v0.5.0` | `feat/sprint-4-ai-ingestion` | • Multi-source parser (Markdown, YouTube URLs, Transcripts)<br>• Semantic text chunking engine<br>• Google Gemini `text-embedding-004` (768-dim)<br>• Local LanceDB / Vector store indexing<br>• Gemini Flash auto-tagging & galactic classification | Ingestion latency $<1.5\text{s}$ per note/link |
| **Sprint 5** | **7 Days** | **Days 29–35** | `v1.0.0` | `feat/sprint-5-integration-mvp` | • Top glassmorphic HUD search (Semantic vector + fuzzy)<br>• Cinematic camera fly-to interpolation ($<600\text{ms}$)<br>• Right-side slide-over detail drawer with contextual AI chat<br>• Bottom category filter pills with live counters<br>• End-to-end performance audit & `v1.0.0` release notes | Full end-to-end user journeys pass, `v1.0.0` tagged |

---

## 3. Internal 7-Day Sprint Cadence

Each 7-day sprint is executed according to this structured internal schedule:

* **Days 1–2 (Architecture & Foundation)**: Branch setup, data contracts, and core engine/component implementation.
* **Days 3–4 (Interactive Features & HUD)**: UI components, user interactions, and visual effects integration.
* **Days 5–6 (Hardening & Edge Cases)**: Performance profiling, 60 FPS WebGL audit, and cross-browser testing.
* **Day 7 (Release Gate & Documentation)**: Pull request review, squash-merge into `develop`, release notes authoring, and version bump.

---

## 4. Post-MVP Horizon (v1.1+ Preview)
* **Spatial Audio**: Ambient room acoustics and directional galactic hum.
* **Apple Notes / Obsidian Direct Sync**: Real-time folder watching and bi-directional editing.
* **VR / WebXR Support**: Walk through your visual memory palace in Meta Quest / Apple Vision Pro via WebXR.
* **Multi-Palace Portals**: Create separate 3D rooms for different life domains (Work, Research, Philosophy).

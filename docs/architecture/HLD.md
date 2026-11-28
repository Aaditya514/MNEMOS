# HIGH-LEVEL DESIGN (HLD) & ARCHITECTURAL SPECIFICATION
## PROJECT COSMOS — VISUAL SECOND BRAIN
**Document ID:** `ARCH-HLD-001`  
**Version:** `1.0.0`  
**Status:** `Approved / Architecture Baseline`  
**Last Updated:** `2026-11-29`  
**Author:** `Lead Systems & Spatial Architect`  

---

## 1. Executive Summary & Architectural Vision

### 1.1 The Paradigm Shift
Traditional personal knowledge management (PKM) systems (Notion, Obsidian, Apple Notes, Roam Research) suffer from the **"flat-screen paradox"**:
- **Cognitive Disconnect**: Human brains evolved for spatial reasoning, memory palaces, and topological landmarks. Text-heavy 2D trees and nested folders create cognitive fatigue.
- **Maintenance Friction**: Manual bi-directional linking and tagging inevitably collapse under the weight of accumulated notes, leading to digital graveyards.
- **Isolation of Modalities**: Transcripts, emails, voice memos, and quick thoughts live in segregated silos without contextual awareness.

**Project Cosmos — Visual Second Brain** reconceptualizes knowledge management by merging:
1. **The Ground Plane (The Spatial Memory Palace)**: An interactive, cozy 3D virtual room/studio navigable in real time via standard WASD and mouse controls. Furniture and zones act as physical memory anchors for active projects.
2. **The Celestial Plane (The 3D Knowledge Constellation)**: Floating overhead like a galaxy is an interconnected, glowing 3D semantic graph where notes, emails, transcripts, and insights exist as luminous celestial bodies connected by dynamic synaptic threads.
3. **The Autonomous Intelligence Layer**: Background AI ingestion workers (powered by Gemini) that ingest, chunk, embed, and dynamically link knowledge nodes into meaningful clusters without manual friction.

---

## 2. System Architecture & High-Level Design (HLD)

The architecture is designed as a **modular, local-first, decoupled spatial web application**.

### 2.1 Complete Architectural Flow Diagram

```mermaid
flowchart TB
    %% External Data Inputs
    subgraph DataSources ["1. Multi-Source Ingestion Layer"]
        DS_Notes["Apple Notes / Markdown"]
        DS_Gmail["Gmail / Email Briefings"]
        DS_Transcripts["Audio/Video Transcripts"]
        DS_Web["Bookmarks / Web Clips"]
    end

    %% Ingestion & AI Processing Pipeline
    subgraph IngestionPipeline ["2. Ingestion & Transformation Pipeline (Worker Tier)"]
        Ingest_Watcher["File Watcher / Webhook Listener"]
        Ingest_Parser["Document Parser & Text Chunker"]
        AI_Embeddings["Gemini Embedding Generator\n(text-embedding-004)"]
        AI_Extractor["Entity & Auto-Taxonomy Extractor\n(Gemini 2.0 Flash)"]
    end

    %% Storage & Vector Tier
    subgraph StorageTier ["3. Local-First Persistence Tier"]
        DB_Vector["Vector Database\n(LanceDB / Embedded Vector Store)"]
        DB_Relational["Relational Store\n(SQLite: Nodes, Edges, Metadata)"]
        Cache_Spatial["Spatial Transform Cache\n(3D Coordinates [x, y, z])"]
    end

    %% Spatial Engine & Graph Computation
    subgraph CoreEngine ["4. Spatial Math & Graph Simulation Tier"]
        Math_Cluster["3D Semantic Clustering Engine\n(UMAP / Celestial Quadrant Mapping)"]
        Math_Force["3D Force-Directed Simulation\n(Barnes-Hut Octree Space)"]
        State_Store["Reactive Spatial State Manager\n(Zustand)"]
    end

    %% Client Presentation Layer
    subgraph ClientTier ["5. Presentation & Spatial Canvas (Client Tier)"]
        subgraph Canvas3D ["Three.js / React Three Fiber Canvas"]
            Scene_World["Ground Plane: 3D Room / Memory Palace\n(WASD First-Person & Collision)"]
            Scene_Sky["Celestial Sky: Knowledge Constellation\n(InstancedMesh Glowing Nodes & LineSegments)"]
            Scene_Camera["Cinematic Spatial Camera Rig\n(Orbit, Fly-To, Frustum Culler)"]
        end
        subgraph HUDOverlay ["Glassmorphic HTML / HUD Overlay"]
            HUD_Search["Top Search Bar\n(Semantic & Fuzzy Search)"]
            HUD_Filters["Bottom Taxonomy Filter Pills\n(Ideas, Reflections, Conversations, KB)"]
            HUD_Drawer["Node Detail & Contextual AI Chat Drawer"]
        end
    end

    %% Data Connections
    DataSources --> Ingest_Watcher
    Ingest_Watcher --> Ingest_Parser
    Ingest_Parser --> AI_Embeddings
    Ingest_Parser --> AI_Extractor

    AI_Embeddings --> DB_Vector
    AI_Extractor --> DB_Relational
    
    DB_Vector --> Math_Cluster
    DB_Relational --> Math_Force
    Math_Cluster --> Math_Force
    Math_Force --> Cache_Spatial
    Cache_Spatial --> State_Store

    State_Store --> Scene_World
    State_Store --> Scene_Sky
    State_Store --> Scene_Camera

    HUD_Search -.->|Query Vector / Filter| State_Store
    HUD_Filters -.->|Toggle Category Visibility| Scene_Sky
    Scene_Sky -.->|On Node Click / Raycast| Scene_Camera
    Scene_Sky -.->|Select Node| HUD_Drawer
```

---

### 2.2 End-to-End Data Ingestion Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User as User / External Ingest
    participant Watcher as Ingestion Worker
    participant Parser as Chunker & Extractor
    participant Gemini as Gemini AI API
    participant VectorDB as Vector DB (LanceDB)
    participant RelDB as Metadata DB (SQLite)
    participant GraphMath as 3D Spatial Engine
    participant Client as React Three Fiber UI

    User->>Watcher: New Note / Transcript / Email added
    Watcher->>Parser: Raw file payload
    Parser->>Parser: Clean, normalize & chunk text
    Parser->>Gemini: Request Embeddings (768-dim) + Auto-Tagging
    Gemini-->>Parser: Vector [768] + Category (Ideas/Reflections/etc.)
    
    Parser->>VectorDB: Upsert Vector embedding & doc chunk
    Parser->>RelDB: Upsert Node record, Source ID, & Metadata
    
    VectorDB->>GraphMath: Fetch k-Nearest Neighbors (k-NN) for cosine similarity
    GraphMath->>GraphMath: Compute semantic edges (similarity > 0.78)
    GraphMath->>RelDB: Persist newly formed Edge links
    
    GraphMath->>GraphMath: Calculate 3D Celestial Coordinates [x, y, z]
    GraphMath-->>Client: Dispatch updated Graph State (Nodes + Edges)
    Client->>Client: InstancedMesh update & Synaptic Pulse Animation
```

---

## 3. Technology Stack Selection & Competitive Trade-Off Analysis

Selecting the right technologies is critical to maintain **60 FPS WebGL rendering**, **local-first privacy**, and **zero-lag spatial search**. Below is our architecture stack alongside rigorous comparative evaluations against competitive alternatives.

---

### 3.1 3D Spatial Graphics & Rendering Engine

| Chosen Stack | Competitive Alternatives Evaluated |
| :--- | :--- |
| **Three.js + React Three Fiber (R3F) + @react-three/drei** | **Babylon.js**, **Unity / Unreal WebGL Export**, **Spline 3D Runtime**, **2D Canvas (Cytoscape / vis.js)** |

#### Why Three.js + React Three Fiber Was Chosen:
1. **Declarative Component Model**: R3F allows 3D scene graphs to be expressed in declarative React components (`<mesh>`, `<instancedMesh>`, `<points>`). This prevents memory leaks and makes complex HUD-to-3D synchronization trivial.
2. **Ecosystem & Performance (`@react-three/drei`)**: Out-of-the-box battle-tested camera controllers (`CameraControls`, `OrbitControls`), GLTF loaders, spatial audio, bloom post-processing, and shaders.
3. **Instanced Rendering Capabilities**: Seamlessly renders 10,000+ glowing nodes with minimal draw calls using `InstancedMesh` and custom vertex/fragment GLSL shaders.

#### Why Competitive Alternatives Were Rejected:
* **vs. Babylon.js**: While Babylon.js has strong native collision, its React integration (`babylonjs-hook`) is fragmented compared to R3F, community shaders are sparser, and declarative UI integration is clunky.
* **vs. Unity / Unreal WebGL**: Heavy runtime bundle (30MB–80MB+ initial load), slow startup time (5–15 seconds), catastrophic DOM integration for text editing, and complete loss of modern web development agility.
* **vs. Spline Runtime**: Spline is exceptional for static 3D illustrations, but completely inadequate for dynamic algorithmic force-directed graph generation, high-frequency vector repositioning, and custom memory management.
* **vs. 2D Graph Libraries (Cytoscape, vis.js, D3)**: Defeats the foundational premise of a spatial memory palace. 2D graphs cannot host an explorable 3D room environment.

---

### 3.2 Frontend Application Framework & UI State

| Chosen Stack | Competitive Alternatives Evaluated |
| :--- | :--- |
| **Vite + React 19 + TypeScript + Tailwind CSS v4 + Radix UI** | **Next.js (App Router)**, **Vue 3 / Nuxt**, **Svelte 5 / SvelteKit** |

#### Why Vite + React Was Chosen:
1. **Uninterrupted 60 FPS Client Render Loop**: Next.js App Router and Server-Side Rendering (SSR) introduce unnecessary complexity and hydration pitfalls when working with WebGL contexts (which are strictly client-side). Vite provides instantaneous HMR, clean client-side asset bundling, and zero SSR hydration mismatch bugs.
2. **Component Ecosystem**: Rich headless UI primitives (Radix UI / Tailwind) provide accessible, glassmorphic HUD overlays, search popovers, and slide-over drawers without fighting 3D canvas events.
3. **TypeScript End-to-End**: Guarantees type safety across vector data contracts, 3D coordinate tuples `[number, number, number]`, and ingestion payloads.

#### Why Competitive Alternatives Were Rejected:
* **vs. Next.js App Router**: Next.js is optimized for content sites and e-commerce with server components. In a canvas-heavy 3D web app, SSR provides near-zero value while increasing build complexity, bundle overhead, and hydration guard hacks (`if (typeof window === 'undefined')`).
* **vs. Svelte / Vue**: Although Svelte 5 and Vue are lightweight, the React Three Fiber ecosystem (`r3f`, `drei`, `react-three-rapier`, `postprocessing`) is orders of magnitude more mature than Threlte or TresJS.

---

### 3.3 State Management (The 3D-to-DOM Bridge)

| Chosen Stack | Competitive Alternatives Evaluated |
| :--- | :--- |
| **Zustand (with transient updates)** | **Redux Toolkit**, **Jotai / Recoil**, **React Context API** |

#### Why Zustand Was Chosen:
1. **Transient Updates Outside React's Render Cycle**: 3D frame loops run at 60–120 FPS (`useFrame`). Updating state via standard React state triggers full component re-renders that destroy framerates. Zustand allows direct state subscription and transient mutations without re-rendering the whole React tree.
2. **Minimal Footprint**: Less than 1KB gzipped with zero boilerplate.
3. **Multi-Store Separation**: Clean separation between `useSpatialStore` (camera position, selected node, hover targets) and `useKnowledgeStore` (raw notes, tags, search queries).

#### Why Competitive Alternatives Were Rejected:
* **vs. React Context API**: Triggers cascading re-renders across all consumers on any state update—instantly causing WebGL frame stutter.
* **vs. Redux Toolkit**: Excessive boilerplate, serialized action overhead, and awkward ergonomics for real-time 60 FPS spatial updates.

---

### 3.4 Vector Database & Local Persistence Layer

| Chosen Stack | Competitive Alternatives Evaluated |
| :--- | :--- |
| **LanceDB (or SQLite + sqlite-vec) — Local-First Embedded** | **Pinecone**, **Milvus / Qdrant (Cloud)**, **Chroma**, **pgvector (Postgres)** |

#### Why LanceDB / Embedded Vector Store Was Chosen:
1. **Local-First & Absolute Privacy**: Personal notes, private emails, and confidential transcripts should not be permanently stored on third-party vector cloud databases. LanceDB runs serverless, directly embedded inside the client or local companion process.
2. **Sub-Millisecond Search**: Built on Apache Arrow, providing lightning-fast Approximate Nearest Neighbor (ANN) searches and columnar storage on local disk or OPFS (Origin Private File System).
3. **Zero DevOps Overhead**: No Docker daemon required, no monthly SaaS bills, and works seamlessly offline.

#### Why Competitive Alternatives Were Rejected:
* **vs. Pinecone / Milvus (Cloud SaaS)**: Latency penalty (100–300ms network roundtrip per search), recurring cost per index, hard network dependency (no offline support), and major privacy red flags for sensitive personal notes.
* **vs. pgvector (PostgreSQL)**: Requires running a heavy background PostgreSQL database server on the user's machine, adding massive setup friction for a desktop/web app.
* **vs. Pure Chroma**: Chroma is Python-heavy; LanceDB provides superior native multi-language and WebAssembly/Node.js zero-copy support via Apache Arrow.

---

### 3.5 AI & Embeddings Infrastructure

| Chosen Stack | Competitive Alternatives Evaluated |
| :--- | :--- |
| **Google Gemini `text-embedding-004` + Gemini 2.0 / 1.5 Flash** | **OpenAI (`text-embedding-3-small` + GPT-4o)**, **Local HuggingFace / Transformers.js** |

#### Why Google Gemini Was Chosen:
1. **1 Million+ Token Context Window**: Crucial for ingesting massive files (entire podcast transcripts, hours of meeting audio, or multi-year email threads) without aggressive, lossy chunking.
2. **State-of-the-Art Semantic Density**: `text-embedding-004` produces 768-dimensional embeddings tuned for retrieval and hierarchical clustering with industry-leading MTEB scores.
3. **Cost & Latency Leadership**: Gemini Flash provides ultra-fast entity extraction, auto-categorization, and summarization at a fraction of GPT-4o's API cost.

#### Why Competitive Alternatives Were Rejected:
* **vs. OpenAI**: Higher token costs and substantially smaller context windows for long-form transcript ingestion.
* **vs. Local Transformers.js / ONNX**: While local models (`all-MiniLM-L6-v2`) offer total offline capability, they produce inferior semantic clustering on complex multi-paragraph concepts, and downloading 200MB+ model weights into the browser degrades initial time-to-interactivity.

---

## 4. 3D Spatial Mathematics & Coordinate Mapping

A central challenge of this project is **translating 768-dimensional semantic embeddings into legible, beautiful 3D spatial coordinates $(x, y, z)$** that look like a celestial constellation.

### 4.1 The Dual-Plane Spatial Coordinate System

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

### 4.2 Algorithm: Semantic Hemisphere Projection & 3D Force Simulation

To prevent visual collapse and chaotic particle clouds, we use a **3-stage spatial projection algorithm**:

1. **Category Clustering (Global Anchor Centroids)**:
   Nodes are partitioned into 4 celestial quadrants in the sky hemisphere:
   - **Quadrant 1 (Ideas)**: Centroid at `(+25, +35, +25)` — Luminous Cyan
   - **Quadrant 2 (Reflections)**: Centroid at `(-25, +35, +25)` — Luminous Gold/Amber
   - **Quadrant 3 (Conversations)**: Centroid at `(-25, +35, -25)` — Luminous Magenta/Violet
   - **Quadrant 4 (Knowledge Base)**: Centroid at `(+25, +35, -25)` — Luminous Emerald Green

2. **Dimensionality Reduction to Radial Coordinates**:
   Cosine similarity between document embeddings and category centroids determines the initial radius $r$ and polar angles $(\theta, \phi)$ in 3D spherical space:
   $$x = r \cdot \sin(\theta) \cdot \cos(\phi)$$
   $$y = y_{min} + r \cdot \cos(\theta) \quad \text{where } y \ge 15.0$$
   $$z = r \cdot \sin(\theta) \cdot \sin(\phi)$$

3. **3D Barnes-Hut Repulsion & Spring Relaxation**:
   - **Repulsion (Coulomb's Law in 3D)**: Prevents nodes from overlapping ($F_{rep} = k^2 / d^2$).
   - **Attraction (Hooke's Law in 3D)**: Semantic connections (similarity $> 0.78$) pull related nodes together with glowing synaptic line segments ($F_{attr} = d^2 / k$).
   - **Ceiling Boundary Constraint**: Any node dipping below $y = 15.0$ receives an upward vertical restoring force, ensuring the constellation floats strictly above the 3D room.

---

## 5. Non-Functional Architectural Guarantees (NFRs)

| NFR Metric | Requirement Target | Architectural Strategy |
| :--- | :--- | :--- |
| **Frame Rate** | $\ge 60 \text{ FPS}$ on standard GPUs | Utilizes `THREE.InstancedMesh` for 5,000+ nodes (single draw call), frustum culling, and LOD (Level of Detail) particle reduction. |
| **Spatial Camera Latency** | $< 16 \text{ms}$ frame delta, $< 600 \text{ms}$ smooth fly-to | Spherical linear interpolation (SLERP) using `camera-controls` with cubic easing. |
| **Search Response Time** | $< 150 \text{ms}$ for 10,000 nodes | Local in-memory ANN vector index + inverted keyword index (FlexSearch / LanceDB). |
| **Privacy & Security** | 100% Local-first data residency | Raw note content and SQLite metadata remain exclusively on the user's filesystem; only anonymized text chunks are sent to Gemini for vector embedding. |
| **Bundle & Load Time** | $< 2.5 \text{s}$ initial load, $< 3.5\text{MB}$ initial JS/Wasm | GLTF model draco compression, lazy-loaded detail drawers, and modular Three.js imports. |

---

## 6. Repository Documentation & Sprint Structure

In accordance with our Master Engineering standard, the `/docs` directory is organized into:

```
docs/
├── architecture/
│   ├── HLD.md                  <-- (This Document) High-Level Design & Tech Stack
│   ├── LLD.md                  <-- Low-Level Design, Class Models & 3D Math Contracts
│   └── DATA_CONTRACTS.md       <-- JSON Schema for Nodes, Edges & Vector Entities
├── prd/
│   ├── PRD.md                  <-- Product Requirements Document & User Stories
│   └── ACCEPTANCE_CRITERIA.md  <-- Quality gates & test scenarios
├── sprints/
│   ├── sprint-0/               <-- Architecture, Scaffolding & Design Reviews
│   ├── sprint-1/               <-- Foundation & CRUD
│   ├── sprint-2/               <-- 3D Memory Palace
│   ├── sprint-3/               <-- Celestial Knowledge Graph
│   ├── sprint-4/               <-- AI Ingestion & Semantic Engine
│   └── sprint-5/               <-- Integration & MVP Release
└── qa/
    ├── TEST_PLAN.md            <-- WebGL & Unit Testing Strategy
    └── BENCHMARKS.md           <-- Performance & FPS Logs
```

---

## 7. Next Actions: Transition to LLD & Sprint 0 Deliverables

1. **Low-Level Design (`docs/architecture/LLD.md`)**:
   - Define exact TypeScript interfaces for `CosmosNode`, `CosmosEdge`, `SpatialAnchor`, and `VectorRecord`.
   - Specify the exact GLSL shader code for pulsating glowing nodes and synaptic links.
2. **Application Scaffolding**:
   - Initialize Vite + React Three Fiber + Tailwind CSS repository structure in workspace root.

# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## PROJECT MNEMOS — VISUAL SECOND BRAIN
**Document ID:** `PRD-MNEMOS-001`  
**Version:** `1.0.0`  
**Status:** `Approved / Ready for Implementation`  
**Last Updated:** `2026-11-29`  
**Author:** `Product Lead & Spatial Experience Architect`  

---

## 1. Executive Summary & Vision

### 1.1 The Core Problem
Modern knowledge workers, developers, and researchers collect hundreds of disparate thoughts, voice notes, articles, emails, and meeting transcripts every week. However, existing personal knowledge management (PKM) platforms (e.g., Notion, Obsidian, Roam) suffer from the **"Flat-Screen Paradox"**:
1. **Cognitive Overload**: Nested folders and 2D tables force human spatial memory into unnatural hierarchical file trees.
2. **Manual Linking Friction**: Asking users to manually cross-link every note inevitably results in fragmented, abandoned digital graveyards.
3. **Lack of Somatic Context**: Text-only interfaces lack physical anchors (the psychological *Method of Loci*), making serendipitous idea recall difficult.

### 1.2 The Solution: MNEMOS
**MNEMOS** bridges spatial architectural gaming environments with autonomous AI knowledge graphs:
- **Ground Plane (Memory Palace)**: A cozy 3D virtual room/studio navigable via real-time WASD and mouse controls. Furniture acts as physical anchors for active workspaces.
- **Celestial Plane (Knowledge Constellation)**: Floating overhead like a galaxy is an interconnected, glowing 3D semantic graph where notes, emails, transcripts, and insights exist as luminous celestial bodies.
- **Autonomous AI Ingestion**: Background AI ingestion workers (powered by Google Gemini) parse raw inputs, generate vector embeddings, and dynamically cluster related concepts without manual tagging.

---

## 2. Target User Personas & Core Journeys

### 2.1 Personas

#### Persona 1: The Creative Technologist / Researcher ("Alex")
- **Profile**: Software engineer and indie builder consuming academic papers, GitHub repos, technical RFCs, and podcast transcripts.
- **Pain Point**: Ideas get lost across 10 different markdown files and browser bookmarks. Wants to visually explore how new concepts intersect with past projects.
- **Need**: Rapid search, 3D visual clustering of complex topics, and interactive exploration.

#### Persona 2: The Multi-Disciplinary Knowledge Worker ("Sophia")
- **Profile**: Product designer and writer juggling meeting recordings, client feedback emails, and daily journal reflections.
- **Pain Point**: Experiences anxiety opening rigid document trees. Needs a calming, tactile digital workspace that makes thinking feel intuitive.
- **Need**: Automatic categorization into intuitive buckets (Ideas, Reflections, Conversations) and seamless node inspection.

---

### 2.2 Core User Journeys

```
Journey 1: Passive Ingestion & Spatial Placement
[User drops Note/Transcript] -> [Gemini Embeds & Classifies] -> [Node spawns in Celestial Sky with Glowing Synapses]

Journey 2: Ambient Spatial Exploration
[User enters 3D Studio] -> [Walks around via WASD] -> [Looks upward into Celestial Sky] -> [Inspects Glowing Clusters]

Journey 3: Focused Retrieval & Synthesis
[User types Keyword in HUD Search] -> [Camera smoothly flies to target Node] -> [Glassmorphic Drawer opens note content]
```

---

## 3. Detailed Functional Requirements (FRDs)

### FR-1: 3D Ground World (The Memory Palace)
* **FR-1.1 Navigation Controls**: The user can navigate the 3D room using standard first-person / third-person controls (**W, A, S, D** for movement, **Space** for jump, mouse drag for camera look-around).
* **FR-1.2 Room Architecture**: A stylized, ambient studio/interior featuring architectural landmarks:
  * *Work Desk & Computer*: Anchor for active technical projects.
  * *Bookshelf & Library Area*: Anchor for static references and ingested books/PDFs.
  * *Vinyl/Record Player Lounge*: Anchor for audio transcripts, podcasts, and reflection notes.
  * *Indoor Plants & Skylight*: Visual orientation markers.
* **FR-1.3 Collision & Boundaries**: Ground plane collision prevents the camera from falling through the floor or phasing through solid walls.
* **FR-1.4 Ground-to-Sky Transition**: Looking up past a pitch angle ($\theta > 35^\circ$) or pressing **Tab** smoothly transitions the camera into Celestial Graph Orbit mode.

---

### FR-2: Celestial Knowledge Graph (The Sky Constellation)
* **FR-2.1 Node Representation**: Each ingested thought or document chunk is rendered as a glowing 3D sphere node in the sky hemisphere ($y \ge 15.0$).
* **FR-2.2 Four Taxonomy Quadrants**: Nodes are automatically colored and placed based on their semantic category:
  * 💡 **Ideas** *(Luminous Cyan `#00E5FF`)*
  * 🪞 **Reflections** *(Luminous Amber/Gold `#FFD700`)*
  * 💬 **Conversations / Meetings** *(Luminous Magenta/Violet `#E040FB`)*
  * 📚 **Knowledge Base / Reference** *(Luminous Emerald `#00E676`)*
* **FR-2.3 Dynamic Synaptic Edges**: Edges represent semantic cosine similarity ($> 0.78$). Edges render as semi-transparent glowing lines with animated light pulses traveling between strongly related ideas.
* **FR-2.4 Node Scalability**: Supports at least 5,000 active nodes via GPU instanced rendering (`InstancedMesh`) without dropping below 60 FPS.

---

### FR-3: AI Ingestion & Multi-Source Engine
* **FR-3.1 Supported Input Formats**:
  * Plaintext / Markdown files (`.md`, `.txt`).
  * Email briefings / snippets (Gmail integration / paste).
  * Meeting / Podcast transcripts (`.vtt`, `.srt`, `.txt`).
  * Web article clippings.
* **FR-3.2 Automatic Chunking & Deduplication**: Text is split into coherent semantic chunks (300–600 tokens) with sliding window overlap.
* **FR-3.3 Embedding Generation**: Uses Google Gemini `text-embedding-004` to generate dense 768-dimensional semantic vectors.
* **FR-3.4 Auto-Taxonomy Assignment**: Gemini Flash assigns each chunk to one of the 4 primary categories (`Ideas`, `Reflections`, `Conversations`, `Knowledge Base`) along with up to 3 descriptive topic tags.

---

### FR-4: Spatial Search & Camera Control
* **FR-4.1 Top Search Bar (HUD)**: Fixed, floating glassmorphic search input accessible via hotkey (`/` or `Ctrl+K`).
* **FR-4.2 Hybrid Search**:
  * *Semantic Vector Search*: Matches conceptual intent using cosine similarity against the vector index.
  * *Fuzzy Keyword Search*: Exact keyword and title matching.
* **FR-4.3 Cinematic Fly-To Animation**: Selecting a search result smoothly interpolates the 3D camera from its current position to focus directly on the target node within 600ms.
* **FR-4.4 Category Filter Toggles**: Bottom HUD pills allow toggling visibility or dimming non-matching categories (e.g., isolate only "Ideas").

---

### FR-5: Node Inspection & Knowledge Interaction
* **FR-5.1 Selection & Highlighting**: Clicking any 3D node illuminates its immediate neighbor connections and dims unrelated nodes.
* **FR-5.2 Glassmorphic Detail Drawer**: Opens an accessible right-side slide-over drawer displaying:
  * Node Title & Category Badge.
  * Ingestion Date & Original Source Indicator.
  * Formatted Note / Chunk Content.
  * Interactive list of connected neighbor nodes (click to fly).
* **FR-5.3 Node Chat**: A contextual AI chat input inside the drawer allowing the user to converse with that specific document or query its connected thoughts.

---

## 4. Non-Functional Requirements (NFRs)

| Metric | Target | Measurement Method |
| :--- | :--- | :--- |
| **Performance** | $\ge 60 \text{ FPS}$ sustained on standard integrated/discrete GPUs | Chrome DevTools Performance Monitor & WebGL Stats overlay |
| **Camera Transition Latency** | $\le 600 \text{ ms}$ smooth cubic easing | Timestamp delta between search selection and camera rest |
| **Search Response Time** | $\le 120 \text{ ms}$ for local vector lookup | In-memory LanceDB / SQLite query benchmark |
| **Data Privacy** | 100% Local-first data residency | Raw notes & relational metadata stored locally on client filesystem |
| **Bundle Size** | $\le 3.5 \text{ MB}$ initial compressed bundle | Vite build output audit |

---

## 5. Acceptance Criteria (Given / When / Then)

### AC-1: Spatial WASD Movement
- **Given** the user is inside the 3D room,
- **When** the user presses the `W` key,
- **Then** the camera moves forward relative to the horizontal viewing direction without clipping through room walls.

### AC-2: Semantic Node Placement
- **Given** a new note with idea content is ingested,
- **When** embeddings and category classification complete,
- **Then** a luminous cyan node is positioned in Quadrant 1 ($y \ge 15.0$) and connected via glowing edges to any existing node with cosine similarity $> 0.78$.

### AC-3: Click-to-Fly Search
- **Given** the user presses `Ctrl+K` and types a query,
- **When** the user hits `Enter` on a search result,
- **Then** the camera smoothly animates to focus on the selected node, the node pulses, and the right-side detail drawer opens with the note contents.

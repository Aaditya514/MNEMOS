# THREE.JS INTEGRATION GUIDE — SPRINT 1: TRAVELER'S HOME

*Note: Existing `public/models/*.glb` and Three.js source files remain untouched until Sprint 7 integration. This guide documents exact node names, pivots, and coordinates in `blender/exports/sprint-1/*.glb`.*

## 1. Asset Bundle Loading Strategy
* **Exterior Pass (Village Overview)**: Load `blender/exports/sprint-1/traveler-home-exterior.glb` + `traveler-home-door.glb` (or `traveler-home-complete.glb` if interiors remain live through open doors/windows).
* **Interior / Streaming Pass**: Load `traveler-home-interior.glb` + `traveler-home-interactive.glb`. Both share `(0, 0, 0)` ground-center world origin so they align automatically at `0` offset.

## 2. Coordinate Mapping (Blender Z-Up -> Three.js Y-Up)
`bpy.ops.export_scene.gltf(..., export_yup=True)` maps Blender `(x, y, z)` to Three.js `(x, z, -y)`:
* **Exterior Entrance (`TH_Entrance_Trigger`)**: Blender `(0.0, -3.95, 0.36)` $\rightarrow$ Three.js `(0.0, 0.36, +3.95)` (Front faces `+Z`).
* **Interior Player Spawn (`TH_Interior_Spawn`)**: Blender `(0.0, -2.45, 0.42)` $\rightarrow$ Three.js `(0.0, 0.42, +2.45)` facing `-Z` toward hearth.

## 3. Interactive Object Lookup & Runtime Behavior
Query nodes with `gltf.scene.getObjectByName(...)`:

| Object Name | Behavior in Three.js | Pivot / Transform Rule |
| :--- | :--- | :--- |
| `TH_Door_HingePivot` | Swing door open/closed on proximity or `[E]` press | Interpolate `rotation.y` from `0` (closed) to `-1.40 rad` (`-80 deg`, swings inward `-Z` in Three.js). |
| `TH_Chest_Lid_Pivot` | Open chest lid when inspecting Personal Collections | Interpolate `rotation.x` from `0` to `-0.96 rad` (`-55 deg`, opens upward). |
| `TH_Fire_Flames` | Ambient hearth flame flicker in `useFrame` | Scale Y subtly (`1.0 + 0.12 * Math.sin(t * 9)`) + modulate `TH_Light_Fireplace` point light intensity. |
| `TH_Desk_Workspace` / `TH_Desk_OpenJournal` | Click / prompt `[E]` | Opens **Personal Dashboard**, **Daily Tasks**, & **Quick Capture** UI. |
| `TH_Bookshelf_Main` | Click / prompt `[E]` | Opens **Goals** & saved study notes panel. |
| `TH_WallMap_Board` | Click / prompt `[E]` | Opens **Calendar** & milestone view. |
| `TH_Entrance_Trigger` | Proximity collider | Triggers exterior $\leftrightarrow$ interior camera/mode transition. |

---

# THREE.JS INTEGRATION GUIDE — SPRINT 2: BLACKSMITH WORKSHOP

## 1. Centered Export & Placement
All `blender/exports/sprint-2/blacksmith-*.glb` bundles export with `BS_Root` centered at `(0, 0, 0)` so Three.js can position the Blacksmith cleanly anywhere in the village (`x: 14.5, y: 0, z: -2.5` or terrain-fitted slot).

## 2. Interactive Nodes & Animations
* **`BS_Door_L_HingePivot` / `BS_Door_R_HingePivot`**: Interpolate `rotation.y` (`0 -> +1.43 rad` left leaf, `0 -> -1.43 rad` right leaf) so both doors swing cleanly inward together.
* **`BS_Forge_Flames` & `BS_Forge_Coals`**: Pulse vertical scale & `BS_Light_ForgeGlow` point intensity in `useFrame`.
* **`BS_Sparks_AnvilAnchor` & `BS_Smoke_ChimneyAnchor`**: Empty world anchors for Three.js particle emitters (golden forge sparks bursting off `BS_Anvil_Main`; dark chimney smoke rising from `BS_Smoke_ChimneyAnchor`).
* **`BS_Forge_Bellows_Pivot` & `BS_Grindstone_Wheel`**: Optional continuous/triggered animations around local axis on forge activity.
* **Second Brain Functional Bindings**:
  * `BS_Anvil_Main` $\rightarrow$ **Idea Creation**
  * `BS_Archive_Rack` $\rightarrow$ **Idea Archive**
  * `BS_Workbench_Planning` $\rightarrow$ **Project Planning**
  * `BS_Workbench_Unfinished` $\rightarrow$ **Unfinished Ideas**
  * `BS_Entrance_Trigger` / `BS_Interior_Spawn` $\rightarrow$ Door proximity transition & interior camera spawn.

---

# THREE.JS INTEGRATION GUIDE — SPRINT 3: LONGHOUSE

## 1. Centered Export & Plaza Layout
`blender/exports/sprint-3/longhouse-*.glb` bundles export centered at `(0, 0, 0)`; master scene village anchor is `(0, 0, -21.5)` in Three.js Y-Up coordinates (`(0.0, 21.5, 0.0)` in Blender).

## 2. Interactive Nodes & Animations
* **`LH_Door_L_HingePivot` / `LH_Door_R_HingePivot`**: Interpolate `rotation.y` (`0 -> +1.43 rad` left leaf, `0 -> -1.43 rad` right leaf) for symmetric inward portal swing.
* **`LH_Fire_Flames` & `LH_Fire_Embers`**: Animate vertical scale + modulate `LH_Light_HearthFire` & chandelier point lights in `useFrame`.
* **Second Brain Functional Bindings**:
  * `LH_Archive_Chronicles` $\rightarrow$ **Conversation Archive**
  * `LH_Journal_HighTable` $\rightarrow$ **Journal Table**
  * `LH_Meeting_Booth` $\rightarrow$ **Meeting Records**
  * `LH_Notes_Corner` $\rightarrow$ **Personal Notes**
  * `LH_Entrance_Trigger` / `LH_Interior_Spawn` $\rightarrow$ Grand stairway proximity collider & nave interior spawn.

## Master Blend Crescent Layout Coordinates (`VisualSecondBrain_World.blend`)
All exported `.glb` bundles are origin-centered `(0, 0, 0)`. Inside the master `.blend`, buildings sit in an open crescent around the central village green with zero obstructed sightlines:
* **Traveler's Home (`TH_Root`)**: `(-13.5, 4.5, 0.0)`, Z rotation `-22 deg`
* **Longhouse (`LH_Root`)**: `(0.0, 16.0, 0.0)`, Z rotation `0 deg`
* **Blacksmith (`BS_Root`)**: `(14.5, 4.0, 0.0)`, Z rotation `+24 deg`
* **Sanctuary (`SR_Root`, Sprint 4 planned)**: `(-25.5, 13.5, 0.0)`, Z rotation `-36 deg`
* **Elder's Library (`EL_Root`, Sprint 5 planned)**: `(24.5, 14.5, 0.0)`, Z rotation `+32 deg`

---

# THREE.JS INTEGRATION GUIDE — SPRINT 4: SANCTUARY

## 1. Centered Export & Bluff Placement
`blender/exports/sprint-4/sanctuary-*.glb` exports origin-centered `(0, 0, 0)`. In the full settlement layout (`VisualSecondBrain_World.blend`), `SR_Root` sits at `(-25.5, 13.5, 0.0)` rotated `-36 deg Z` (`Three.js`: `position (-25.5, 0, -13.5)`, `rotation.y = -0.628 rad`).

## 2. Interactive Nodes & Animations
* **`SR_Door_HingePivot`**: Interpolate `rotation.y` (`0 -> -1.40 rad`) to swing inward smoothly.
* **`SR_Fire_Flames` & `SR_Fire_Embers`**: Subtle calm flame shimmer modulated with `SR_Light_HearthSoft`.
* **Second Brain Functional Bindings**:
  * `SR_Desk_Reflection` $\rightarrow$ **Reflection Writing Desk**
  * `SR_Journal_Lectern` $\rightarrow$ **Daily Reflection Journal**
  * `SR_Archive_MemoryCabinet` $\rightarrow$ **Memory Archive**
  * `SR_Shelf_GrowthRecords` $\rightarrow$ **Personal Growth Records**
  * `SR_Meditation_Corner` $\rightarrow$ Calm mindfulness mode / singing-bowl ambiance toggle
  * `SR_Entrance_Trigger` / `SR_Interior_Spawn` $\rightarrow$ Threshold transition & interior camera spawn.

---

# THREE.JS INTEGRATION GUIDE — SPRINT 5: ELDER'S LIBRARY

## 1. Centered Export & Hillside Anchor
`blender/exports/sprint-5/elder-library-*.glb` bundles export centered at `(0, 0, 0)`. In `VisualSecondBrain_World.blend`, `EL_Root` sits at `(24.5, 14.5, 0.0)` rotated `+32 deg Z` (`Three.js`: `position (24.5, 0, -14.5)`, `rotation.y = +0.5585 rad`).

## 2. Interactive Nodes & Second Brain Bindings
* **`EL_Door_L_HingePivot` / `EL_Door_R_HingePivot`**: Interpolate `rotation.y` (`0 -> +1.43 rad` left, `0 -> -1.43 rad` right).
* **`EL_Desk_KnowledgeSearch`** $\rightarrow$ **Knowledge Search** (optional continuous rotation on armillary rings).
* **`EL_Table_ReadingStudy_L`** $\rightarrow$ **Books and Documents**
* **`EL_Bench_TechnicalDocs`** $\rightarrow$ **Technical Documentation**
* **`EL_Archive_Cabinet`** $\rightarrow$ **Saved Resources**
* **`EL_Gallery_Collections`** $\rightarrow$ **Knowledge Collections** (reachable via either spiral staircase at `(±2.30, 1.45)`)
* **`EL_Entrance_Trigger` / `EL_Interior_Spawn`** $\rightarrow$ Portal collider & atrium spawn.

---

# THREE.JS INTEGRATION GUIDE — SPRINT 6: EXTERIOR WORLD

## 1. World Origin Alignment
`blender/exports/sprint-6/environment-*.glb` shares `(0, 0, 0)` plaza world coordinates directly matching the crescent anchors (`TH_Root`, `BS_Root`, `LH_Root`, `SR_Root`, `EL_Root`).

## 2. Water, Waterfall & Aurora Shader Hooks
* **`ENV_Water_FjordAndStream`** (`64x48+` subdivided water plane): Attach Three.js vertex/fragment ripple shader in `useFrame` along `Mat_FjordWater` (`UV` scaled cleanly).
* **`ENV_Water_Waterfall`**: Scroll vertical `offset.y` of `Mat_WaterfallFoam` map continuously downwards for tumbling cascade motion.
* **`ENV_Sky_AuroraRibbons`**: Scroll UV horizontally & modulate opacity slowly in Night/Twilight mode (fade to `0` during bright Morning mode).
* **`ENV_Viking_Longship` & `ENV_Dock_Rowboat`**: Add gentle gentle pitch/roll sinusoidal bobbing around resting `z = -1.65` water plane!

# PERFORMANCE OPTIMIZATION NOTES — SPRINT 1

## Measured Scene Geometry & Memory Metrics
* **Sprint 1 Mesh Objects**: `118` mesh objects + `3` transform empties (`TH_Door_HingePivot`, `TH_Entrance_Trigger`, `TH_Interior_Spawn`).
* **Evaluated Triangle Budget**: `25,204` triangles total across the complete Traveler's Home (well under a typical `40,000`–`60,000` single hero interior+exterior budget in WebGL/Three.js).
* **Topology Cleanliness**: Verified via `get_scene_info` — `0` non-manifold edges, `0` boundary/open edges on structural boxes, `0` loose vertices, zero leftover `Cube.001` primitives.
* **Merged Static Prop Groups vs Separate Interactive Nodes**:
  * Static interior clutter (`TH_Props_NordicClutter`), floorboards (`TH_Int_FloorPlanks`), roof battens (`TH_Ext_TimberBattens`), and chimney masonry (`TH_Int_FireplaceStonework`) are combined per functional assembly to minimize Three.js draw calls while retaining multi-material slots cleanly.
  * Interactive objects (`TH_Door_HingePivot`, `TH_Chest_Lid_Pivot`, `TH_Fire_Flames`, `TH_Desk_Workspace`, `TH_Desk_OpenJournal`, `TH_Bookshelf_Main`, `TH_WallMap_Board`) remain independent nodes so raycasting and pivot animation incur zero per-frame mesh splitting.

## Export Size Breakdown (`blender/exports/sprint-1/`)
* `traveler-home-door.glb`: `184.1 KB`
* `traveler-home-interactive.glb`: `683.7 KB`
* `traveler-home-exterior.glb`: `1,109.1 KB`
* `traveler-home-interior.glb`: `1,470.4 KB`
* `traveler-home-complete.glb`: `2,425.8 KB`

## Recommendations for Later Sprints
1. Consider `ktx2` / BasisU texture compression or `128x128` shared texture atlases in Sprint 7 (`gltf-transform` pipeline) once all 5 buildings + terrain are finalized into `public/models/`.
2. In Three.js village overview (exterior view), load `traveler-home-exterior.glb` + `traveler-home-door.glb`, and stream/toggle `traveler-home-interior.glb` + `traveler-home-interactive.glb` upon door trigger proximity or entry.

---

## Sprint 2 Metrics — Blacksmith Workshop
* **Object Consolidation**: Modeled into `25` clean multi-material mesh assemblies (`22,776` evaluated triangles total), keeping draw calls compact while separating all `10` interactive/animated meshes cleanly.
* **GLB Sizes (`blender/exports/sprint-2/`)**:
  * `blacksmith-door.glb`: `192.4 KB`
  * `blacksmith-interactive.glb`: `978.7 KB`
  * `blacksmith-exterior.glb`: `1,005.3 KB`
  * `blacksmith-interior.glb`: `1,505.7 KB`
  * `blacksmith-complete.glb`: `2,409.1 KB`

---

## Sprint 3 Metrics — Longhouse
* **Object Consolidation**: `19` composite/modular mesh objects totaling `32,648` evaluated triangles across the entire grand mead hall exterior and furnished interior.
* **GLB Sizes (`blender/exports/sprint-3/`)**:
  * `longhouse-door.glb`: `206.5 KB`
  * `longhouse-interactive.glb`: `859.6 KB`
  * `longhouse-exterior.glb`: `971.5 KB`
  * `longhouse-interior.glb`: `2,314.6 KB`
  * `longhouse-complete.glb`: `3,146.5 KB`

---

## Sprint 4 Metrics — Sanctuary
* **Light Geometry Footprint**: `17` mesh objects totaling just `13,272` evaluated triangles, ensuring fast rendering alongside open panoramic transparent glass panels.
* **GLB Sizes (`blender/exports/sprint-4/`)**:
  * `sanctuary-door.glb`: `88.4 KB`
  * `sanctuary-exterior.glb`: `668.2 KB`
  * `sanctuary-interactive.glb`: `686.1 KB`
  * `sanctuary-interior.glb`: `921.4 KB`
  * `sanctuary-complete.glb`: `1,668.6 KB`

---

## Sprint 5 Metrics — Elder's Library
* **Two-Story Hero Asset**: `18` mesh objects totaling `53,148` evaluated triangles across two full floors of stocked bookshelves, twin 18-step helical spiral staircases, 2nd-story golden railings, ladders, and sculpted leather armchairs.
* **GLB Sizes (`blender/exports/sprint-5/`)**:
  * `elder-library-door.glb`: `171.4 KB`
  * `elder-library-interactive.glb`: `590.7 KB`
  * `elder-library-exterior.glb`: `1,184.3 KB`
  * `elder-library-interior.glb`: `2,831.8 KB`
  * `elder-library-complete.glb`: `4,016.8 KB`

---

## Sprint 6 Metrics — Full World Environment
* **Combined World Triangle Count**: `209,556` triangles across `125` meshes covering all 5 furnished interiors/exteriors (`Sprints 1–5`) plus `184m x 184m` fjord terrain, mountains, `105` pine trees, longship, dock, waterfall, bridge, paths, and aurora (`Sprint 6`: `55,016` triangles).
* **GLB Sizes (`blender/exports/sprint-6/`)**:
  * `environment-village-props.glb`: `1,260.1 KB`
  * `environment-vegetation.glb`: `1,408.3 KB`
  * `environment-terrain-water.glb`: `1,924.0 KB`
  * `environment-complete.glb`: `3,924.9 KB`

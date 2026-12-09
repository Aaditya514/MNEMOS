# BLENDER DEVELOPMENT LOG — VISUAL SECOND BRAIN

## Sprint 1: Traveler's Home (Completed)
* **Pre-Production Setup & Backup**:
  * Verified workspace `public/models/` (`6` existing GLBs left untouched) and Blender `5.3.0` (`blender-mcp` addon `v2.1` on `localhost:9876`).
  * Created backup `blender/backups/pre_production_backup.blend`.
  * Initialized `blender/VisualSecondBrain_World.blend` (`1 BU = 1 m`) with full project collection hierarchy under `VisualSecondBrain_World`.
* **Exterior Build & Door Hinge**:
  * Modeled stone foundation, front quoins, stepped timber porch overhang with firewood pile & hanging lantern, framed timber walls with siding battens, left/right mullioned glass windows + flowerbox, 6 overlapping slate shingle roof courses per slope, crossed gable horns, bargeboards, and projecting rear stone chimney stack.
  * Built `TH_Door_HingePivot` at jamb edge `(-0.58, -3.60, 0.36)` with chamfered oak planks, forged iron straps, and iron handle.
* **Interior Build, Furniture & Storytelling**:
  * Modeled 20 rows of beveled floorboards, exposed king-post collar trusses & interior rafters, raised cobblestone fireplace hearth, tapered stone chimney breast, oak mantel with carved Nordic medallion plaque, stacked logs, glowing embers, and separate `TH_Fire_Flames` mesh.
  * Modeled four-poster timber bed with sculpted organic fur pelt throw & red wool blanket, angled chair & chamfered desk by the `+X` picture window (with open journal, inkwell, quill, candle, and sea-glass curio tray), hinged oak storage chest (`TH_Chest_Lid_Pivot`), 4-tier stocked bookshelf, framed fjord wall map board, tri-tone woven rug, oak barrel, hearth ceramic jug, hanging reed baskets, painted wall shields, wrought-iron wheel chandelier, and wall sconces.
* **Visual Inspections & Fixes Caught via `look`**:
  1. Initial interior/exterior inspection revealed inverted `-s * angle` rotation signs on `TH_Ext_GableBargeboards`, interior rafters, and knee braces (causing antler-like upward roof spikes) plus downward-tilting chest lid rotation. Rebuilt diagonal beams cleanly via exact endpoint vectors (`bm_beam_between`) and fixed chest lid open direction (`-55 deg` local X).
  2. Interior door/desk camera check revealed a central collar truss pilaster crossing the right `+X` picture window and left painted shield clipping the `-X` window corner. Moved collar trusses cleanly to `y = +-1.65` flanking the picture window and relocated the red wall shield to `y = -0.98`.
  3. Back-view exterior inspection caught slight cobble protrusion beside the exterior chimney stack; added `TH_Ext_ChimneyBreastBase` stepped stone buttress and pulled interior chimney breast depth to `y <= 3.42`.
  4. Added `EdgeSplit` modifiers (`40 deg`) on planar carpentry/stonework to remove smooth-shading gradients across flat planks.
  5. Verified that Blender `glTF 2.0` drops unbaked procedural `NoiseTexture -> ColorRamp` graphs into `(0.8, 0.8, 0.8)` fallback white; generated seamless `256x256` packed `Tex_Mat_*` images with triplanar box UVs (`UVMap`) and tuned linear wood grain so both Blender and exported `.glb` files retain rich wood, stone, slate, fabric, and fur surface detail.
* **Verification & Export**:
  * Confirmed `0` non-manifold edges, `0` loose vertices, `118` meshes, `25,204` evaluated triangles, `22` organized materials, closed zero-rest pivots on door and chest lid.
  * Exported 5 verified GLB bundles to `blender/exports/sprint-1/` and saved `blender/VisualSecondBrain_World.blend`.

---

## Sprint 2: Blacksmith Workshop — Ideas (Completed)
* **Backup & Placement**:
  * Saved Sprint 1 pre-Sprint-2 backup to `blender/backups/sprint1_complete_backup.blend`.
  * Placed Blacksmith Workshop under `BS_Root` at `(14.5, 2.5, 0.0)` beside Traveler's Home inside `blender/VisualSecondBrain_World.blend` (temporarily zeroed during GLB export so standalone bundles stay origin-centered).
* **Exterior, Lean-To & Double Doors**:
  * Created 6 Blacksmith materials (`Mat_SmokedTimber`, `Mat_DarkBrick`, `Mat_SteelAnvil`, `Mat_AshCharcoal`, `Mat_BronzeIngot`, `Mat_HotMetal`) with packed `256x256` textures + matching viewport `diffuse_color`.
  * Built stone foundation & cobblestone entry apron, right-side covered outdoor work yard lean-to (`barrels`, `stacked firewood`, `ingot pallet`), lower masonry + smoked-timber walls, iron-barred windows, front hanging blacksmith sign, slate roof, and stepped chimney tower (`Z = 7.58m`), plus double inward-swinging doors (`BS_Door_L_HingePivot`, `BS_Door_R_HingePivot`).
* **Forge, Anvil & Ideas Zones**:
  * Modeled brick-arched furnace (`BS_Forge_FurnaceBase`), trapezoidal forged-iron hood (`BS_Forge_MetalHood`), glowing coals/flames, pumpable leather bellows (`BS_Forge_Bellows_Pivot`), oak stump + sculpted steel anvil (`BS_Anvil_Main` with glowing sword blank & forging hammer), quench trough, grindstone, hanging wall tongs/hammers/chains, Planning Workbench, Archive Rack, and Unfinished Ideas Bench + spark/smoke anchors.
* **Visual Inspection Fixes**:
  1. Interior Forge camera caught floating `BS_Forge_Bellows_Pivot` without legs -> built grounded oak/iron `BS_Forge_BellowsStand` resting flush on floor `Z = 0.34m`.
  2. Open-door exterior/interior inspection showed an indoor barrel partially obstructing the open doorway threshold -> relocated barrel cleanly to `(-1.65, -3.75, 0.34)`.
* **Verification & Export**:
  * Verified `25` meshes (`22,776` evaluated triangles), `7` empties, `3` point lights, clean pivots reset to `0`, and exported all 5 Sprint 2 GLBs into `blender/exports/sprint-2/`.

---

## Sprint 3: Longhouse — Conversations (Completed)
* **Backup & Plaza Placement**:
  * Saved Sprint 2 pre-Sprint-3 backup to `blender/backups/sprint2_complete_backup.blend`.
  * Positioned Longhouse under `LH_Root` at `(0.0, 21.5, 0.0)` overlooking Traveler's Home & Blacksmith across the village plaza inside `blender/VisualSecondBrain_World.blend` (temporarily zeroed during GLB export).
* **Grand Architecture, Nave & Portal Doors**:
  * Modeled 3-tier ceremonial stone steps, brazier torch stands, stave-inspired steep slate roof with central roof steeple monitor & crossed dragon-prow ridge finials, projecting rear chimney, side clerestory windows, and twin inward-swinging portal doors (`LH_Door_L_HingePivot`, `LH_Door_R_HingePivot`).
  * Modeled beaten earthen central nave scattered with golden straw tufts, raised oak side aisle decks, 4 pairs of heavy carved collared pillars with knee braces & soaring rafters, back-wall stone hearth with crossed battle axes, twin hanging spoked iron wheel chandeliers (`12` candles each), long dining tables with fur-draped benches & feast props, barrels, painted wall shields, and all 4 Conversations interactive alcoves (`LH_Archive_Chronicles`, `LH_Journal_HighTable`, `LH_Meeting_Booth`, `LH_Notes_Corner`).
* **Visual Inspection Fixes**:
  1. Rear interior hearth check caught tiny sky slivers beside the tapered chimney above mantel height -> extended upper back-wall panels cleanly behind the masonry shoulder.
  2. Interior door/alcove check caught `12.5cm` of the front porch roof extending through the interior portal wall and `~1.0m` wall gaps flanking side windows -> recessed porch roof strictly outside `y <= -7.82` and sealed side wall segments flush to window frames.
* **Verification & Export**:
  * Verified `19` meshes (`32,648` evaluated triangles), `5` empties, `4` point lights, clean zeroed pivots, and exported all 5 Sprint 3 GLBs into `blender/exports/sprint-3/`.

---

## Sprint 4: Sanctuary — Reflections (Completed)
* **Backup & Crescent Placement**:
  * Saved Sprint 3 checkpoint to `blender/backups/sprint3_complete_backup.blend`.
  * Placed Sanctuary under `SR_Root` at `(-25.5, 13.5, 0.0)`, `-36 deg Z` on the outer-left scenic edge of the settlement crescent.
* **Tranquil Architecture, Fjord Terrace & Reflections Zones**:
  * Built stone plinth, front steps, outdoor stone reflecting water basin, railed rear fjord overlook deck, panoramic `+Y` floor-to-rafter glass wall, left scenic bay window, skylight roof crown, side stone chimney, and leaded-glass oak door (`SR_Door_HingePivot`).
  * Built bright oak interior with circular meditation rug, curved collar arches & wooden wall medallions, quiet `+X` corner hearth, indoor terracotta/mossy-stone potted plants, Meditation Corner (platform, cushions, fur throw, brass singing bowl, tea tray, candles), Reflection Writing Desk facing the fjord window, Daily Reflection Lectern, Memory Archive Cabinet, and Personal Growth Records Shelf.
* **Visual Inspection Fix**:
  1. Front exterior check caught `3.5cm` vertical slots between the small front window panes and adjacent timber wall panels -> sealed front wall panel widths flush (`[1.58..2.66]`).
* **Verification & Export**:
  * Verified `17` meshes (`13,272` evaluated triangles), `4` empties, `4` lights, reset `SR_Door_HingePivot` to `0`, and exported all 5 Sprint 4 GLBs into `blender/exports/sprint-4/`.

---

## Sprint 5: Elder's Library — Knowledge (Completed)
* **Backup & Crescent Placement**:
  * Saved Sprint 4 checkpoint to `blender/backups/sprint4_complete_backup.blend`.
  * Placed Elder's Library under `EL_Root` at `(24.5, 14.5, 0.0)`, `+32 deg Z` completing the 5-building Nordic settlement crescent.
* **Two-Story Exterior, Spiral Stairs & Knowledge Interior**:
  * Modeled stone foundation, 4-step ceremonial stairway flanked by golden-capped stone obelisks, 2-tier scholar windows, sunlit octagonal stained-glass cupola dome (`Z = 13.12m`), and double inward portal doors (`EL_Door_L_HingePivot`, `EL_Door_R_HingePivot`).
  * Modeled inlaid sunburst parquet floor, wrap-around 2nd-floor upper gallery walkway with golden ornamental railings, twin 18-step helical spiral staircases, floor-to-ceiling lower & upper bookshelves (`stocked with multicolored tomes`) with 3 wooden ladders, tiered brass astrolabe chandelier, plush leather reading armchairs, and all 5 Knowledge areas (`EL_Desk_KnowledgeSearch`, `EL_Table_ReadingStudy_L`, `EL_Bench_TechnicalDocs`, `EL_Archive_Cabinet`, `EL_Gallery_Collections`).
* **Visual Inspection Fixes**:
  1. Upper gallery exterior check caught minor triangular gaps around the circular cupola roof cutout -> added weather-tight `EL_Int_FloorAndCupolaRing` cupola flashing collar.
  2. Gallery walkway inspection showed continuous balcony railings blocking the top spiral stair landings -> opened clean `1.2m` stair landing gates (`y in [0.85, 2.05]`) on both left & right upper gallery rails.
* **Verification & Export**:
  * Verified `18` meshes (`53,148` evaluated triangles), `5` empties, `4` point lights, clean `0` non-manifold / `0` loose vert topology, zeroed doors, and exported all 5 Sprint 5 GLBs into `blender/exports/sprint-5/`.

### Sprint 1 Traveler's Home Exterior Hero Upgrade (Post-Sprint 5 Feedback)
* **Visual Enhancement (`TH_Ext_*`)**: Upgraded Traveler's Home exterior directly from the hero cottage reference (`media_1796294900014_2b77a1ad.jpg`) without altering interior bounds or door hinge alignment (`TH_Door_HingePivot` unchanged at `(-0.58, -3.60, 0.36)`):
  * Replaced basic porch with a full-width covered timber **veranda** (`balustrade railings`, `4 broad timber entry stairs + handrails`, `diagonal braces`).
  * Added a protruding steep **front loft cross-gable** (`Z = 6.24..7.05`) featuring a **glowing amber twin-mullion loft window**, heavy bargeboards, and crossed dragon horns.
  * Added lush **slope-aligned mossy roof turf** (`Mat_BotanicalGreen`), stepped rustic stone foundation boulders + tiered stone chimney crown, **3 hanging crimson Nordic rune banners**, leaning painted round shield, coopered oak barrels, flower/wildflower planter boxes, and **3 warm iron veranda lanterns**.
* **Re-exported Updated GLBs (`blender/exports/sprint-1/`)**: `traveler-home-exterior.glb` (`1,700.7 KB`), `traveler-home-interior.glb` (`1,470.1 KB`), `traveler-home-door.glb` (`184.1 KB`), `traveler-home-interactive.glb` (`683.7 KB`), `traveler-home-complete.glb` (`2,863.6 KB`).

---

## Style-Sheet Harmony Pass (BS/LH/SR/EL) & Sprint 6: Exterior World (Completed)
* **Buildings Style-Sheet Unification (`media_1796294929943_408638d4.jpg`)**:
  * Added Blacksmith crimson rune banners, outdoor covered-porch anvil on stump & roof moss (`BS_Ext_HeroDetails`).
  * Added Longhouse front upper carved balcony loft & glowing balcony doorway + exterior & hall crimson banners (`LH_Ext_BannersAndBalcony`).
  * Added Sanctuary tall graceful belfry chapel spire & flanking crimson reflection banners (`SR_Ext_ChapelSpireAndBanners`).
  * Added Elder's Library 4 soaring octagonal corner scholar turret spires & glowing turret lancets + flanking entrance banners (`EL_Ext_CornerTurretsAndBanners`).
  * Re-exported updated Sprint 2–5 exterior/interior/complete GLBs cleanly.
* **Sprint 6 Exterior World (`ENV_*`)**:
  * Built `184m x 184m` fjord terrain (`ENV_Terrain_Valley`) flattened strictly at `z = 0.0` under all 5 building pads, deep South-West fjord bay + continuous east-to-west stream bed, jagged snow-capped mountain ring (`ENV_Mountains_CragPeaks`), twin East cliff waterfalls (`ENV_Water_Waterfall`), arched village footbridge (`ENV_Bridge_Village`), wooden fjord pier + moored rowboat (`ENV_Dock_FjordPier`, `ENV_Dock_Rowboat`), Dragon-prow striped-sail Viking Longship (`ENV_Viking_Longship`), plaza stone well + paths + fences + 10 lantern posts + supply cart (`ENV_Village_PathsWellAndProps`), `105` varied pine/deadwood trees (`ENV_Forest_NordicPines`), mossy boulders/bushes/ferns/wildflowers (`ENV_Vegetation_RocksAndMeadow`), and translucent gradient-blended aurora ribbons (`ENV_Sky_AuroraRibbons`).
* **Visual Inspection Fixes**:
  1. Re-anchored mountain cones deeply (`bz = -6.0`) and smoothed geometry to eliminate hovering base gaps and stray shards.
  2. Upgraded `Mat_AuroraGlow` to vertical gradient alpha with `BLENDED` surface mode.
  3. Re-ordered stream bed carving after building-pad flattening so water flows cleanly from waterfall pool under the arched bridge into the fjord bay, and cleared submerged fence segments.
* **Verification & Export**: Verified `12` environment meshes (`55,016` tris; `209,556` total world tris across `125` meshes) and exported all 4 Sprint 6 GLBs into `blender/exports/sprint-6/`.

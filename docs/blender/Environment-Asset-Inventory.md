# ENVIRONMENT ASSET INVENTORY — SPRINT 1: TRAVELER'S HOME

**Source Blend:** `blender/VisualSecondBrain_World.blend`  
**Total Sprint 1 Assets:** `118` Meshes (`TH_*`), `3` Empties (`TH_Door_HingePivot`, `TH_Entrance_Trigger`, `TH_Interior_Spawn`), `4` Interior Lights (`TH_Light_*`)  
**Bounding Envelope:** `8.17m (X) x 9.97m (Y) x 6.50m (Z)`  
**Total Evaluated Triangles:** `25,204`  

---

## 1. Exterior Architecture (`Settlement/TravelerHome`)
* `TH_Ext_StoneFoundation`, `TH_Ext_FrontQuoin_0..5` — stone foundation perimeter & front facade quoins.
* `TH_Ext_PorchDeck`, `TH_Ext_StepLower`, `TH_Ext_StepUpper`, `TH_Ext_PorchPost_-1.45/1.45`, `TH_Ext_PorchRoof_-1/1`, `TH_Ext_PorchLogPile`, `TH_Ext_PorchLanternChain/Frame/Glow` — stepped timber porch, overhang, stacked firewood, and hanging entry lantern.
* `TH_Ext_WallFront_Left/Right/Lintel`, `TH_Ext_WallLeft_*`, `TH_Ext_WallRight_*`, `TH_Ext_WallBack_Left/Right`, `TH_Ext_CornerPost_*`, `TH_Ext_WallPlate_L/R`, `TH_Ext_TimberBattens` — framed exterior timber walls with punched doorway/window openings and siding battens.
* `TH_Ext_WinLeft_*`, `TH_Ext_WinRight_*` — mullioned timber window frames, headers, sills, and transparent glass (`Mat_WindowGlass`).
* `TH_Ext_Gable_Front/Back`, `TH_Ext_GableBargeboards`, `TH_Ext_GableHorn_F_*/B_*`, `TH_Ext_Rafter_0..7_*`, `TH_Ext_RoofSheathing_*`, `TH_Ext_ShingleCourse_-1/1_0..5`, `TH_Ext_RidgeBeam` — steep gabled roof with 6 overlapping slate courses per slope and crossed Nordic ridge horns.
* `TH_Ext_ChimneyBreastBase`, `TH_Ext_ChimneyStack`, `TH_Ext_ChimneyCap` — stepped back-wall masonry chimney stack.
* `TH_Ext_DoorFrameL`, `TH_Ext_DoorFrameR` — chamfered jambs flanking `-Y` doorway.

## 2. Interior Architecture (`Interiors/TravelerHome_Interior`)
* `TH_Int_FloorPlanks` — `20` rows of staggered beveled oak & walnut planks (`z = 0.36..0.42`).
* `TH_Int_TimberStructure` — `2` heavy king-post collar trusses framing the picture window cleanly (`y = +-1.65`), `14` interior sloped rafters, corner pilasters, baseboards, and dado trim.
* `TH_Int_FireplaceStonework`, `TH_Int_FireplaceMantel`, `TH_Int_FirewoodLogs` — raised cobblestone hearth apron, stone firebox piers, tapered chimney breast, heavy timber mantel with corbels, carved Nordic relief medallion plaque, iron andirons, and stacked logs.

## 3. Furniture, Props & Decorations (`Props/Furniture`, `Decorations`, `Props`)
* `TH_Bed_Main` (`Furniture`) — carved four-post bedframe, blue linen mattress, red wool quilt, sculpted draped fleece pelt throw (`Mat_WoolFur`), and twin pillows.
* `TH_Chair_Desk` (`Furniture`) — angled timber spindle/slat chair with fur seat pad beside desk.
* `TH_Chest_Storage` (`Furniture`) — oak & forged-iron storage chest base (`-2.12, 0.12, 0.42`).
* `TH_Prop_FloorRug` (`Props`) — tri-tone woven hearth rug with fringe tassels (`0.0, 1.48, 0.432`).
* `TH_Props_NordicClutter` (`Decorations`) — coopered oak barrel with iron hoops, hearthside ceramic jug, 2 hanging woven coiled baskets by chimney, and 2 painted round wall shields with iron bosses.

## 4. Lighting Fixtures & Light Nodes (`Lighting`)
* `TH_Lighting_BeamChandelier` — suspended wrought-iron wheel chandelier with 6 tallow candles & flame cones.
* `TH_Lighting_WallSconces` — twin forged-iron candle sconces flanking the fireplace breast.
* `TH_Light_Fireplace`, `TH_Light_Chandelier`, `TH_Light_DeskCandle` — warm point lights exported via `KHR_lights_punctual` (`TH_Light_WindowFill` area fill used for Blender viewport look-dev only).

## 5. Interactive Objects & Spatial Markers (`InteractiveObjects`)
* `TH_Door_HingePivot` (Empty at `(-0.58, -3.60, 0.36)`) with children `TH_Door_Plank_0..3`, `TH_Door_IronStrap_0.42/1.58`, `TH_Door_IronHandle`.
* `TH_Fire_Embers` (`(0.0, 3.08, 0.57)`) & `TH_Fire_Flames` (`(0.0, 3.08, 0.68)`).
* `TH_Desk_Workspace` (`(2.42, -0.05)` zone) & `TH_Desk_OpenJournal` (open leather book, brass inkwell, quill, candlestick, sea-glass curiosity tray).
* `TH_Chest_Lid_Pivot` (hinge origin at `(-2.12, 0.39, 0.90)`).
* `TH_Bookshelf_Main` (`(-2.72, -2.05, 0.42)`) — 4-tier walnut bookcase populated with multi-colored leather/cloth books.
* `TH_WallMap_Board` (`(2.05, 3.43, 1.62)`) — framed fjord parchment map, brass compass rose, and pinned task notes.
* `TH_Entrance_Trigger` (`(0.0, -3.95, 0.36)`) & `TH_Interior_Spawn` (`(0.0, -2.45, 0.42)`).

---

# ENVIRONMENT ASSET INVENTORY — SPRINT 2: BLACKSMITH WORKSHOP (IDEAS)

**Village Offset in Master Blend (`BS_Root`):** `(14.5, 2.5, 0.0)` (exported GLBs centered cleanly at `(0, 0, 0)`)  
**Total Sprint 2 Assets:** `25` Mesh Objects (`BS_*`), `7` Empties (`BS_Root`, `BS_Door_L_HingePivot`, `BS_Door_R_HingePivot`, `BS_Entrance_Trigger`, `BS_Interior_Spawn`, `BS_Sparks_AnvilAnchor`, `BS_Smoke_ChimneyAnchor`), `3` Point Lights (`BS_Light_*`)  
**Bounding Envelope (`BS_*` Exterior):** `10.69m (X) x 10.45m (Y) x 7.58m (Z)` (including lean-to yard & forge chimney stack)  
**Total Evaluated Triangles:** `22,776`

* **Exterior (`Settlement/Blacksmith`)**: `BS_Ext_FoundationAndForgeStack`, `BS_Ext_TimberWallsAndFraming`, `BS_Ext_RoofAndSlates`, `BS_Ext_WindowsAndSign`.
* **Interior (`Interiors/Blacksmith_Interior`)**: `BS_Int_FloorStoneAndTimbers`, `BS_Int_TimberTrusses`, `BS_Forge_FurnaceBase`, `BS_Forge_MetalHood`.
* **Furniture, Tools & Props (`Props/*`)**: `BS_Anvil_Stump`, `BS_Forge_BellowsStand`, `BS_Prop_QuenchTrough`, `BS_Tools_WallRackAndChains`, `BS_Grindstone_Frame`, `BS_Props_BarrelsCoalAndYard`.
* **Lighting (`Lighting.001`)**: `BS_Lighting_ForgeLanterns`, `BS_Light_ForgeGlow`, `BS_Light_AnvilHeat`, `BS_Light_BenchLantern`.
* **Interactive & VFX Nodes (`InteractiveObjects`)**: `BS_Door_L_HingePivot` + `BS_Door_L_Leaf`, `BS_Door_R_HingePivot` + `BS_Door_R_Leaf`, `BS_Forge_Coals`, `BS_Forge_Flames`, `BS_Forge_Bellows_Pivot`, `BS_Anvil_Main`, `BS_Workbench_Planning`, `BS_Archive_Rack`, `BS_Workbench_Unfinished`, `BS_Grindstone_Wheel`, `BS_Entrance_Trigger`, `BS_Interior_Spawn`, `BS_Sparks_AnvilAnchor`, `BS_Smoke_ChimneyAnchor`.

---

# ENVIRONMENT ASSET INVENTORY — SPRINT 3: LONGHOUSE (CONVERSATIONS)

**Village Offset in Master Blend (`LH_Root`):** `(0.0, 21.5, 0.0)` (exported GLBs centered cleanly at `(0, 0, 0)`)  
**Total Sprint 3 Assets:** `19` Mesh Objects (`LH_*`), `5` Empties (`LH_Root`, `LH_Door_L_HingePivot`, `LH_Door_R_HingePivot`, `LH_Entrance_Trigger`, `LH_Interior_Spawn`), `4` Point Lights (`LH_Light_*`)  
**Bounding Envelope (`LH_*` Exterior):** `12.59m (X) x 18.48m (Y) x 11.10m (Z)`  
**Total Evaluated Triangles:** `32,648`

* **Exterior (`Settlement/Longhouse`)**: `LH_Ext_StonePlinthAndSteps`, `LH_Ext_TimberWallsAndPorch`, `LH_Ext_GrandRoofAndFinials`, `LH_Ext_WindowsAndBraziers`.
* **Interior (`Interiors/Longhouse_Interior`)**: `LH_Int_FloorNaveAndStraw`, `LH_Int_GreatNaveTimber`, `LH_Int_GrandHearth`.
* **Furniture, Feastware & Decor (`Props/*`)**: `LH_Tables_DiningHall`, `LH_Props_FeastAndCandles`, `LH_Props_BarrelsAndShields`.
* **Lighting (`Lighting.001`)**: `LH_Lighting_WheelChandeliers`, `LH_Light_HearthFire`, `LH_Light_Chandelier_F`, `LH_Light_Chandelier_B`, `LH_Light_AlcoveWarm`.
* **Interactive (`InteractiveObjects`)**: `LH_Door_L_HingePivot` + `LH_Door_L_Leaf`, `LH_Door_R_HingePivot` + `LH_Door_R_Leaf`, `LH_Fire_Embers`, `LH_Fire_Flames`, `LH_Archive_Chronicles`, `LH_Journal_HighTable`, `LH_Meeting_Booth`, `LH_Notes_Corner`, `LH_Entrance_Trigger`, `LH_Interior_Spawn`.

---

# ENVIRONMENT ASSET INVENTORY — SPRINT 4: SANCTUARY (REFLECTIONS)

**Village Offset in Master Blend (`SR_Root`):** `(-25.5, 13.5, 0.0)`, Z rotation `-36 deg` (exported GLBs centered cleanly at `(0, 0, 0)`)  
**Total Sprint 4 Assets:** `17` Mesh Objects (`SR_*`), `4` Empties (`SR_Root`, `SR_Door_HingePivot`, `SR_Entrance_Trigger`, `SR_Interior_Spawn`), `4` Point Lights (`SR_Light_*`)  
**Bounding Envelope (`SR_*` Exterior):** `13.27m (X) x 13.56m (Y) x 7.31m (Z)` (including rotated bounding projection / balcony deck & skylight lantern)  
**Total Evaluated Triangles:** `13,272`

* **Exterior (`Settlement/Sanctuary`)**: `SR_Ext_TerraceAndPlinth`, `SR_Ext_WallsAndWindows`, `SR_Ext_RoofAndSkylight`.
* **Interior (`Interiors/Sanctuary_Interior`)**: `SR_Int_FloorAndRug`, `SR_Int_TimberArchesAndCarvings`, `SR_Int_CalmHearth`.
* **Furniture, Plants & Decor (`Props/*`)**: `SR_Chair_Sanctuary`, `SR_Props_IndoorPlants`.
* **Lighting (`Lighting.001`)**: `SR_Lighting_SanctuaryLanterns`, `SR_Light_SkylightFill`, `SR_Light_FjordDaylight`, `SR_Light_HearthSoft`, `SR_Light_CandleCalm`.
* **Interactive (`InteractiveObjects`)**: `SR_Door_HingePivot` + `SR_Door_Leaf`, `SR_Fire_Embers`, `SR_Fire_Flames`, `SR_Desk_Reflection`, `SR_Meditation_Corner`, `SR_Journal_Lectern`, `SR_Archive_MemoryCabinet`, `SR_Shelf_GrowthRecords`, `SR_Entrance_Trigger`, `SR_Interior_Spawn`.

---

# ENVIRONMENT ASSET INVENTORY — SPRINT 5: ELDER'S LIBRARY (KNOWLEDGE)

**Village Offset in Master Blend (`EL_Root`):** `(24.5, 14.5, 0.0)`, Z rotation `+32 deg` (exported GLBs centered cleanly at `(0, 0, 0)`)  
**Total Sprint 5 Assets:** `18` Mesh Objects (`EL_*`), `5` Empties (`EL_Root`, `EL_Door_L_HingePivot`, `EL_Door_R_HingePivot`, `EL_Entrance_Trigger`, `EL_Interior_Spawn`), `4` Point Lights (`EL_Light_*`)  
**Bounding Envelope (`EL_*` Exterior):** `18.86m (X) x 19.17m (Y) x 13.12m (Z)` (including rotated projection & skylight cupola finial)  
**Total Evaluated Triangles:** `53,148`

* **Exterior (`Settlement/ElderLibrary`)**: `EL_Ext_StoneBaseAndStairs`, `EL_Ext_TwoStoryWallsAndWindows`, `EL_Ext_RoofAndSkylightDome`.
* **Interior (`Interiors/ElderLibrary_Interior`)**: `EL_Int_FloorAndCupolaRing`, `EL_Int_GalleryBalconyAndDome`, `EL_Stairs_Spiral_L`, `EL_Stairs_Spiral_R`.
* **Books, Furniture & Props (`Books`, `Props/*`)**: `EL_Bookshelves_Tall`, `EL_Prop_Ladders`, `EL_Chairs_ReadingLounge`.
* **Lighting (`Lighting.001`)**: `EL_Lighting_AstrolabeChandelier`, `EL_Light_SkylightSun`, `EL_Light_ChandelierGold`, `EL_Light_StudyL`, `EL_Light_StudyR`.
* **Interactive (`InteractiveObjects`)**: `EL_Door_L_HingePivot` + `EL_Door_L_Leaf`, `EL_Door_R_HingePivot` + `EL_Door_R_Leaf`, `EL_Desk_KnowledgeSearch`, `EL_Table_ReadingStudy_L`, `EL_Bench_TechnicalDocs`, `EL_Archive_Cabinet`, `EL_Gallery_Collections`, `EL_Entrance_Trigger`, `EL_Interior_Spawn`.

---

# ENVIRONMENT ASSET INVENTORY — SPRINT 6: EXTERIOR WORLD

**Total Sprint 6 Objects:** `12` Mesh Assemblies (`ENV_*`), `1` Cinematic Hero Camera (`ENV_Cam_WorldHero`), `55,016` Evaluated Triangles  
**Total Scene Combined (`Sprints 1–6` in `VisualSecondBrain_World.blend`):** `125` Mesh Objects, `209,556` Triangles, `44` Materials

* **Terrain & Mountains (`Terrain`, `Mountains`)**: `ENV_Terrain_Valley` (`184m x 184m` multi-material grass, dirt, rock, snow terrain with leveled `z = 0.0` building pads), `ENV_Mountains_CragPeaks` (deeply grounded perimeter peaks `Z = 34..62m`).
* **Water, Waterfall & Maritime (`Water`, `Environment`)**: `ENV_Water_FjordAndStream` (`z = -1.65m` fjord bay & `-1.48m` stream shader mesh), `ENV_Water_Waterfall` (twin East cliff cascades + rocky outcrops + plunge pool), `ENV_Dock_FjordPier`, `ENV_Viking_Longship` (dragon prow, striped square sail, 12 rowing shields), `ENV_Dock_Rowboat`.
* **Village Infrastructure (`Environment`)**: `ENV_Bridge_Village` (arched timber/stone footbridge with corner lanterns), `ENV_Village_PathsWellAndProps` (connecting paths, plaza cobblestone well, split-rail fences, 10 street lantern posts, supply cart, hay bales), `ENV_Sky_AuroraRibbons` (translucent green-to-violet northern lights).
* **Forests, Flora & Rocks (`Forests`, `Vegetation`)**: `ENV_Forest_NordicPines` (`105` varied spruce/pine & dead snag trees), `ENV_Vegetation_RocksAndMeadow` (mossy boulders, bushes, ferns, wildflowers, fallen logs, stumps).

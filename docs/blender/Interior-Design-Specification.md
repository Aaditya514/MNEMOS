# INTERIOR DESIGN SPECIFICATION — TRAVELER'S HOME

## Visual Reference Alignment
Inspired by the rustic Nordic cottage interior references (`media_1796289096383_c067b236.png` hearth, carved relief plaque, fur throws, hanging baskets, shields, exposed rafters; `media_1796289096364_439e3237.jpg` bright picture-window craft/study desk overlooking the fjord).

## Spatial Zones & Visual Second Brain Bindings

| Zone | Blender Coordinates (Approx) | Key Props & Architecture | Second Brain Function |
| :--- | :--- | :--- | :--- |
| **Entry & Threshold** | `(0.0, -3.95..-2.45, 0.42)` | `TH_Entrance_Trigger`, `TH_Door_HingePivot`, `TH_Interior_Spawn`, oak front barrel (`TH_Props_NordicClutter`) | Building entry/exit transition & player spawn |
| **Hearth & Gathering Core** | `(0.0, 1.48..3.42, 0.42..5.2)` | `TH_Int_FireplaceStonework`, `TH_Int_FireplaceMantel` (carved rune medallion), `TH_Int_FirewoodLogs`, `TH_Fire_Embers`, `TH_Fire_Flames`, `TH_Prop_FloorRug`, ceramic pitcher | Home ambiance & hearth idle/focus toggle |
| **Window Workspace** | `(1.68..2.95, -0.95..0.95, 0.42)` | `TH_Desk_Workspace`, `TH_Chair_Desk`, `TH_Desk_OpenJournal` (quill, inkwell, brass candle, sea-glass curio tray) facing `+X` window | **Personal Dashboard**, **Daily Tasks**, **Quick Capture** |
| **Sleeping & Fur Alcove** | `(-2.87..-1.67, 0.70..2.70, 0.42)` | `TH_Bed_Main` (carved four-poster timber frame, red wool blanket, draped sculpted fur throw, dual pillows) | Narrative rest / day-night mood anchor |
| **Storage Chest** | `(-2.12, 0.12, 0.42)` | `TH_Chest_Storage` + interactive `TH_Chest_Lid_Pivot` (opens upward `-55 deg` local X / Three.js `-X`) | **Personal Collections** archive |
| **Library Corner** | `(-2.72, -2.05, 0.42)` | `TH_Bookshelf_Main` with 4 shelves of varied tilted/upright volumes | **Goals** & saved reading notes |
| **Planning Wall** | `(2.05, 3.43, 1.62)` | `TH_WallMap_Board` (framed fjord map, brass compass pin, pinned parchment task notes) | **Calendar** & milestones |

## Lighting Design
* **Warm Core (`TH_Light_Fireplace`)**: `280 W`, warm amber `(1.0, 0.56, 0.22)` at `(0.0, 2.82, 0.96)` casting cozy floor & rug bounce shadows.
* **Overhead Wheel Chandelier (`TH_Light_Chandelier`)**: `140 W`, candle gold `(1.0, 0.72, 0.38)` at `(0.0, 0.0, 2.95)`.
* **Desk Candle Accent (`TH_Light_DeskCandle`)**: `45 W`, `(1.0, 0.74, 0.40)` at `(2.36, 0.42, 1.52)` highlighting `TH_Desk_OpenJournal`.
* **Daylight Fill (`TH_Light_WindowFill`, Blender only)**: `160 W` cool fjord sky fill `(0.72, 0.86, 1.0)` entering through `+X` picture window.

---

# INTERIOR DESIGN SPECIFICATION — BLACKSMITH WORKSHOP (IDEAS)

## Spatial Zones & Visual Second Brain Bindings

| Zone | Local Workshop Coordinates | Key Assets | Second Brain Ideas Mapping |
| :--- | :--- | :--- | :--- |
| **Forge & Anvil Core** | `(-3.55..-1.15, 0.85..3.10, 0.34)` | `BS_Forge_FurnaceBase`, `BS_Forge_MetalHood`, `BS_Forge_Coals`, `BS_Forge_Flames`, `BS_Forge_Bellows_Pivot` on `BS_Forge_BellowsStand`, `BS_Anvil_Main` (glowing blade & hammer) on `BS_Anvil_Stump`, `BS_Sparks_AnvilAnchor`, `BS_Prop_QuenchTrough` | **Idea Creation** |
| **Planning Bench** | `(+2.75, 0.0, 0.34)` | `BS_Workbench_Planning` (vise, parchment schematics, rolled blueprints, specimen ingots, brass lantern) by wide barred window | **Project Planning** |
| **Archive Wall** | `(+2.25, +3.45, 0.34)` | `BS_Archive_Rack` (3-tier iron/oak rack, bound folios, prototype ingot stacks, archive crates) | **Idea Archive** |
| **Prototype Bench** | `(+2.45, -3.05, 0.34)` | `BS_Workbench_Unfinished` (sword tang blanks, axe billet, bronze casting, sketch sheet) | **Unfinished Ideas** |
| **Craft & Prep** | `(-2.75..-0.45, -3.25..+4.18, 0.34)` | `BS_Tools_WallRackAndChains` (tongs, hammers, draped chains), `BS_Grindstone_Frame` / `BS_Grindstone_Wheel`, coal bin & barrels | Environmental storytelling |

## Lighting Design
* `BS_Light_ForgeGlow`: `380 W`, fiery orange-red `(1.0, 0.38, 0.08)` inside brick firebox.
* `BS_Light_AnvilHeat`: `140 W`, amber `(1.0, 0.58, 0.22)` illuminating anvil, bellows, and stone floor.
* `BS_Light_BenchLantern`: `110 W`, warm lantern light `(1.0, 0.74, 0.42)` over Project Planning workbench.

---

# INTERIOR DESIGN SPECIFICATION — LONGHOUSE (CONVERSATIONS)

Inspired by the Nordic Mead Hall interior (`media_1796289096321_9770e531.jpg`) featuring tall carved colonnade pillars, twin hanging iron wheel chandeliers, long banquet tables with fur-draped benches, painted wall shields, barrels, and a central arched stone fireplace.

## Spatial Zones & Visual Second Brain Bindings

| Zone | Local Coordinates | Key Assets | Conversations Mapping |
| :--- | :--- | :--- | :--- |
| **Central Hearth & Nave** | `(0.0, -4.5..7.55, 0.48)` | `LH_Int_GreatNaveTimber`, `LH_Int_GrandHearth` (crossed battle axes above mantel), `LH_Fire_Embers`, `LH_Fire_Flames`, `LH_Tables_DiningHall`, `LH_Props_FeastAndCandles`, twin `LH_Lighting_WheelChandeliers` | Communal gathering hall |
| **Chronicle Archive** | `(-4.25, +5.25, 0.54)` | `LH_Archive_Chronicles` (scrolls, chronicle folios, brass archivist bell) | **Conversation Archive** |
| **Speaker's Journal Table** | `(+4.15, +5.15, 0.54)` | `LH_Journal_HighTable` (open ledger, inkwell, high-back fur-cushioned chieftain chair) | **Journal Table** |
| **Colonnade Meeting Booth** | `(-4.15, -0.30, 0.54)` | `LH_Meeting_Booth` (round oak meeting table, fur settles, record slates, candle) | **Meeting Records** |
| **Quiet Notes Alcove** | `(+4.15, -4.25, 0.54)` | `LH_Notes_Corner` (woven blue rug, settle bench, small oak desk, leather journal & scrolls) | **Personal Notes** |

## Lighting Design
* `LH_Light_HearthFire`: `420 W` warm firelight `(1.0, 0.46, 0.14)` inside back hearth.
* `LH_Light_Chandelier_F` & `LH_Light_Chandelier_B`: Twin `260 W` warm chandelier glows `(1.0, 0.72, 0.34)` along central aisle.
* `LH_Light_AlcoveWarm`: `110 W` accent fill `(1.0, 0.74, 0.42)` over Speaker's Journal alcove.

---

# INTERIOR DESIGN SPECIFICATION — SANCTUARY (REFLECTIONS)

Designed for quiet contemplation, natural daylight, and open fjord views in contrast to the active forge and communal longhouse.

## Spatial Zones & Visual Second Brain Bindings

| Zone | Local Coordinates | Key Assets | Reflections Mapping |
| :--- | :--- | :--- | :--- |
| **Fjord Overlook Desk** | `(0.0, 1.54..2.38, 0.42)` | `SR_Desk_Reflection`, `SR_Chair_Sanctuary` facing `+Y` panoramic fjord window (open journal, quill, brass hourglass, candle) | **Reflection Writing Desk** |
| **Daily Journal Stand** | `(-1.85, -2.05, 0.42)` | `SR_Journal_Lectern` near entrance holding illuminated open leather ledger | **Daily Reflection Journal** |
| **Memory Cabinet** | `(3.15, -0.25, 0.42)` | `SR_Archive_MemoryCabinet` (ceramic memory urns, keepsake crystals, cloth-bound volumes) | **Memory Archive** |
| **Growth Records Wall** | `(-3.22, -2.45, 0.42)` | `SR_Shelf_GrowthRecords` (chronicle books, botanical specimen shelf, beeswax candle) | **Personal Growth Records** |
| **Meditation Corner** | `(-2.35, 1.05, 0.42)` | `SR_Meditation_Corner` (platform, linen cushions, fur throw, brass singing bowl, tea tray, candles) + `SR_Props_IndoorPlants` + `SR_Int_CalmHearth` | Tranquil stillness & ambient calm |

## Lighting Design
* `SR_Light_SkylightFill` (`240 W`, cool skylight `(0.78, 0.90, 1.0)`) & `SR_Light_FjordDaylight` (`180 W`, `(0.82, 0.92, 1.0)`) pouring natural ambient light over the circular meditation rug & desk.
* `SR_Light_HearthSoft` (`180 W`, warm amber `(1.0, 0.62, 0.28)`) & `SR_Light_CandleCalm` (`75 W`, `(1.0, 0.76, 0.44)`).

---

# INTERIOR DESIGN SPECIFICATION — ELDER'S LIBRARY (KNOWLEDGE)

Inspired by the grand multi-level cupola library reference (`media_1796289096371_8934e4ca.jpg`), combining soaring vaulted glass daylight, golden railings, spiral stairs, towering double-tier shelves, and cozy leather study armchairs.

## Spatial Zones & Visual Second Brain Bindings

| Zone | Local Coordinates | Key Assets | Knowledge Mapping |
| :--- | :--- | :--- | :--- |
| **Central Astrolabe Index** | `(0.0, -0.35, 0.48)` | `EL_Desk_KnowledgeSearch` (octagonal table, spinning golden armillary sphere, crystal prism core, master index tomes) | **Knowledge Search** |
| **Left Reading Lounge** | `(-2.05, -3.15, 0.48)` | `EL_Table_ReadingStudy_L` + leather armchairs (`EL_Chairs_ReadingLounge`), shaded brass scholar lamp, rare stacks | **Books and Documents** |
| **Right Drafting Desk** | `(+2.05, -3.15, 0.48)` | `EL_Bench_TechnicalDocs` + leather lounge chairs, spread technical schematics, rolled blueprints, shaded lamp | **Technical Documentation** |
| **Archive Apothecary Chest** | `(+4.45, +4.15, 0.48)` | `EL_Archive_Cabinet` (6 brass-handled resource drawers & rolled map scroll cubbies) | **Saved Resources** |
| **Upper Gallery Display** | `(0.0, +4.45, 4.00)` | `EL_Gallery_Collections` (velvet collector showcase table, heirloom codex, gilded lectern beneath dome arch) | **Knowledge Collections** |

## Lighting Design
* `EL_Light_SkylightSun` (`460 W`, golden sun `(1.0, 0.90, 0.66)`) pouring directly through the rotunda skylight cupola.
* `EL_Light_ChandelierGold` (`320 W`, `(1.0, 0.76, 0.40)`) & twin study lamp pools (`EL_Light_StudyL`, `EL_Light_StudyR` `140 W` each).

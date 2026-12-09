# BLENDER EXPORT STANDARDS & THREE.JS INTEGRATION PIPELINE

## GLB Export Rules
1. **Coordinate System**: Build in Blender (`Z-Up`, Front facing `-Y`) and export with `export_yup=True` so Three.js loads Front facing `+Z` and Height along `+Y`.
2. **Transforms**: Apply modifiers (`export_apply=True`, keeping `EdgeSplit` crisp on box beams/masonry without modifying hinge origins like `TH_Door_HingePivot` and `TH_Chest_Lid_Pivot`).
3. **Origin Convention**:
   * Full buildings: Ground center at `(0, 0, 0)`.
   * Hinged doors: Origin at hinge vertical edge (`TH_Door_HingePivot` at `(-0.58, -3.60, 0.36)`).
   * Hinged chest lids: Origin at back hinge edge (`TH_Chest_Lid_Pivot` at `(-2.12, 0.39, 0.90)`).
   * Animated flames: Origin at firebox log base (`TH_Fire_Flames` at `(0.0, 3.08, 0.68)`).
4. **Packed PBR Textures & UVs**: All textured materials use seamless `256x256` packed `bpy.data.images` (`Tex_Mat_*`) wired into `Principled BSDF` (`Base Color` + representative fallback RGB/roughness) with triplanar box `UVMap` coordinates so Three.js `MeshStandardMaterial` preserves surface grain cleanly inside `.glb`.
5. **Light & Camera Filtering**:
   * Exclude scene preview objects (`Preview_Sun`, temporary cameras) from exports.
   * Export only interior point lights (`TH_Light_Fireplace`, `TH_Light_Chandelier`, `TH_Light_DeskCandle` via `export_lights=True` in interior/complete bundles); keep `exterior`, `door`, and `interactive` bundles light-free.

## Sprint 1 Exported Archives (`blender/exports/sprint-1/`)
| Archive | Contents | Size |
| :--- | :--- | :--- |
| `traveler-home-exterior.glb` | `TravelerHome` exterior architecture, roof shingles, chimney, porch, mullions | `1,135,688` bytes (`1,109.1 KB`) |
| `traveler-home-interior.glb` | Interior floorboards, beams, stone hearth, mantel, bed, chair, chest base, rug, clutter, chandelier, sconces, point lights | `1,505,648` bytes (`1,470.4 KB`) |
| `traveler-home-door.glb` | `TH_Door_HingePivot` + oak planks, forged iron straps, iron handle | `188,568` bytes (`184.1 KB`) |
| `traveler-home-interactive.glb` | `InteractiveObjects` collection (door, embers, flames, desk, journal, chest lid, bookshelf, wall map, triggers/spawns) | `700,104` bytes (`683.7 KB`) |
| `traveler-home-complete.glb` | Complete combined Sprint 1 Traveler's Home bundle | `2,484,052` bytes (`2,425.8 KB`) |

## Sprint 2 Exported Archives (`blender/exports/sprint-2/`)
| Archive | Contents | Size |
| :--- | :--- | :--- |
| `blacksmith-exterior.glb` | `BS_Ext_*` stonework, smoked timber walls, slate roof, chimney tower, lean-to yard, hanging sign | `1,029,456` bytes (`1,005.3 KB`) |
| `blacksmith-interior.glb` | Flagstone/timber floor, collar trusses, brick/stone furnace, metal hood, anvil stump, bellows stand, quench trough, tool racks, barrels, lanterns, point lights | `1,541,884` bytes (`1,505.7 KB`) |
| `blacksmith-door.glb` | `BS_Door_L_HingePivot` / `BS_Door_R_HingePivot` + heavy oak plank & iron strap leaves | `197,024` bytes (`192.4 KB`) |
| `blacksmith-interactive.glb` | `BS_*` interactive nodes (double doors, furnace coals/flames, bellows, anvil, planning workbench, archive rack, unfinished bench, grindstone wheel, sparks/smoke/spawn empties) | `1,002,148` bytes (`978.7 KB`) |
| `blacksmith-complete.glb` | Complete combined Sprint 2 Blacksmith Workshop bundle centered at `(0, 0, 0)` | `2,466,952` bytes (`2,409.1 KB`) |

## Sprint 3 Exported Archives (`blender/exports/sprint-3/`)
| Archive | Contents | Size |
| :--- | :--- | :--- |
| `longhouse-exterior.glb` | `LH_Ext_*` stave hall architecture, stone steps, rear chimney, roof steeple & finials, braziers | `994,812` bytes (`971.5 KB`) |
| `longhouse-interior.glb` | Nave floor & straw scatter, carved pillars & rafters, grand hearth, banquet tables & fur benches, feastware, twin wheel chandeliers, barrels, painted shields, 4 lights | `2,370,176` bytes (`2,314.6 KB`) |
| `longhouse-door.glb` | `LH_Door_L_HingePivot` / `LH_Door_R_HingePivot` + heavy portal oak leaves | `211,420` bytes (`206.5 KB`) |
| `longhouse-interactive.glb` | `LH_*` interactive nodes (double portal doors, hearth embers/flames, archive chronicles, journal table, meeting booth, personal notes, entrance/spawn empties) | `880,240` bytes (`859.6 KB`) |
| `longhouse-complete.glb` | Complete combined Sprint 3 Longhouse bundle centered at `(0, 0, 0)` | `3,222,040` bytes (`3,146.5 KB`) |

## Sprint 4 Exported Archives (`blender/exports/sprint-4/`)
| Archive | Contents | Size |
| :--- | :--- | :--- |
| `sanctuary-exterior.glb` | `SR_Ext_*` stone plinth & reflection basin, fjord balcony deck, panoramic window wall, skylight monitor roof | `684,284` bytes (`668.2 KB`) |
| `sanctuary-interior.glb` | Pale oak floor, circular meditation rug, arched trusses, calm hearth, potted botanicals, chair, sanctuary lanterns, 4 lights | `943,544` bytes (`921.4 KB`) |
| `sanctuary-door.glb` | `SR_Door_HingePivot` + carved oak & glass-lancet door leaf | `90,512` bytes (`88.4 KB`) |
| `sanctuary-interactive.glb` | `SR_*` interactive nodes (door, embers, flames, reflection desk, meditation corner, journal lectern, memory cabinet, growth records shelf, empties) | `702,584` bytes (`686.1 KB`) |
| `sanctuary-complete.glb` | Complete combined Sprint 4 Sanctuary bundle centered at `(0, 0, 0)` | `1,708,596` bytes (`1,668.6 KB`) |

## Sprint 5 Exported Archives (`blender/exports/sprint-5/`)
| Archive | Contents | Size |
| :--- | :--- | :--- |
| `elder-library-exterior.glb` | `EL_Ext_*` 2-story archive exterior, stone steps, rune obelisks, arched windows, glass cupola skylight dome | `1,212,720` bytes (`1,184.3 KB`) |
| `elder-library-interior.glb` | Parquet sunburst floor, U-shaped 2nd-story gallery & golden railings, twin spiral stairs, tall double-tier bookshelves, rolling ladders, leather armchairs, astrolabe chandelier, 4 lights | `2,899,788` bytes (`2,831.8 KB`) |
| `elder-library-door.glb` | `EL_Door_L_HingePivot` / `EL_Door_R_HingePivot` + walnut & gold-trim portal door leaves | `175,468` bytes (`171.4 KB`) |
| `elder-library-interactive.glb` | `EL_*` interactive nodes (double doors, astrolabe search desk, reading table, technical bench, resource cabinet, gallery collections lectern, empties) | `604,920` bytes (`590.7 KB`) |
| `elder-library-complete.glb` | Complete combined Sprint 5 Elder's Library bundle centered at `(0, 0, 0)` | `4,113,180` bytes (`4,016.8 KB`) |

## Sprint 6 Exported Archives (`blender/exports/sprint-6/`)
| Archive | Contents | Size |
| :--- | :--- | :--- |
| `environment-terrain-water.glb` | `ENV_Terrain_Valley`, `ENV_Mountains_CragPeaks`, `ENV_Water_FjordAndStream`, `ENV_Water_Waterfall`, `ENV_Bridge_Village`, `ENV_Dock_FjordPier`, `ENV_Viking_Longship`, `ENV_Dock_Rowboat`, `ENV_Sky_AuroraRibbons` | `1,970,156` bytes (`1,924.0 KB`) |
| `environment-vegetation.glb` | `ENV_Forest_NordicPines` (`105` trees/snags), `ENV_Vegetation_RocksAndMeadow` (mossy boulders, bushes, ferns, wildflowers, fallen logs) | `1,442,064` bytes (`1,408.3 KB`) |
| `environment-village-props.glb` | `ENV_Village_PathsWellAndProps` (cobblestone/dirt roads, plaza well, split-rail fences, 10 lantern posts, supply cart, hay bales) | `1,290,348` bytes (`1,260.1 KB`) |
| `environment-complete.glb` | Complete combined Sprint 6 Nordic Exterior World environment | `4,019,144` bytes (`3,924.9 KB`) |

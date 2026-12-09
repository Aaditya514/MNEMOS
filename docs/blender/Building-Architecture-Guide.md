# BUILDING ARCHITECTURE GUIDE — SPRINT 1: TRAVELER'S HOME

## Coordinate & Footprint Specification (Blender World Space, 1 BU = 1 m)
* **Overall Exterior Bounds**: `X in [-4.08, +4.08]` (`8.17m`), `Y in [-5.30, +4.67]` (`9.97m` including front porch & rear chimney breast), `Z in [0.00, 6.50]` (`6.50m` to ridge horns/chimney cap).
* **Interior Clear Floor Bounds**: `X in [-3.08, +3.08]` (`6.16m` width), `Y in [-3.48, +3.48]` (`6.96m` depth).
* **Stone Foundation**: `Z in [0.00, 0.36]`; oak interior floorboards sit flush at `Z = 0.36..0.42` (`top surface Z = 0.42m`).
* **Wall Eave Height**: Top of wall plate at `Z = 2.76m`; interior collar tie clearance at `Z = 2.79m`; roof ridge interior clear apex at `Z = 5.40m`, exterior ridge peak at `Z = 5.63m`.

## Doorway & Swing Mechanics
* **Entrance Orientation**: `-Y` in Blender (`+Z` in Three.js after `export_yup=True` export).
* **Door Opening**: `X in [-0.58, +0.58]` (`1.16m` wide), `Z in [0.36, 2.38]` (`2.02m` clear height).
* **Hinge Pivot (`TH_Door_HingePivot`)**: Located precisely at the left door jamb hinge line `(-0.58, -3.60, 0.36)`.
* **Verified Swing Direction**: Rotating `TH_Door_HingePivot` around local `Z` by `-80 deg` in Blender (`-1.40 rad` around `Y` in Three.js) swings the leaf cleanly **inward** (`+Y` into interior), clearing both door jambs and porch steps with zero clipping.

## Window & Masonry Integration
* **Right Picture Window (`+X` Wall at `x = +3.20`)**: Clear view opening `Y in [-1.08, +1.08]`, `Z in [1.06, 2.24]` directly beside the Traveler's Writing Desk. Collar trusses (`y = +-1.65`) and interior dado rails frame the window edges without obstructing sightlines.
* **Left Window (`-X` Wall at `x = -3.20`)**: Opening `Y in [-0.58, +0.58]`, `Z in [1.16, 2.14]` lighting the bed & storage chest nook cleanly.
* **Fireplace & Back Chimney Integration (`+Y` Wall at `y = +3.60`)**: Exterior back wall includes a centered masonry bay (`X in [-0.95, +0.95]`) cleanly bridged from inside by `TH_Int_FireplaceStonework` (`max y <= 3.42m`) and from outside by `TH_Ext_ChimneyBreastBase` + `TH_Ext_ChimneyStack` (`Z in [0.0, 6.2m]`), preventing any cross-wall cobble poke-through.

---

# BUILDING ARCHITECTURE GUIDE — SPRINT 2: BLACKSMITH WORKSHOP

* **Village Placement (`VisualSecondBrain_World.blend`)**: Parented under `BS_Root` at `(14.5, 2.5, 0.0)`. GLBs export centered at `(0, 0, 0)`.
* **Interior Clear Floor Bounds**: `X in [-3.68, +3.68]`, `Y in [-4.20, +4.20]`, floor surface `Z = 0.34m`.
* **Masonry & Smoked Timber Wall Construction**: Lower `Z in [0.34, 1.18]` cobblestone workshop base, upper smoked-timber walls up to top plate `Z = 3.24m`, roof ridge interior apex `Z = 6.26m`, exterior slate ridge `Z = 6.55m`.
* **Covered Side Work Yard**: Right-side outdoor stone apron + timber lean-to canopy (`X in [+3.95, +6.05]`, `Y in [-2.80, +2.80]`) storing firewood, coopered barrels, and iron/bronze ingot pallets.
* **Double Workshop Doors**: Clear opening `X in [-0.92, +0.92]` (`1.84m` wide) on front `-Y` wall (`y = -4.36`, `Z in [0.34, 2.56]`).
  * `BS_Door_L_HingePivot` at `(-0.92, -4.36, 0.34)` swings inward `+82 deg` Z.
  * `BS_Door_R_HingePivot` at `(+0.92, -4.36, 0.34)` swings inward `-82 deg` Z.
* **Forge Chimney Alignment**: Left-back interior masonry kiln & `BS_Forge_MetalHood` (`x = -3.62..-2.02`, `y = 1.32..3.12`) exhaust directly into exterior stepped stone/brick tower `BS_Ext_ForgeStack` rising to `Z = 7.58m`.

---

# BUILDING ARCHITECTURE GUIDE — SPRINT 3: LONGHOUSE

* **Village Placement (`VisualSecondBrain_World.blend`)**: Parented under `LH_Root` at `(0.0, 21.5, 0.0)` looking down the central village square. Exported `.glb` files center at `(0, 0, 0)`.
* **Interior Hall Clear Envelope**: `X in [-5.10, +5.10]` (`10.20m`), `Y in [-7.60, +7.60]` (`15.20m`), beaten-earth nave floor `Z = 0.48m`, raised oak colonnade platforms `Z = 0.54m`, collar beam height `Z = 4.96m`, ridge apex `Z = 8.32m`.
* **Stave Exterior Highlights**: Broad 3-step stone entrance stairway leading to carved portal lintel, twin exterior iron torch braziers, side clerestory-height leaded windows, steep 8-tier slate roof with central roof steeple monitor, crossed dragon-prow ridge finials (`Z = 11.10m`), and rear stepped stone chimney stack (`Y = 8.12m`).
* **Double Portal Doors**: Clear opening `X in [-1.12, +1.12]` (`2.24m`), `Z in [0.48, 3.05]`. `LH_Door_L_HingePivot` (`x=-1.12`) swings `+82 deg Z` inward; `LH_Door_R_HingePivot` (`x=+1.12`) swings `-82 deg Z` inward.

---

# BUILDING ARCHITECTURE GUIDE — SPRINT 4: SANCTUARY

* **Village Placement (`VisualSecondBrain_World.blend`)**: Parented under `SR_Root` at `(-25.5, 13.5, 0.0)`, `-36 deg Z` overlooking the outer-left fjord bluff cleanly separated from Traveler's Home and Longhouse.
* **Interior Clear Bounds**: `X in [-3.50, +3.50]`, `Y in [-3.60, +3.60]`, smooth oak planks top `Z = 0.42m`.
* **Fjord Panoramic Glass & Roof Skylight**: Full floor-to-rafter mullioned window bay across back `+Y` wall (`X in [-2.68, +2.68]`, `Z in [0.94, 2.86]`) opening onto a railed oak overlook deck (`Y in [+3.95, +5.45]`), paired with a wide left viewing window (`-X` wall) and central glass skylight crown (`Z = 6.45..7.28m`).
* **Entry Door (`SR_Door_HingePivot`)**: Jamb hinge at `(-0.60, -3.80, 0.42)`, `1.20m` oak door with brass hardware & upper leaded transom window swinging `-80 deg Z` inward.

---

# BUILDING ARCHITECTURE GUIDE — SPRINT 5: ELDER'S LIBRARY

* **Village Placement (`VisualSecondBrain_World.blend`)**: Parented under `EL_Root` at `(24.5, 14.5, 0.0)`, `+32 deg Z` on the outer-right crescent hillside.
* **Two-Story Spatial Envelope**: Clear interior `X in [-5.25, +5.25]`, `Y in [-5.65, +5.65]`, Lower Floor `Z = 0.48m`, Upper Gallery Walkway Floor `Z = 4.00m`, Eave Plate `Z = 7.18m`, Sunlit Octagonal Glass Rotunda Cupola `Z = 9.2..13.12m`.
* **Twin Helical Spiral Staircases**: `EL_Stairs_Spiral_L` (`(-2.30, 1.45, 0.48)`) and `EL_Stairs_Spiral_R` (`(+2.30, 1.45, 0.48)`) sweep 215 deg through 18 fanned oak treads & brass balusters cleanly through walkable railing gates (`y in [0.85, 2.05]`) onto the upper balcony.
* **Grand Portal Doors**: Clear opening `X in [-1.04, +1.04]`, `Z in [0.48, 3.05]`; `EL_Door_L_HingePivot` swings `+82 deg Z` inward, `EL_Door_R_HingePivot` swings `-82 deg Z` inward.

# MATERIAL LIBRARY — SPRINT 1

All `22` materials in `blender/VisualSecondBrain_World.blend` use standardized Principled BSDF graphs. Textured surfaces use embedded `256x256` seamless `bpy.data.images` (`Tex_Mat_*`) packed into the `.blend` and `.glb` files with triplanar box UVs (`UVMap`) and matching fallback `Base Color` values.

| Material Name | Texture Type | Roughness | Metallic | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `Mat_AgedOak` | `Tex_Mat_AgedOak` (linear grain) | `0.72` | `0.00` | Warm medium oak floorboards, porch, chest lid, desk top |
| `Mat_DarkWalnut` | `Tex_Mat_DarkWalnut` (linear grain) | `0.68` | `0.00` | Structural beams, window mullions, bed posts, mantel, bookshelf |
| `Mat_WeatheredTimber` | `Tex_Mat_WeatheredTimber` (linear grain) | `0.80` | `0.00` | Exterior siding walls, battens, gable paneling, firewood |
| `Mat_DarkOak` | `Tex_Mat_DarkOak` (linear grain) | `0.70` | `0.00` | Chest body timber planks |
| `Mat_RoughStone` | `Tex_Mat_RoughStone` (mineral speckle) | `0.88` | `0.00` | Chimney stack, fireplace piers, hearth flagstones |
| `Mat_MossyStone` | `Tex_Mat_MossyStone` (moss-tinted stone) | `0.90` | `0.00` | Foundation base, chimney cap, alternating hearth stones |
| `Mat_SlateRoof` | `Tex_Mat_SlateRoof` (shingle bands) | `0.78` | `0.05` | Cottage & porch roof shingle courses |
| `Mat_ForgedIron` | `Tex_Mat_ForgedIron` (dark hammered metal) | `0.48` | `0.85` | Door straps, handles, chandelier, sconces, chest bands, hoops |
| `Mat_WoolFur` | `Tex_Mat_WoolFur` (organic fur tuft) | `0.92` | `0.00` | Bed fur throw, chair seat pad, pillow accent, rug center |
| `Mat_WovenFabric_Red` | `Tex_Mat_WovenFabric_Red` (linen weave) | `0.88` | `0.00` | Wool blanket, hearth rug border, books, painted left shield |
| `Mat_WovenFabric_Blue` | `Tex_Mat_WovenFabric_Blue` (linen weave) | `0.88` | `0.00` | Mattress fabric, rug inner border, books, wall map fjord, right shield |
| `Mat_Parchment` | `Tex_Mat_Parchment` (aged grain) | `0.82` | `0.00` | Open journal pages, wall map parchment, note cards, light books |
| `Mat_Leather` | Principled solid dark brown | `0.58` | `0.00` | Journal binding cover, book spines |
| `Mat_CandleWax` | Principled warm tallow | `0.38` | `0.00` | Desk, chandelier, and sconce candles |
| `Mat_Ceramic` | Principled matte clay | `0.45` | `0.00` | Hearthside storage jug |
| `Mat_WovenReed` | Principled warm straw | `0.85` | `0.00` | Hanging coiled wall baskets |
| `Mat_AgedBrass` | Principled metallic brass | `0.32–0.42` | `0.85–0.90` | Inkwell, candlestick, wall map compass rose |
| `Mat_EmeraldCurio` | Transmissive faceted glass | `0.18` | `0.00` | Desk specimen curios (`Transmission Weight = 0.35`) |
| `Mat_WindowGlass` | Clear tinted glass | `0.05` | `0.00` | `Alpha = 0.28`, `Transmission Weight = 0.85` for window views |
| `Mat_HearthFlame` | Emissive flame shader | — | — | Warm fire orange emission (`TH_Fire_Flames`, candle tips, porch lantern glow) |
| `Mat_HearthEmbers` | Emissive coal glow | — | — | Deep charcoal + glowing orange ember core (`TH_Fire_Embers`) |
| `Mat_WarmGoldTrim` | Metallic gold trim | `0.38` | `0.75` | Accent trim shader in material library |

## Sprint 2 Blacksmith Material Additions (`28` Total Scene Materials)

| Material Name | Texture Type | Roughness | Metallic | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `Mat_SmokedTimber` | `Tex_Mat_SmokedTimber` (soot-dark wood grain) | `0.82` | `0.00` | Exterior walls, interior rafters, dark trusses |
| `Mat_DarkBrick` | `Tex_Mat_DarkBrick` (kiln brick bond) | `0.88` | `0.00` | Forge firebox arch, piers, chimney shaft tier |
| `Mat_SteelAnvil` | `Tex_Mat_SteelAnvil` (brushed steel) | `0.35` | `0.92` | Anvil body, hammer head, sword blanks, stacked ingots |
| `Mat_AshCharcoal` | `Tex_Mat_AshCharcoal` (dark soot) | `0.95` | `0.00` | Forge hearth pan, coal bunker fill, flue soot |
| `Mat_BronzeIngot` | `Tex_Mat_BronzeIngot` (warm metallic) | `0.32` | `0.88` | Prototype bronze ingots & castings |
| `Mat_HotMetal` | `Tex_Mat_HotMetal` (emissive heated steel) | `0.35` | `0.40` | Glowing workpiece on anvil, hot coals (`Emission = 6.0`) |

## Sprint 3 Longhouse Material Additions (`32` Total Scene Materials)

| Material Name | Texture Type | Roughness | Metallic | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `Mat_HallFloorDirt` | `Tex_Mat_HallFloorDirt` (beaten earth) | `0.92` | `0.00` | Longhouse central nave aisle floor |
| `Mat_GoldenStraw` | `Tex_Mat_GoldenStraw` (golden chaff) | `0.88` | `0.00` | Scattered hall straw floor tufts |
| `Mat_ShieldWhite` | `Tex_Mat_ShieldWhite` (painted bone-white) | `0.78` | `0.00` | Painted circular Nordic shields |
| `Mat_ShieldOchre` | `Tex_Mat_ShieldOchre` (yellow ochre) | `0.78` | `0.00` | Painted circular Nordic shields |

## Sprint 4 Sanctuary Material Additions (`35` Total Scene Materials)

| Material Name | Texture Type | Roughness | Metallic | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `Mat_BotanicalGreen` | `Tex_Mat_BotanicalGreen` (organic foliage) | `0.72` | `0.00` | Indoor potted fern crowns & botanical greenery |
| `Mat_WarmLinen` | `Tex_Mat_WarmLinen` (soft cream weave) | `0.88` | `0.00` | Meditation rug center, chair pads, contemplation cushion, open journal |
| `Mat_Terracotta` | `Tex_Mat_Terracotta` (warm clay) | `0.78` | `0.00` | Indoor earthenware plant pots |

## Sprint 6 World & Style-Harmony Material Additions (`44` Total Scene Materials)

| Material Name | Texture Type | Roughness | Notes |
| :--- | :--- | :--- | :--- |
| `Mat_WarmWindowGlow` | Principled solid warm amber | `0.15` | `Emission Strength = 4.2` for glowing loft/cottage/lantern windows |
| `Mat_NordicGrass` | `Tex_Mat_NordicGrass` | `0.90` | Lush valley meadow grass |
| `Mat_DirtPath` | `Tex_Mat_DirtPath` | `0.92` | Beaten soil paths & road edges |
| `Mat_NordicSnow` | `Tex_Mat_NordicSnow` | `0.45` | Snow-dusted alpine peaks |
| `Mat_FjordWater` | `Tex_Mat_FjordWater` | `0.08` | Deep fjord bay & stream (`Alpha = 0.84`, shader-ready) |
| `Mat_WaterfallFoam` | `Tex_Mat_WaterfallFoam` | `0.20` | Frothing cascade spray (`Emission = 0.45`) |
| `Mat_PineNeedles` | `Tex_Mat_PineNeedles` | `0.82` | Nordic spruce foliage cones |
| `Mat_PineBark` | `Tex_Mat_PineBark` | `0.90` | Pine trunks, logs & stumps |
| `Mat_AuroraGlow` | `Tex_Mat_AuroraGlow` (vertical alpha fade) | `0.20` | Blended emerald-to-violet Northern Lights (`Emission = 5.5`) |

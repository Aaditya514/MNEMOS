# ASSET NAMING CONVENTION & BLENDER HIERARCHY

## Master Collection Tree
```
VisualSecondBrain_World
├── Environment (Terrain, Mountains, Forests, Vegetation, Rocks, Water)
├── Settlement (TravelerHome, Blacksmith, Longhouse, Sanctuary, ElderLibrary)
├── Interiors (TravelerHome_Interior, Blacksmith_Interior, Longhouse_Interior, Sanctuary_Interior, ElderLibrary_Interior)
├── Props (Furniture, Lighting, Decorations, Tools, Books)
├── InteractiveObjects
├── Lighting
└── ExportReady
```

## Object Naming Rules
* **Prefix**: `<BuildingCode>_<Category>_<Descriptor>` (e.g., `TH_Ext_StonePlinth`, `TH_Int_FireplaceHearth`, `TH_Door_HingePivot`).
* **No Generic Names**: Never leave `Cube.001`, `Cylinder.002`, or `Empty.001` in production collections.
* **Interactive & Animated Objects**:
  * Hinged doors use `_Door_Pivot` with origin placed precisely at the hinge axis.
  * Animated fire/water/lantern targets include `_Flame`, `_Embers`, or `_Pivot` suffixes.
  * Spawn markers use `<Building>_Interior_Spawn` and `<Building>_Entrance_Trigger`.

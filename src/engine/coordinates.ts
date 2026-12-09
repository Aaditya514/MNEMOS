import {
  CategoryType,
  MnemosEdge,
  MnemosNode,
  NodeImportanceTier,
  SpatialCoordinate3D,
  VillageZoneId,
} from '../types';

export interface VillageHouseLocation {
  label: string;
  buildingPos: SpatialCoordinate3D;
  rotationY: number;
  doorwayPos: SpatialCoordinate3D;
  skyCentroid: SpatialCoordinate3D;
  color: string;
}

export const VILLAGE_CROSSROADS: SpatialCoordinate3D = { x: 0, y: 0, z: -3.5 };
export const TRAVELERS_HOME_DOOR: SpatialCoordinate3D = { x: -22.91, y: 0.36, z: -2.15 };
export const STAVE_HALL_DOOR: SpatialCoordinate3D = TRAVELERS_HOME_DOOR;

export const TRAVELERS_HOME_LOCATION = {
  label: "Traveler's Home",
  buildingPos: { x: -25.0, y: 0, z: -5.5 },
  rotationY: 0.55850536, // +32 deg facing SE toward central village square
  doorwayPos: TRAVELERS_HOME_DOOR,
  color: '#fbbf24',
} as const;

export const VILLAGE_DISTRICTS: Record<CategoryType, VillageHouseLocation> = {
  ideas: {
    label: "Blacksmith's Forge",
    buildingPos: { x: 21.0, y: 0, z: -8.5 },
    rotationY: -0.59341195, // -34 deg facing SW toward central village square
    doorwayPos: { x: 18.23, y: 0.34, z: -4.4 },
    skyCentroid: { x: 21.0, y: 2.2, z: -8.5 },
    color: '#38bdf8',
  },
  conversations: {
    label: 'Mead Longhouse',
    buildingPos: { x: 0, y: 0, z: -24.5 },
    rotationY: 0,
    doorwayPos: { x: 0, y: 0.16, z: -14.65 },
    skyCentroid: { x: 0, y: 2.6, z: -24.5 },
    color: '#e040fb',
  },
  knowledge: {
    label: "Elder's Library",
    buildingPos: { x: 32.0, y: 0, z: -28.0 },
    rotationY: -0.62831853, // -36 deg facing SW overlooking square & waterfall
    doorwayPos: { x: 27.39, y: 0.12, z: -21.65 },
    skyCentroid: { x: 32.0, y: 2.8, z: -28.0 },
    color: '#34d399',
  },
  reflections: {
    label: 'Runestone Sanctuary',
    buildingPos: { x: -36.0, y: 0.45, z: -24.0 },
    rotationY: 0.66322512, // +38 deg perched on NW scenic terrace
    doorwayPos: { x: -33.14, y: 0.69, z: -20.34 },
    skyCentroid: { x: -36.0, y: 2.9, z: -24.0 },
    color: '#fbbf24',
  },
};

export const CATEGORY_CENTROIDS: Record<CategoryType, SpatialCoordinate3D> = {
  ideas: VILLAGE_DISTRICTS.ideas.skyCentroid,
  reflections: VILLAGE_DISTRICTS.reflections.skyCentroid,
  conversations: VILLAGE_DISTRICTS.conversations.skyCentroid,
  knowledge: VILLAGE_DISTRICTS.knowledge.skyCentroid,
};

export const CATEGORY_COLORS: Record<CategoryType, string> = {
  ideas: VILLAGE_DISTRICTS.ideas.color,
  reflections: VILLAGE_DISTRICTS.reflections.color,
  conversations: VILLAGE_DISTRICTS.conversations.color,
  knowledge: VILLAGE_DISTRICTS.knowledge.color,
};

export interface BuildingCollider {
  id: VillageZoneId;
  label: string;
  cx: number;
  cz: number;
  centerLocalX?: number;
  centerLocalZ?: number;
  halfW: number;
  halfD: number;
  rotationY: number;
  doorLocalX: number;
  doorLocalZ: number;
  doorRadius: number;
}

export const BUILDING_COLLIDERS: BuildingCollider[] = [
  {
    id: 'stave',
    label: "Traveler's Home",
    cx: -25.0,
    cz: -5.5,
    centerLocalX: 0,
    centerLocalZ: -0.35,
    halfW: 3.85,
    halfD: 3.9,
    rotationY: 0.55850536,
    doorLocalX: 0,
    doorLocalZ: 3.95,
    doorRadius: 2.35,
  },
  {
    id: 'ideas',
    label: "Blacksmith's Forge",
    cx: 21.0,
    cz: -8.5,
    centerLocalX: 0.65,
    centerLocalZ: -0.3,
    halfW: 4.85,
    halfD: 4.6,
    rotationY: -0.59341195,
    doorLocalX: 0,
    doorLocalZ: 4.95,
    doorRadius: 2.35,
  },
  {
    id: 'conversations',
    label: 'Mead Longhouse',
    cx: 0,
    cz: -24.5,
    centerLocalX: 0,
    centerLocalZ: -0.45,
    halfW: 6.0,
    halfD: 8.2,
    rotationY: 0,
    doorLocalX: 0,
    doorLocalZ: 9.0,
    doorRadius: 2.8,
  },
  {
    id: 'knowledge',
    label: "Elder's Library",
    cx: 32.0,
    cz: -28.0,
    centerLocalX: 0,
    centerLocalZ: -0.46,
    halfW: 6.25,
    halfD: 6.4,
    rotationY: -0.62831853,
    doorLocalX: 0,
    doorLocalZ: 7.4,
    doorRadius: 2.8,
  },
  {
    id: 'reflections',
    label: 'Runestone Sanctuary',
    cx: -36.0,
    cz: -24.0,
    centerLocalX: 0,
    centerLocalZ: -0.82,
    halfW: 4.25,
    halfD: 4.6,
    rotationY: 0.66322512,
    doorLocalX: 0,
    doorLocalZ: 4.65,
    doorRadius: 2.45,
  },
];

export function getBuildingDoorWorldPos(b: BuildingCollider): { x: number; z: number } {
  const cosR = Math.cos(b.rotationY);
  const sinR = Math.sin(b.rotationY);
  return {
    x: b.cx + b.doorLocalX * cosR + b.doorLocalZ * sinR,
    z: b.cz - b.doorLocalX * sinR + b.doorLocalZ * cosR,
  };
}

export function resolveVillageCollision(
  x: number,
  z: number,
  avatarRadius = 0.45
): { x: number; z: number } {
  let px = Math.max(-52, Math.min(52, x));
  let pz = Math.max(-44, Math.min(24, z));

  for (const b of BUILDING_COLLIDERS) {
    const cosR = Math.cos(b.rotationY);
    const sinR = Math.sin(b.rotationY);
    const dx = px - b.cx;
    const dz = pz - b.cz;

    let lx = dx * cosR - dz * sinR - (b.centerLocalX ?? 0);
    let lz = dx * sinR + dz * cosR - (b.centerLocalZ ?? 0);

    const boundX = b.halfW + avatarRadius;
    const boundZ = b.halfD + avatarRadius;

    if (Math.abs(lx) < boundX && Math.abs(lz) < boundZ) {
      const penX = boundX - Math.abs(lx);
      const penZ = boundZ - Math.abs(lz);

      if (penX < penZ) {
        lx = lx >= 0 ? boundX : -boundX;
      } else {
        lz = lz >= 0 ? boundZ : -boundZ;
      }

      const unshiftedX = lx + (b.centerLocalX ?? 0);
      const unshiftedZ = lz + (b.centerLocalZ ?? 0);
      px = b.cx + unshiftedX * cosR + unshiftedZ * sinR;
      pz = b.cz - unshiftedX * sinR + unshiftedZ * cosR;
    }
  }

  return { x: px, z: pz };
}

export function detectEnteredZone(x: number, z: number): VillageZoneId | null {
  if (x >= -21.2 && x <= -17.8 && z >= 18.0 && z <= 23.0) {
    return 'dock';
  }

  for (const b of BUILDING_COLLIDERS) {
    const door = getBuildingDoorWorldPos(b);
    if (Math.hypot(x - door.x, z - door.z) <= b.doorRadius) {
      return b.id;
    }
  }

  return null;
}

/**
 * Places each thought as a warm glowing Lantern Post around the exterior yard
 * of its corresponding Village District building.
 */
export function calculateCelestialPosition(
  category: CategoryType,
  index: number,
  totalInCat: number = 6
): SpatialCoordinate3D {
  const house = VILLAGE_DISTRICTS[category];
  const ringRadius = 7.4 + Math.floor(index / 6) * 1.6;
  const angle = (index / Math.max(1, Math.min(totalInCat, 6))) * Math.PI * 1.4 + 0.55;

  return {
    x: Number((house.buildingPos.x + ringRadius * Math.cos(angle)).toFixed(2)),
    y: Number((house.buildingPos.y + 1.9).toFixed(2)),
    z: Number((house.buildingPos.z + ringRadius * Math.sin(angle)).toFixed(2)),
  };
}

export function findSemanticConnections(
  newNode: MnemosNode,
  existingNodes: MnemosNode[]
): MnemosEdge[] {
  const edges: MnemosEdge[] = [];
  const newTags = new Set(newNode.tags.map((t) => t.toLowerCase().trim()));
  const newWikiTargets = new Set((newNode.wikiLinks || []).map((w) => w.toLowerCase().trim()));

  for (const other of existingNodes) {
    if (other.id === newNode.id) continue;

    const otherTitleLower = other.title.toLowerCase().trim();
    const otherWikiTargets = new Set((other.wikiLinks || []).map((w) => w.toLowerCase().trim()));
    const hasWikiLink =
      newWikiTargets.has(otherTitleLower) ||
      otherWikiTargets.has(newNode.title.toLowerCase().trim());

    const otherTags = new Set(other.tags.map((t) => t.toLowerCase().trim()));
    const sharedTags = [...newTags].filter((t) => otherTags.has(t));

    const newWords = new Set(newNode.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3));
    const otherWords = new Set(other.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3));
    const sharedWords = [...newWords].filter((w) => otherWords.has(w));

    let weight = 0;
    let reason = '';

    if (hasWikiLink) {
      weight += 0.92;
      reason = 'Direct [[WikiLink]] reference';
    }
    if (sharedTags.length > 0) {
      weight += sharedTags.length * 0.35;
      reason = reason || `Shared tags: ${sharedTags.slice(0, 2).join(', ')}`;
    }
    if (sharedWords.length > 0) {
      weight += sharedWords.length * 0.25;
      reason = reason || `Shared concept: ${sharedWords[0]}`;
    }
    if (newNode.category === other.category) {
      weight += 0.15;
    }

    if (weight >= 0.35) {
      edges.push({
        id: `edge-${newNode.id}-${other.id}`,
        sourceId: newNode.id,
        targetId: other.id,
        similarityWeight: Math.min(1.0, Number(weight.toFixed(2))),
        pulsePhase: Math.random(),
        isActive: true,
        reason: reason || 'District proximity',
      });
    }
  }

  return edges;
}

export function computeNodeTierAndRadius(
  nodeId: string,
  edges: MnemosEdge[]
): { tier: NodeImportanceTier; radius: number } {
  const degree = edges.filter((e) => e.sourceId === nodeId || e.targetId === nodeId).length;
  if (degree >= 3) {
    return { tier: 'landmark', radius: 0.34 };
  }
  if (degree >= 1) {
    return { tier: 'core', radius: 0.26 };
  }
  return { tier: 'satellite', radius: 0.2 };
}

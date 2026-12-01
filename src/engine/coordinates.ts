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
  doorwayPos: SpatialCoordinate3D;
  skyCentroid: SpatialCoordinate3D;
  color: string;
}

export const VILLAGE_CROSSROADS: SpatialCoordinate3D = { x: 0, y: 0, z: 5.5 };
export const STAVE_HALL_DOOR: SpatialCoordinate3D = { x: 0, y: 0, z: 2.3 };

export const VILLAGE_DISTRICTS: Record<CategoryType, VillageHouseLocation> = {
  ideas: {
    label: "Builder's Forge",
    buildingPos: { x: 17, y: 0, z: 11 },
    doorwayPos: { x: 14.3, y: 0, z: 12.2 },
    skyCentroid: { x: 17, y: 18, z: 11 },
    color: '#38bdf8',
  },
  conversations: {
    label: 'Mead Hall & Hearth',
    buildingPos: { x: -11, y: 0, z: -13 },
    doorwayPos: { x: -9.3, y: 0, z: -10.1 },
    skyCentroid: { x: -11, y: 19, z: -13 },
    color: '#e040fb',
  },
  knowledge: {
    label: "Elder's Archive",
    buildingPos: { x: 16, y: 0, z: -15 },
    doorwayPos: { x: 13.7, y: 0, z: -12.1 },
    skyCentroid: { x: 16, y: 20, z: -15 },
    color: '#34d399',
  },
  reflections: {
    label: 'Cliffside Runestones',
    buildingPos: { x: -16, y: 0.4, z: -27 },
    doorwayPos: { x: -14.2, y: 0.2, z: -24.2 },
    skyCentroid: { x: -16, y: 21, z: -27 },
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
  halfW: number;
  halfD: number;
  rotationY: number;
  doorLocalX: number;
  doorLocalZ: number;
  doorRadius: number;
}

/**
 * Exact physical footprints matching VillageBuildings.tsx so the avatar slides
 * smoothly along exterior walls without clipping through them.
 */
export const BUILDING_COLLIDERS: BuildingCollider[] = [
  {
    id: 'stave',
    label: 'Grand Stave Hall',
    cx: 0,
    cz: -3,
    halfW: 4.4,
    halfD: 5.1,
    rotationY: 0,
    doorLocalX: 0,
    doorLocalZ: 5.6,
    doorRadius: 2.1,
  },
  {
    id: 'ideas',
    label: "Builder's Forge",
    cx: 17,
    cz: 11,
    halfW: 2.8,
    halfD: 2.4,
    rotationY: -0.55,
    doorLocalX: 0,
    doorLocalZ: 3.1,
    doorRadius: 2.0,
  },
  {
    id: 'conversations',
    label: 'Mead Hall & Hearth',
    cx: -11,
    cz: -13,
    halfW: 3.1,
    halfD: 2.3,
    rotationY: 0.45,
    doorLocalX: 0,
    doorLocalZ: 3.0,
    doorRadius: 2.1,
  },
  {
    id: 'knowledge',
    label: "Elder's Archive",
    cx: 16,
    cz: -15,
    halfW: 2.7,
    halfD: 2.7,
    rotationY: -0.45,
    doorLocalX: 0,
    doorLocalZ: 3.4,
    doorRadius: 2.0,
  },
  {
    id: 'reflections',
    label: 'Cliffside Runestones',
    cx: -16,
    cz: -27,
    halfW: 2.3,
    halfD: 1.3,
    rotationY: 0,
    doorLocalX: 0,
    doorLocalZ: 2.1,
    doorRadius: 2.2,
  },
];

/**
 * Resolves solid wall collisions against all village buildings and terrain shoreline bounds.
 * Returns adjusted (x, z) coordinates so the avatar slides cleanly along walls.
 */
export function resolveVillageCollision(x: number, z: number, avatarRadius = 0.45): { x: number; z: number } {
  let px = Math.max(-15.5, Math.min(26, x));
  let pz = Math.max(-30, Math.min(22, z));

  for (const b of BUILDING_COLLIDERS) {
    const cosR = Math.cos(b.rotationY);
    const sinR = Math.sin(b.rotationY);
    const dx = px - b.cx;
    const dz = pz - b.cz;

    // World -> building local coordinates
    let lx = dx * cosR - dz * sinR;
    let lz = dx * sinR + dz * cosR;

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

      // Local -> world coordinates
      px = b.cx + lx * cosR + lz * sinR;
      pz = b.cz - lx * sinR + lz * cosR;
    }
  }

  return { x: px, z: pz };
}

/**
 * Detects whether the avatar is standing at a house entrance / doorway or the Fjord Dock.
 */
export function detectEnteredZone(x: number, z: number): VillageZoneId | null {
  // Check Fjord Dock pier entrance
  const dockDist = Math.hypot(x - -15.5, z - 10);
  if (dockDist <= 2.3) {
    return 'dock';
  }

  for (const b of BUILDING_COLLIDERS) {
    const cosR = Math.cos(b.rotationY);
    const sinR = Math.sin(b.rotationY);
    const doorWorldX = b.cx + b.doorLocalX * cosR + b.doorLocalZ * sinR;
    const doorWorldZ = b.cz - b.doorLocalX * sinR + b.doorLocalZ * cosR;

    if (Math.hypot(x - doorWorldX, z - doorWorldZ) <= b.doorRadius) {
      return b.id;
    }
  }

  return null;
}

export function calculateCelestialPosition(
  category: CategoryType,
  index: number,
  totalInCat: number = 6
): SpatialCoordinate3D {
  const centroid = CATEGORY_CENTROIDS[category];
  const radius = 3.2 + Math.sqrt((index + 0.5) / Math.max(1, totalInCat)) * 6.5;
  const angle = index * 2.39996 + (Math.random() - 0.5) * 0.4;
  const elevationOffset = (index % 3) * 1.8 + Math.sin(index * 1.3) * 1.6;

  return {
    x: Number((centroid.x + radius * Math.cos(angle)).toFixed(2)),
    y: Number(Math.max(15.0, centroid.y + elevationOffset).toFixed(2)),
    z: Number((centroid.z + radius * Math.sin(angle)).toFixed(2)),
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
    return { tier: 'landmark', radius: 1.25 };
  }
  if (degree >= 1) {
    return { tier: 'core', radius: 0.95 };
  }
  return { tier: 'satellite', radius: 0.7 };
}

import { CategoryType, MnemosEdge, MnemosNode, NodeImportanceTier, SpatialCoordinate3D } from '../types';

export interface VillageHouseLocation {
  label: string;
  buildingPos: SpatialCoordinate3D;
  doorwayPos: SpatialCoordinate3D;
  skyCentroid: SpatialCoordinate3D;
  color: string;
}

/**
 * Exact 3D layout matching the Vinland Saga Fjord Village concept:
 * - Center Crossroads at (0, 0, 5) in front of the Grand Stave Hall at (0, 0, -3)
 * - 4 District Houses arranged around the village paths, with Sky Lanterns floating above each roof
 */
export const VILLAGE_CROSSROADS: SpatialCoordinate3D = { x: 0, y: 0, z: 5.5 };
export const STAVE_HALL_DOOR: SpatialCoordinate3D = { x: 0, y: 0, z: 1.8 };

export const VILLAGE_DISTRICTS: Record<CategoryType, VillageHouseLocation> = {
  ideas: {
    label: "Builder's Forge",
    buildingPos: { x: 17, y: 0, z: 11 },
    doorwayPos: { x: 13.5, y: 0, z: 9.5 },
    skyCentroid: { x: 17, y: 18, z: 11 },
    color: '#38bdf8', // Luminous Sky/Aurora Cyan
  },
  conversations: {
    label: 'Mead Hall & Hearth',
    buildingPos: { x: -11, y: 0, z: -13 },
    doorwayPos: { x: -7.5, y: 0, z: -10 },
    skyCentroid: { x: -11, y: 19, z: -13 },
    color: '#e040fb', // Aurora Violet/Magenta
  },
  knowledge: {
    label: "Elder's Archive",
    buildingPos: { x: 16, y: 0, z: -15 },
    doorwayPos: { x: 12.5, y: 0, z: -11.5 },
    skyCentroid: { x: 16, y: 20, z: -15 },
    color: '#34d399', // Aurora Emerald
  },
  reflections: {
    label: 'Cliffside Runestones',
    buildingPos: { x: -16, y: 0.4, z: -27 },
    doorwayPos: { x: -12.5, y: 0.2, z: -22 },
    skyCentroid: { x: -16, y: 21, z: -27 },
    color: '#fbbf24', // Warm Lantern Gold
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

/**
 * Projects a thought lantern gently above its Village District roof (y >= 13.0)
 * using a 3D golden-angle distribution so lanterns cluster like floating sky lanterns.
 */
export function calculateCelestialPosition(
  category: CategoryType,
  index: number,
  totalInCat: number = 6
): SpatialCoordinate3D {
  const centroid = CATEGORY_CENTROIDS[category];
  const radius = 3.2 + Math.sqrt((index + 0.5) / Math.max(1, totalInCat)) * 6.5;
  const angle = index * 2.39996 + (Math.random() - 0.5) * 0.4; // Golden angle
  const elevationOffset = (index % 3) * 1.8 + Math.sin(index * 1.3) * 1.6;

  return {
    x: Number((centroid.x + radius * Math.cos(angle)).toFixed(2)),
    y: Number(Math.max(15.0, centroid.y + elevationOffset).toFixed(2)),
    z: Number((centroid.z + radius * Math.sin(angle)).toFixed(2)),
  };
}

/**
 * Calculates semantic & [[WikiLink]] connection edges between a target node and existing nodes.
 */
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

/**
 * Computes 3-Tier Lantern Importance Hierarchy (Landmark, Core, Satellite)
 */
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

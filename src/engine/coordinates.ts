import { CategoryType, MnemosEdge, MnemosNode, NodeImportanceTier, SpatialCoordinate3D } from '../types';

export const CATEGORY_CENTROIDS: Record<CategoryType, SpatialCoordinate3D> = {
  ideas: { x: 26.0, y: 34.0, z: 26.0 },          // Galaxy 1: Luminous Cyan
  reflections: { x: -26.0, y: 36.0, z: 26.0 },     // Galaxy 2: Luminous Amber/Gold
  conversations: { x: -26.0, y: 34.0, z: -26.0 }, // Galaxy 3: Luminous Magenta/Violet
  knowledge: { x: 26.0, y: 36.0, z: -26.0 },     // Galaxy 4: Luminous Emerald
};

export const CATEGORY_COLORS: Record<CategoryType, string> = {
  ideas: '#00e5ff',
  reflections: '#ffd700',
  conversations: '#e040fb',
  knowledge: '#00e676',
};

/**
 * Projects a node into a spiral-arm galaxy distribution around its category centroid
 * using a 3D spherical Fibonacci lattice + logarithmic spiral arm offset (y >= 15.0).
 */
export function calculateCelestialPosition(
  category: CategoryType,
  index: number,
  totalInCat: number = 6
): SpatialCoordinate3D {
  const centroid = CATEGORY_CENTROIDS[category];
  const armCount = 2;
  const armIndex = index % armCount;
  const normalizedIdx = (index + 0.5) / Math.max(1, totalInCat);

  const radialDist = 4.5 + Math.sqrt(normalizedIdx) * 12.0;
  const spiralAngle =
    (armIndex * Math.PI) +
    radialDist * 0.42 +
    (Math.random() - 0.5) * 0.55;

  // Gentle vertical galaxy disk thickness with undulating wave
  const elevationOffset =
    Math.sin(index * 1.618) * 3.2 + (Math.random() - 0.5) * 2.5;

  return {
    x: Number((centroid.x + radialDist * Math.cos(spiralAngle)).toFixed(2)),
    y: Number(Math.max(15.5, centroid.y + elevationOffset).toFixed(2)),
    z: Number((centroid.z + radialDist * Math.sin(spiralAngle)).toFixed(2)),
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

    // 1. Explicit [[WikiLink]] match
    const otherTitleLower = other.title.toLowerCase().trim();
    const otherWikiTargets = new Set((other.wikiLinks || []).map((w) => w.toLowerCase().trim()));
    const hasWikiLink =
      newWikiTargets.has(otherTitleLower) ||
      otherWikiTargets.has(newNode.title.toLowerCase().trim());

    // 2. Tag overlap calculation
    const otherTags = new Set(other.tags.map((t) => t.toLowerCase().trim()));
    const sharedTags = [...newTags].filter((t) => otherTags.has(t));

    // 3. Title/keyword intersection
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
        reason: reason || 'Semantic cluster proximity',
      });
    }
  }

  return edges;
}

/**
 * Computes 3-Tier Stellar Importance Hierarchy (Landmark, Core, Satellite)
 * based on connection degree (number of synaptic links).
 */
export function computeNodeTierAndRadius(
  nodeId: string,
  edges: MnemosEdge[]
): { tier: NodeImportanceTier; radius: number } {
  const degree = edges.filter((e) => e.sourceId === nodeId || e.targetId === nodeId).length;
  if (degree >= 3) {
    return { tier: 'landmark', radius: 1.35 };
  }
  if (degree >= 1) {
    return { tier: 'core', radius: 1.0 };
  }
  return { tier: 'satellite', radius: 0.72 };
}

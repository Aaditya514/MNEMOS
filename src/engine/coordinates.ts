import { CategoryType, MnemosEdge, MnemosNode, SpatialCoordinate3D } from '../types';

export const CATEGORY_CENTROIDS: Record<CategoryType, SpatialCoordinate3D> = {
  ideas: { x: 25.0, y: 35.0, z: 25.0 },          // Quadrant 1 (Luminous Cyan)
  reflections: { x: -25.0, y: 35.0, z: 25.0 },     // Quadrant 2 (Luminous Amber/Gold)
  conversations: { x: -25.0, y: 35.0, z: -25.0 }, // Quadrant 3 (Luminous Magenta/Violet)
  knowledge: { x: 25.0, y: 35.0, z: -25.0 },     // Quadrant 4 (Luminous Emerald)
};

export const CATEGORY_COLORS: Record<CategoryType, string> = {
  ideas: '#00e5ff',
  reflections: '#ffd700',
  conversations: '#e040fb',
  knowledge: '#00e676',
};

/**
 * Projects a node into the celestial hemisphere (y >= 15.0) around its category centroid
 */
export function calculateCelestialPosition(
  category: CategoryType,
  index: number,
  totalInCat: number = 5
): SpatialCoordinate3D {
  const centroid = CATEGORY_CENTROIDS[category];
  const radius = 5.0 + Math.random() * 8.0;
  
  // Golden ratio spiral on sphere
  const phi = Math.acos(1 - 2 * ((index + 0.5) / Math.max(1, totalInCat)));
  const theta = Math.PI * (1 + Math.sqrt(5)) * index + (Math.random() - 0.5) * 0.5;

  return {
    x: Number((centroid.x + radius * Math.sin(phi) * Math.cos(theta)).toFixed(2)),
    y: Number(Math.max(15.0, centroid.y + radius * Math.cos(phi)).toFixed(2)),
    z: Number((centroid.z + radius * Math.sin(phi) * Math.sin(theta)).toFixed(2)),
  };
}

/**
 * Calculates semantic connection edges between a target node and existing nodes
 * based on shared tags and keyword intersections.
 */
export function findSemanticConnections(
  newNode: MnemosNode,
  existingNodes: MnemosNode[]
): MnemosEdge[] {
  const edges: MnemosEdge[] = [];
  const newTags = new Set(newNode.tags.map((t) => t.toLowerCase().trim()));

  for (const other of existingNodes) {
    if (other.id === newNode.id) continue;

    // 1. Tag overlap calculation
    const otherTags = new Set(other.tags.map((t) => t.toLowerCase().trim()));
    const sharedTags = [...newTags].filter((t) => otherTags.has(t));

    // 2. Title/keyword intersection
    const newWords = new Set(newNode.title.toLowerCase().split(/\s+/).filter(w => w.length > 3));
    const otherWords = new Set(other.title.toLowerCase().split(/\s+/).filter(w => w.length > 3));
    const sharedWords = [...newWords].filter(w => otherWords.has(w));

    let weight = 0;
    if (sharedTags.length > 0) {
      weight += sharedTags.length * 0.35;
    }
    if (sharedWords.length > 0) {
      weight += sharedWords.length * 0.25;
    }
    if (newNode.category === other.category) {
      weight += 0.15; // Category proximity bonus
    }

    // Connect if similarity meets threshold
    if (weight >= 0.35) {
      edges.push({
        id: `edge-${newNode.id}-${other.id}`,
        sourceId: newNode.id,
        targetId: other.id,
        similarityWeight: Math.min(1.0, Number(weight.toFixed(2))),
        pulsePhase: Math.random(),
        isActive: true,
      });
    }
  }

  return edges;
}

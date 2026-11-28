import { CategoryType, SpatialCoordinate3D } from '../types';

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
  totalInCat: number
): SpatialCoordinate3D {
  const centroid = CATEGORY_CENTROIDS[category];
  const radius = 6.0 + Math.random() * 8.0;
  
  // Golden ratio spiral on sphere
  const phi = Math.acos(1 - 2 * ((index + 0.5) / Math.max(1, totalInCat)));
  const theta = Math.PI * (1 + Math.sqrt(5)) * index;

  return {
    x: centroid.x + radius * Math.sin(phi) * Math.cos(theta),
    y: Math.max(15.0, centroid.y + radius * Math.cos(phi)),
    z: centroid.z + radius * Math.sin(phi) * Math.sin(theta),
  };
}

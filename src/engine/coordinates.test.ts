import { describe, it, expect } from 'vitest';
import {
  CATEGORY_CENTROIDS,
  CATEGORY_COLORS,
  calculateCelestialPosition,
  findSemanticConnections,
} from './coordinates';
import { MnemosNode } from '../types';

describe('Celestial Coordinates & Semantic Linking Engine', () => {
  it('places celestial nodes strictly at or above y = 15.0 near their category centroid', () => {
    const categories = ['ideas', 'reflections', 'conversations', 'knowledge'] as const;

    for (const category of categories) {
      for (let i = 0; i < 10; i++) {
        const pos = calculateCelestialPosition(category, i, 10);
        expect(pos.y).toBeGreaterThanOrEqual(15.0);

        const centroid = CATEGORY_CENTROIDS[category];
        const dx = pos.x - centroid.x;
        const dz = pos.z - centroid.z;
        const horizontalDist = Math.sqrt(dx * dx + dz * dz);
        expect(horizontalDist).toBeLessThanOrEqual(15.0);
      }
    }
  });

  it('connects nodes that share tags or meaningful title keywords', () => {
    const baseNode: MnemosNode = {
      id: 'node-a',
      title: 'Spatial Memory Architecture',
      summary: 'Notes on 3D memory.',
      rawContent: 'Memory palace thoughts.',
      category: 'ideas',
      tags: ['threejs', 'spatial'],
      sourceType: 'notes',
      position: { x: 25, y: 35, z: 25 },
      targetPosition: { x: 25, y: 35, z: 25 },
      velocity: { x: 0, y: 0, z: 0 },
      radius: 1,
      colorHex: CATEGORY_COLORS.ideas,
      createdAt: 1000,
      updatedAt: 1000,
    };

    const matchingNode: MnemosNode = {
      ...baseNode,
      id: 'node-b',
      title: 'WebGL Shaders Guide',
      category: 'knowledge',
      tags: ['threejs', 'webgl'],
      colorHex: CATEGORY_COLORS.knowledge,
    };

    const unrelatedNode: MnemosNode = {
      ...baseNode,
      id: 'node-c',
      title: 'Grocery List',
      category: 'reflections',
      tags: ['errands', 'food'],
      colorHex: CATEGORY_COLORS.reflections,
    };

    const edges = findSemanticConnections(baseNode, [matchingNode, unrelatedNode]);
    expect(edges).toHaveLength(1);
    expect(edges[0].sourceId).toBe('node-a');
    expect(edges[0].targetId).toBe('node-b');
    expect(edges[0].similarityWeight).toBeGreaterThanOrEqual(0.35);
  });
});

import { describe, it, expect } from 'vitest';
import {
  CATEGORY_CENTROIDS,
  CATEGORY_COLORS,
  calculateCelestialPosition,
  detectEnteredZone,
  findSemanticConnections,
  resolveVillageCollision,
} from './coordinates';
import { MnemosNode } from '../types';

describe('Celestial Coordinates, Village Collisions & Semantic Linking Engine', () => {
  it('places village yard lanterns cleanly at lantern post height around each district house', () => {
    const categories = ['ideas', 'reflections', 'conversations', 'knowledge'] as const;

    for (const category of categories) {
      for (let i = 0; i < 6; i++) {
        const pos = calculateCelestialPosition(category, i, 6);
        expect(pos.y).toBeGreaterThanOrEqual(1.5);
        expect(pos.y).toBeLessThanOrEqual(3.5);

        const centroid = CATEGORY_CENTROIDS[category];
        const dx = pos.x - centroid.x;
        const dz = pos.z - centroid.z;
        const horizontalDist = Math.sqrt(dx * dx + dz * dz);
        expect(horizontalDist).toBeLessThanOrEqual(10.0);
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
      position: { x: 17, y: 18, z: 11 },
      targetPosition: { x: 17, y: 18, z: 11 },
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

  it('prevents the avatar from walking through house walls and detects doorway entry', () => {
    // Attempt to step directly inside the Grand Stave Hall center (0, -3)
    const pushedOut = resolveVillageCollision(0, -1);
    expect(Math.abs(pushedOut.x) >= 4.8 || pushedOut.z >= 2.5 || pushedOut.z <= -8.5).toBe(true);

    // Attempt to step inside rotated Builder's Forge (17, 11)
    const forgePushed = resolveVillageCollision(17, 11);
    const distFromForgeCenter = Math.hypot(forgePushed.x - 17, forgePushed.z - 11);
    expect(distFromForgeCenter).toBeGreaterThan(2.5);

    // Standing right at Grand Stave Hall doorway (0, 2.6)
    expect(detectEnteredZone(0, 2.6)).toBe('stave');

    // Standing at the Fjord Dock pier entrance (-15.5, 10)
    expect(detectEnteredZone(-15.5, 10)).toBe('dock');

    // Standing in open crossroads (0, 5.5) -> not inside any house
    expect(detectEnteredZone(0, 5.5)).toBeNull();
  });
});

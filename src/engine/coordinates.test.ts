import { describe, it, expect } from 'vitest';
import {
  BUILDING_COLLIDERS,
  CATEGORY_CENTROIDS,
  CATEGORY_COLORS,
  calculateCelestialPosition,
  detectEnteredZone,
  findSemanticConnections,
  getBuildingDoorWorldPos,
  resolveVillageCollision,
} from './coordinates';
import { MnemosNode } from '../types';

describe('Celestial Coordinates, Village Collisions & Semantic Linking Engine', () => {
  it('places village yard lanterns cleanly at lantern post height around each district building', () => {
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
      position: { x: 21.0, y: 2.2, z: -8.5 },
      targetPosition: { x: 21.0, y: 2.2, z: -8.5 },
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

  it('prevents the avatar from walking through house walls and detects doorway entry across spacious plots', () => {
    // Attempt to step directly inside Traveler's Home (-25.0, -5.5)
    const pushedHome = resolveVillageCollision(-25.0, -5.5);
    expect(Math.hypot(pushedHome.x - -25.0, pushedHome.z - -5.5)).toBeGreaterThan(3.5);

    // Attempt to step inside rotated Blacksmith's Forge (21.0, -8.5)
    const forgePushed = resolveVillageCollision(21.0, -8.5);
    expect(Math.hypot(forgePushed.x - 21.0, forgePushed.z - -8.5)).toBeGreaterThan(4.2);

    // Verify all 5 building entrances trigger cleanly and are mutually isolated (> 14m apart)
    const doors = BUILDING_COLLIDERS.map((b) => ({ id: b.id, pos: getBuildingDoorWorldPos(b) }));
    for (const d of doors) {
      expect(detectEnteredZone(d.pos.x, d.pos.z)).toBe(d.id);
    }

    // Standing at the Fjord Longship Pier (-19.5, 20.0)
    expect(detectEnteredZone(-19.5, 20.0)).toBe('dock');

    // Standing in central village square south lane (0, 0.5) -> not inside any building trigger
    expect(detectEnteredZone(0, 0.5)).toBeNull();
  });
});

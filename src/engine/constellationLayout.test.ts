import { describe, expect, it } from 'vitest';
import { computeBuildingSkyPositions } from './constellationLayout';
import { VILLAGE_DISTRICTS } from './coordinates';
import { MnemosEdge, MnemosNode } from '../types';

function makeNode(id: string, category: MnemosNode['category']): MnemosNode {
  return {
    id,
    title: id,
    summary: '',
    rawContent: '',
    category,
    tags: [],
    sourceType: 'notes',
    position: { x: 0, y: 0, z: 0 },
    targetPosition: { x: 0, y: 0, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    colorHex: '#38bdf8',
    radius: 0.5,
    createdAt: 1,
    updatedAt: 1,
  };
}

describe('constellationLayout', () => {
  it('anchors sky nodes above their corresponding village buildings', () => {
    const nodes = [
      makeNode('n1', 'ideas'),
      makeNode('n2', 'ideas'),
      makeNode('n3', 'knowledge'),
    ];
    const edges: MnemosEdge[] = [
      { id: 'e1', sourceId: 'n1', targetId: 'n2', similarityWeight: 1, pulsePhase: 0, isActive: true },
      { id: 'e2', sourceId: 'n1', targetId: 'n3', similarityWeight: 1, pulsePhase: 0.5, isActive: true },
    ];

    const layout = computeBuildingSkyPositions(nodes, edges);
    const p1 = layout.get('n1')!;
    const p3 = layout.get('n3')!;

    expect(p1.position.y).toBeGreaterThan(15);
    expect(Math.hypot(p1.position.x - VILLAGE_DISTRICTS.ideas.buildingPos.x, p1.position.z - VILLAGE_DISTRICTS.ideas.buildingPos.z)).toBeLessThan(12);
    expect(Math.hypot(p3.position.x - VILLAGE_DISTRICTS.knowledge.buildingPos.x, p3.position.z - VILLAGE_DISTRICTS.knowledge.buildingPos.z)).toBeLessThan(12);

    // Higher connection density yields larger star magnitude
    expect(p1.degree).toBe(2);
    expect(p3.degree).toBe(1);
    expect(p1.magnitude).toBeGreaterThan(p3.magnitude);
  });
});

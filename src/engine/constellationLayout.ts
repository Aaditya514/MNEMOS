import { MnemosEdge, MnemosNode, SpatialCoordinate3D } from '../types';
import { VILLAGE_DISTRICTS } from './coordinates';

export interface SkyNodePlacement {
  nodeId: string;
  position: SpatialCoordinate3D;
  degree: number;
  magnitude: number;
}

/**
 * Computes balanced 3D sky constellation positions anchored above each node's
 * corresponding Nordic village building, using a deterministic force-directed
 * relaxation pass (repulsion + edge attraction + anchor tether) and scaling
 * star magnitude by connection density.
 */
export function computeBuildingSkyPositions(
  nodes: MnemosNode[],
  edges: MnemosEdge[]
): Map<string, SkyNodePlacement> {
  const degreeMap = new Map<string, number>();
  for (const n of nodes) degreeMap.set(n.id, 0);
  for (const e of edges) {
    degreeMap.set(e.sourceId, (degreeMap.get(e.sourceId) ?? 0) + 1);
    degreeMap.set(e.targetId, (degreeMap.get(e.targetId) ?? 0) + 1);
  }

  // Initial deterministic spiral placement above each building
  const catCounters = new Map<string, number>();
  const posMap = new Map<string, { x: number; y: number; z: number; anchorX: number; anchorY: number; anchorZ: number }>();

  for (const node of nodes) {
    const idx = catCounters.get(node.category) ?? 0;
    catCounters.set(node.category, idx + 1);

    const district = VILLAGE_DISTRICTS[node.category];
    const anchorX = district.buildingPos.x;
    const anchorY = district.buildingPos.y + 18.5;
    const anchorZ = district.buildingPos.z;

    const angle = idx * 2.15 + 0.4;
    const radius = 2.6 + Math.floor(idx / 3) * 1.9;
    const yOffset = ((idx % 3) - 1) * 1.8;

    posMap.set(node.id, {
      x: anchorX + Math.cos(angle) * radius,
      y: anchorY + yOffset,
      z: anchorZ + Math.sin(angle) * radius,
      anchorX,
      anchorY,
      anchorZ,
    });
  }

  // Lightweight deterministic force-directed relaxation (8 iterations)
  const minSeparation = 3.2;
  for (let iter = 0; iter < 8; iter++) {
    // Pairwise repulsion within overlapping sky space
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = posMap.get(nodes[i].id)!;
        const b = posMap.get(nodes[j].id)!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dy, dz) || 0.01;
        if (dist < minSeparation) {
          const push = ((minSeparation - dist) / dist) * 0.28;
          a.x -= dx * push;
          a.y -= dy * push * 0.5;
          a.z -= dz * push;
          b.x += dx * push;
          b.y += dy * push * 0.5;
          b.z += dz * push;
        }
      }
    }

    // Gentle edge spring attraction (keeps connected thoughts slightly closer)
    for (const edge of edges) {
      const a = posMap.get(edge.sourceId);
      const b = posMap.get(edge.targetId);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const pull = 0.025;
      a.x += dx * pull;
      a.y += dy * pull;
      a.z += dz * pull;
      b.x -= dx * pull;
      b.y -= dy * pull;
      b.z -= dz * pull;
    }

    // Anchor spring back toward each node's home building sky cluster
    for (const node of nodes) {
      const p = posMap.get(node.id)!;
      p.x += (p.anchorX - p.x) * 0.08;
      p.y += (p.anchorY - p.y) * 0.14;
      p.z += (p.anchorZ - p.z) * 0.08;
    }
  }

  const result = new Map<string, SkyNodePlacement>();
  for (const node of nodes) {
    const p = posMap.get(node.id)!;
    const degree = degreeMap.get(node.id) ?? 0;
    const magnitude = Math.min(1.85, 0.72 + degree * 0.18);
    result.set(node.id, {
      nodeId: node.id,
      position: { x: p.x, y: p.y, z: p.z },
      degree,
      magnitude,
    });
  }
  return result;
}

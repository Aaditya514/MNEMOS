import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import {
  CATEGORY_COLORS,
  STAVE_HALL_DOOR,
  VILLAGE_CROSSROADS,
  VILLAGE_DISTRICTS,
} from '../../engine/coordinates';
import { CategoryType, MnemosNode } from '../../types';
import { sampleWorldHeight } from '../../engine/worldTerrainSampler';

interface TravelerRoute {
  id: string;
  edgeId: string;
  sourceId: string;
  targetId: string;
  waypoints: THREE.Vector3[];
  color: string;
  speed: number;
  phase: number;
}

const VillagerWalker: React.FC<{
  route: TravelerRoute;
  isHighlighted: boolean;
}> = ({ route, isHighlighted }) => {
  const walkerRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(route.waypoints, false, 'catmullrom', 0.25);
  }, [route.waypoints]);

  useFrame((state) => {
    if (!walkerRef.current) return;

    // Ping-pong or continuous loop out of source house doorway and into target house doorway
    const rawT = (state.clock.elapsedTime * route.speed + route.phase) % 2;
    const t = rawT <= 1 ? rawT : 2 - rawT; // Walks there and back smoothly!

    const point = curve.getPointAt(THREE.MathUtils.clamp(t, 0.001, 0.999));
    const lookT = rawT <= 1 ? Math.min(0.999, t + 0.02) : Math.max(0.001, t - 0.02);
    const nextPoint = curve.getPointAt(lookT);

    const groundY = sampleWorldHeight(point.x, point.z);
    walkerRef.current.position.set(
      point.x,
      groundY + Math.abs(Math.sin(state.clock.elapsedTime * 9 + route.phase * 10)) * 0.07,
      point.z
    );

    const dx = nextPoint.x - point.x;
    const dz = nextPoint.z - point.z;
    if (Math.abs(dx) + Math.abs(dz) > 0.0001) {
      walkerRef.current.rotation.y = Math.atan2(dx, dz);
    }

    const cycle = state.clock.elapsedTime * 9 + route.phase * 10;
    if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(cycle) * 0.5;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(cycle) * 0.5;
  });

  return (
    <group ref={walkerRef}>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.09, 0.24, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.28, 4, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh ref={rightLegRef} position={[0.09, 0.24, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.28, 4, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Villager Tunic / Cloak */}
      <mesh position={[0, 0.68, 0]} castShadow>
        <coneGeometry args={[0.25, 0.78, 8]} />
        <meshStandardMaterial color={isHighlighted ? '#f8fafc' : '#334155'} roughness={0.8} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.18, 0]} castShadow>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial color="#f5cfa0" />
      </mesh>

      {/* Glowing Messenger Lantern Carried by Villager */}
      <mesh position={[0.24, 0.78, 0.2]}>
        <sphereGeometry args={[isHighlighted ? 0.14 : 0.09, 10, 10]} />
        <meshStandardMaterial
          color={route.color}
          emissive={route.color}
          emissiveIntensity={isHighlighted ? 2.5 : 1.4}
        />
      </mesh>

      {/* Beacon Halo Ring Above Villager when Selected Node Uses This Connection */}
      {isHighlighted && (
        <mesh position={[0, 1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.26, 0.035, 8, 20]} />
          <meshBasicMaterial color="#fde047" />
        </mesh>
      )}
    </group>
  );
};

function getDoorVector(cat: CategoryType): THREE.Vector3 {
  const d = VILLAGE_DISTRICTS[cat].doorwayPos;
  return new THREE.Vector3(d.x, d.y, d.z);
}

/**
 * Spawns animated villagers walking out of and into connected houses along the dirt paths.
 * Every edge in the knowledge graph drives physical foot-traffic between village districts!
 */
export const VillageTravelers: React.FC = () => {
  const { nodes, edges, activeCategories } = useKnowledgeStore();
  const { selectedNodeId } = useSpatialStore();

  const routes = useMemo<TravelerRoute[]>(() => {
    const nodeMap = new Map<string, MnemosNode>(nodes.map((n) => [n.id, n]));
    const crossroads = new THREE.Vector3(
      VILLAGE_CROSSROADS.x,
      VILLAGE_CROSSROADS.y,
      VILLAGE_CROSSROADS.z
    );
    const staveDoor = new THREE.Vector3(
      STAVE_HALL_DOOR.x,
      STAVE_HALL_DOOR.y,
      STAVE_HALL_DOOR.z
    );

    const built: TravelerRoute[] = [];

    edges.forEach((edge, idx) => {
      const src = nodeMap.get(edge.sourceId);
      const tgt = nodeMap.get(edge.targetId);
      if (!src || !tgt) return;
      if (!activeCategories[src.category] || !activeCategories[tgt.category]) return;

      // Cap total walkers at 24 for ultra-smooth 60 FPS
      if (built.length >= 24) return;

      const startDoor = getDoorVector(src.category);
      const endDoor =
        src.category === tgt.category
          ? staveDoor // Same-district thoughts send messengers to & from the Central Stave Hall!
          : getDoorVector(tgt.category);

      // Offset routes neatly around the central Square Fire Pit
      const laneOffset = ((idx % 2) === 0 ? 1 : -1) * (1.8 + (idx % 3) * 0.45);
      const mid = crossroads.clone().add(new THREE.Vector3(laneOffset, 0, laneOffset * 0.5));

      built.push({
        id: `traveler-${edge.id}`,
        edgeId: edge.id,
        sourceId: src.id,
        targetId: tgt.id,
        waypoints: [startDoor, mid, endDoor],
        color: CATEGORY_COLORS[src.category],
        speed: 0.08 + edge.similarityWeight * 0.05,
        phase: (idx * 0.37) % 2,
      });
    });

    return built;
  }, [nodes, edges, activeCategories]);

  return (
    <group>
      {routes.map((route) => {
        const isHighlighted =
          !!selectedNodeId &&
          (route.sourceId === selectedNodeId || route.targetId === selectedNodeId);
        return (
          <VillagerWalker
            key={route.id}
            route={route}
            isHighlighted={isHighlighted}
          />
        );
      })}
    </group>
  );
};

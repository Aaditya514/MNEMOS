import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CATEGORY_CENTROIDS, CATEGORY_COLORS } from '../../engine/coordinates';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType } from '../../types';

interface RingClusterProps {
  centroid: { x: number; y: number; z: number };
  color: string;
}

const SingleDistrictRing: React.FC<RingClusterProps> = ({ centroid, color }) => {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.14;
    }
  });

  return (
    <group position={[centroid.x, centroid.y, centroid.z]}>
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.15, 0]}>
        <torusGeometry args={[8.5, 0.04, 12, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} />
      </mesh>
    </group>
  );
};

export const ClusterHaloRings: React.FC = () => {
  const { activeCategories } = useKnowledgeStore();
  const categories: CategoryType[] = ['ideas', 'reflections', 'conversations', 'knowledge'];

  return (
    <group>
      {categories.map((cat) => {
        if (!activeCategories[cat]) return null;
        return (
          <SingleDistrictRing
            key={cat}
            centroid={CATEGORY_CENTROIDS[cat]}
            color={CATEGORY_COLORS[cat]}
          />
        );
      })}
    </group>
  );
};

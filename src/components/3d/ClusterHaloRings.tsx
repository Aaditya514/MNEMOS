import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CATEGORY_CENTROIDS, CATEGORY_COLORS } from '../../engine/coordinates';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType } from '../../types';

interface RingClusterProps {
  category: CategoryType;
  centroid: { x: number; y: number; z: number };
  color: string;
}

const SingleClusterRings: React.FC<RingClusterProps> = ({ centroid, color }) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.15;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x += delta * 0.1;
    }
  });

  return (
    <group position={[centroid.x, centroid.y, centroid.z]}>
      {/* Primary Tilted Orbital Ring */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, Math.PI / 6, 0]}>
        <torusGeometry args={[11, 0.05, 16, 80]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>

      {/* Secondary Outer Concentric Ring */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, 0, Math.PI / 4]}>
        <torusGeometry args={[15, 0.04, 16, 80]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>

      {/* Ambient Category Nebula Glow Core */}
      <mesh>
        <sphereGeometry args={[1.8, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.12} wireframe />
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
          <SingleClusterRings
            key={cat}
            category={cat}
            centroid={CATEGORY_CENTROIDS[cat]}
            color={CATEGORY_COLORS[cat]}
          />
        );
      })}
    </group>
  );
};

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { MnemosNode } from '../../types';

export const Constellation: React.FC = () => {
  const { nodes, edges, activeCategories } = useKnowledgeStore();
  const { selectedNodeId, hoveredNodeId, flyToNode, setHoveredNode } = useSpatialStore();
  const linesRef = useRef<THREE.LineSegments>(null);

  // Filter visible nodes based on active taxonomy pills
  const visibleNodes = nodes.filter((n) => activeCategories[n.category]);

  // Build edge positions buffer
  const linePositions = React.useMemo(() => {
    const coords: number[] = [];
    const nodeMap = new Map<string, MnemosNode>(nodes.map((n) => [n.id, n]));

    for (const edge of edges) {
      const src = nodeMap.get(edge.sourceId);
      const tgt = nodeMap.get(edge.targetId);
      if (src && tgt && activeCategories[src.category] && activeCategories[tgt.category]) {
        coords.push(src.position.x, src.position.y, src.position.z);
        coords.push(tgt.position.x, tgt.position.y, tgt.position.z);
      }
    }
    return new Float32Array(coords);
  }, [nodes, edges, activeCategories]);

  // Subtle breathing rotation in the celestial sky
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Synaptic Edge Lines */}
      {linePositions.length > 0 && (
        <lineSegments ref={linesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[linePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#38bdf8" transparent opacity={0.35} linewidth={1} />
        </lineSegments>
      )}

      {/* Glowing Knowledge Nodes */}
      {visibleNodes.map((node) => {
        const isSelected = selectedNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;

        return (
          <group key={node.id} position={[node.position.x, node.position.y, node.position.z]}>
            {/* Core Node Sphere */}
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                flyToNode(node.id, node.position);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredNode(node.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredNode(null);
                document.body.style.cursor = 'default';
              }}
            >
              <sphereGeometry args={[node.radius * (isSelected ? 1.4 : isHovered ? 1.2 : 1.0), 32, 32]} />
              <meshStandardMaterial
                color={node.colorHex}
                emissive={node.colorHex}
                emissiveIntensity={isSelected ? 1.8 : isHovered ? 1.4 : 0.8}
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>

            {/* Glowing Aura Outer Shell */}
            <mesh scale={isSelected ? 1.8 : isHovered ? 1.5 : 1.25}>
              <sphereGeometry args={[node.radius, 16, 16]} />
              <meshBasicMaterial
                color={node.colorHex}
                transparent
                opacity={isSelected ? 0.35 : isHovered ? 0.25 : 0.12}
                wireframe
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

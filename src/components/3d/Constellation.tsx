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
  const groupRef = useRef<THREE.Group>(null);

  // Filter visible nodes based on active taxonomy pills
  const visibleNodes = nodes.filter((n) => activeCategories[n.category]);
  const activeNode = nodes.find((n) => n.id === selectedNodeId);

  // Build edge positions buffer & color buffer
  const { linePositions, lineColors } = React.useMemo(() => {
    const coords: number[] = [];
    const colors: number[] = [];
    const nodeMap = new Map<string, MnemosNode>(nodes.map((n) => [n.id, n]));

    for (const edge of edges) {
      const src = nodeMap.get(edge.sourceId);
      const tgt = nodeMap.get(edge.targetId);
      if (src && tgt && activeCategories[src.category] && activeCategories[tgt.category]) {
        coords.push(src.position.x, src.position.y, src.position.z);
        coords.push(tgt.position.x, tgt.position.y, tgt.position.z);

        const isConnectedToSelected =
          activeNode && (src.id === activeNode.id || tgt.id === activeNode.id);

        if (isConnectedToSelected) {
          // Luminous cyan highlight for connected edges
          colors.push(0.0, 0.9, 1.0, 0.0, 0.9, 1.0);
        } else {
          // Dim blue for ambient synapses
          colors.push(0.15, 0.35, 0.55, 0.15, 0.35, 0.55);
        }
      }
    }
    return {
      linePositions: new Float32Array(coords),
      lineColors: new Float32Array(colors),
    };
  }, [nodes, edges, activeCategories, activeNode]);

  // Subtle breathing rotation in the celestial sky
  useFrame((_, delta) => {
    if (groupRef.current && !selectedNodeId) {
      groupRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Synaptic Edge Lines with dynamic vertex colors */}
      {linePositions.length > 0 && (
        <lineSegments ref={linesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[linePositions, 3]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[lineColors, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            vertexColors
            transparent
            opacity={selectedNodeId ? 0.75 : 0.45}
            linewidth={1.5}
          />
        </lineSegments>
      )}

      {/* Glowing Knowledge Nodes */}
      {visibleNodes.map((node) => {
        const isSelected = selectedNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const isConnectedToSelected =
          activeNode &&
          edges.some(
            (e) =>
              (e.sourceId === activeNode.id && e.targetId === node.id) ||
              (e.targetId === activeNode.id && e.sourceId === node.id)
          );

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
              <sphereGeometry
                args={[node.radius * (isSelected ? 1.4 : isHovered ? 1.25 : 1.0), 32, 32]}
              />
              <meshStandardMaterial
                color={node.colorHex}
                emissive={node.colorHex}
                emissiveIntensity={
                  isSelected ? 2.2 : isHovered ? 1.6 : isConnectedToSelected ? 1.2 : 0.75
                }
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>

            {/* Glowing Aura Outer Shell */}
            <mesh scale={isSelected ? 1.8 : isHovered ? 1.5 : isConnectedToSelected ? 1.35 : 1.2}>
              <sphereGeometry args={[node.radius, 16, 16]} />
              <meshBasicMaterial
                color={node.colorHex}
                transparent
                opacity={isSelected ? 0.4 : isHovered ? 0.3 : isConnectedToSelected ? 0.2 : 0.1}
                wireframe
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

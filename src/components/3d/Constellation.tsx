import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Video, FileText, Globe, Mail, Mic } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { MnemosNode, SourceType } from '../../types';
import { ClusterHaloRings } from './ClusterHaloRings';

// Helper to render source icon inside the 3D billboard badge
const SourceBadgeIcon: React.FC<{ sourceType: SourceType; sourceUri?: string }> = ({ sourceType, sourceUri }) => {
  const isYouTube = sourceUri && (sourceUri.includes('youtube.com') || sourceUri.includes('youtu.be'));

  if (isYouTube) {
    return <Video className="w-3 h-3 text-red-400 shrink-0" />;
  }
  switch (sourceType) {
    case 'transcript':
      return <Mic className="w-3 h-3 text-fuchsia-400 shrink-0" />;
    case 'email':
      return <Mail className="w-3 h-3 text-indigo-400 shrink-0" />;
    case 'bookmark':
      return <Globe className="w-3 h-3 text-emerald-400 shrink-0" />;
    case 'notes':
    default:
      return <FileText className="w-3 h-3 text-cyan-400 shrink-0" />;
  }
};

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
          colors.push(0.12, 0.3, 0.5, 0.12, 0.3, 0.5);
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
      groupRef.current.rotation.y += delta * 0.012;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Category Orbital Halo Rings in the Sky */}
      <ClusterHaloRings />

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
            opacity={selectedNodeId ? 0.75 : 0.4}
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
                  isSelected ? 2.4 : isHovered ? 1.8 : isConnectedToSelected ? 1.3 : 0.8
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
                opacity={isSelected ? 0.45 : isHovered ? 0.35 : isConnectedToSelected ? 0.2 : 0.12}
                wireframe
              />
            </mesh>

            {/* 3D Floating Billboard Badge Pill (Matching Video 1:1) */}
            <Html
              position={[0, node.radius + 1.2, 0]}
              center
              distanceFactor={32}
              className="pointer-events-auto select-none"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  flyToNode(node.id, node.position);
                }}
                className={`group flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-all shadow-xl backdrop-blur-md cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900/95 border-2 text-white scale-110 shadow-cyan-500/30'
                    : isHovered
                    ? 'bg-slate-900/90 border border-slate-600 text-slate-100 scale-105'
                    : 'bg-slate-950/75 border border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-600'
                }`}
                style={{
                  borderColor: isSelected ? node.colorHex : undefined,
                }}
              >
                <SourceBadgeIcon sourceType={node.sourceType} sourceUri={node.sourceUri} />
                <span className="truncate max-w-[140px] tracking-tight">{node.title}</span>
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Video, FileText, Globe, Mail, Mic, FileCode, Sparkles } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { MnemosNode, SourceType } from '../../types';
import { ClusterHaloRings } from './ClusterHaloRings';
import { CurvedNeuralArc } from './CurvedNeuralArc';

const SourceBadgeIcon: React.FC<{ sourceType: SourceType; sourceUri?: string }> = ({
  sourceType,
  sourceUri,
}) => {
  const isYouTube =
    sourceUri && (sourceUri.includes('youtube.com') || sourceUri.includes('youtu.be'));

  if (isYouTube) {
    return <Video className="w-3 h-3 text-red-400 shrink-0" />;
  }
  switch (sourceType) {
    case 'pdf':
      return <FileText className="w-3 h-3 text-rose-400 shrink-0" />;
    case 'markdown':
      return <FileCode className="w-3 h-3 text-amber-300 shrink-0" />;
    case 'transcript':
      return <Mic className="w-3 h-3 text-fuchsia-400 shrink-0" />;
    case 'email':
      return <Mail className="w-3 h-3 text-indigo-400 shrink-0" />;
    case 'bookmark':
      return <Globe className="w-3 h-3 text-emerald-400 shrink-0" />;
    case 'notes':
    default:
      return <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />;
  }
};

export const Constellation: React.FC = () => {
  const { nodes, edges, activeCategories, searchQuery } = useKnowledgeStore();
  const {
    selectedNodeId,
    hoveredNodeId,
    showAllLabels,
    flyToNode,
    setHoveredNode,
  } = useSpatialStore();

  const groupRef = useRef<THREE.Group>(null);
  const visibleNodes = nodes.filter((n) => activeCategories[n.category]);
  const nodeMap = new Map<string, MnemosNode>(nodes.map((n) => [n.id, n]));
  const activeNode = nodes.find((n) => n.id === selectedNodeId);
  const queryLower = searchQuery.trim().toLowerCase();

  // Gentle breathing sky drift when not locked onto a star
  useFrame((_, delta) => {
    if (groupRef.current && !selectedNodeId) {
      groupRef.current.rotation.y += delta * 0.008;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Category Orbital Halo Rings */}
      <ClusterHaloRings />

      {/* Curved Bezier Neural Arcs */}
      {edges.map((edge) => {
        const src = nodeMap.get(edge.sourceId);
        const tgt = nodeMap.get(edge.targetId);
        if (!src || !tgt) return null;
        if (!activeCategories[src.category] || !activeCategories[tgt.category]) return null;

        const isHighlighted =
          !!activeNode && (src.id === activeNode.id || tgt.id === activeNode.id);

        return (
          <CurvedNeuralArc
            key={edge.id}
            edge={edge}
            sourceNode={src}
            targetNode={tgt}
            isHighlighted={isHighlighted}
            dimmed={!!selectedNodeId && !isHighlighted}
          />
        );
      })}

      {/* 3-Tier Knowledge Stars */}
      {visibleNodes.map((node) => {
        const isSelected = selectedNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const isConnectedToSelected =
          !!activeNode &&
          edges.some(
            (e) =>
              (e.sourceId === activeNode.id && e.targetId === node.id) ||
              (e.targetId === activeNode.id && e.sourceId === node.id)
          );
        const matchesSearch =
          queryLower.length > 0 &&
          (node.title.toLowerCase().includes(queryLower) ||
            node.tags.some((t) => t.toLowerCase().includes(queryLower)));

        // Anti-clutter on-demand label visibility rule (from Magan Chin's Blueprint)
        const shouldShowLabel =
          showAllLabels ||
          isSelected ||
          isHovered ||
          isConnectedToSelected ||
          matchesSearch ||
          node.tier === 'landmark';

        const isLandmark = node.tier === 'landmark';
        const baseScale = isSelected
          ? 1.45
          : isHovered
          ? 1.25
          : matchesSearch
          ? 1.2
          : 1.0;

        return (
          <group key={node.id} position={[node.position.x, node.position.y, node.position.z]}>
            {/* Core Luminous Star Sphere */}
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
              <sphereGeometry args={[node.radius * baseScale, 28, 28]} />
              <meshStandardMaterial
                color={node.colorHex}
                emissive={node.colorHex}
                emissiveIntensity={
                  isSelected
                    ? 2.6
                    : isHovered
                    ? 2.0
                    : isConnectedToSelected || matchesSearch
                    ? 1.5
                    : isLandmark
                    ? 1.25
                    : 0.85
                }
                roughness={0.15}
                metalness={0.7}
              />
            </mesh>

            {/* Outer Corona / Aura Shell */}
            <mesh scale={isSelected ? 1.9 : isHovered ? 1.6 : isLandmark ? 1.45 : 1.25}>
              <sphereGeometry args={[node.radius, 16, 16]} />
              <meshBasicMaterial
                color={node.colorHex}
                transparent
                opacity={
                  isSelected ? 0.35 : isHovered ? 0.28 : isLandmark ? 0.16 : 0.08
                }
                wireframe
              />
            </mesh>

            {/* Landmark Star Planetary Ring */}
            {(isLandmark || isSelected) && (
              <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
                <torusGeometry args={[node.radius * 1.9, 0.035, 12, 48]} />
                <meshBasicMaterial
                  color={node.colorHex}
                  transparent
                  opacity={isSelected ? 0.7 : 0.35}
                />
              </mesh>
            )}

            {/* Anti-Clutter On-Demand Billboard Pill */}
            {shouldShowLabel && (
              <Html
                position={[0, node.radius * baseScale + 1.15, 0]}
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
                      : isHovered || matchesSearch
                      ? 'bg-slate-900/90 border border-slate-500 text-slate-100 scale-105'
                      : 'bg-slate-950/75 border border-slate-800/90 text-slate-300 hover:text-white hover:border-slate-600'
                  }`}
                  style={{
                    borderColor: isSelected ? node.colorHex : undefined,
                  }}
                >
                  <SourceBadgeIcon sourceType={node.sourceType} sourceUri={node.sourceUri} />
                  <span className="truncate max-w-[145px] tracking-tight">{node.title}</span>
                  {node.sourceType === 'pdf' && (
                    <span className="text-[9px] font-mono px-1 rounded bg-rose-500/20 text-rose-300">
                      PDF
                    </span>
                  )}
                </button>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};

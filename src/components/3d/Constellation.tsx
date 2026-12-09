import React, { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import { Video, FileText, Globe, Mail, Mic, FileCode, Sparkles } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { SourceType } from '../../types';
import { VILLAGE_DISTRICTS } from '../../engine/coordinates';
import { computeBuildingSkyPositions } from '../../engine/constellationLayout';
import { FresnelStarNode } from './FresnelStarNode';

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

/**
 * Renders every knowledge node as a cozy wooden Nordic Lantern Post outside its District House.
 * Connections between nodes are shown by Villager Messengers walking between houses on the paths!
 */
export const Constellation: React.FC = () => {
  const { nodes, edges, activeCategories, searchQuery } = useKnowledgeStore();
  const {
    selectedNodeId,
    hoveredNodeId,
    showAllLabels,
    flyToNode,
    setHoveredNode,
    timeOfDay,
    cameraPreset,
  } = useSpatialStore();

  const isMorning = timeOfDay === 'morning';
  const isSkyFocus = cameraPreset === 'sky' || cameraPreset === 'focused';
  const visibleNodes = useMemo(
    () => nodes.filter((n) => activeCategories[n.category]),
    [nodes, activeCategories]
  );
  const skyLayout = useMemo(
    () => computeBuildingSkyPositions(visibleNodes, edges),
    [visibleNodes, edges]
  );
  const activeNode = nodes.find((n) => n.id === selectedNodeId);
  const queryLower = searchQuery.trim().toLowerCase();

  // Compute deterministic ground yard position around each district house
  const catCounters = new Map<string, number>();

  return (
    <group>
      {visibleNodes.map((node) => {
        const idxInCat = catCounters.get(node.category) || 0;
        catCounters.set(node.category, idxInCat + 1);

        const house = VILLAGE_DISTRICTS[node.category];
        const angle = idxInCat * 1.15 + 0.5;
        const yardR = 4.3 + Math.floor(idxInCat / 5) * 1.4;
        const lx = house.buildingPos.x + yardR * Math.cos(angle);
        const lz = house.buildingPos.z + yardR * Math.sin(angle);
        const ly = house.buildingPos.y;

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

        // Show label only on hover, selection, connected neighbor, search match, or Show-All toggle
        const shouldShowLabel =
          showAllLabels || isSelected || isHovered || isConnectedToSelected || matchesSearch;

        const lanternPos = { x: lx, y: ly + 1.9, z: lz };
        const skyPlacement = skyLayout.get(node.id);
        const skyPos = skyPlacement?.position ?? { x: lx, y: ly + 18.5, z: lz };
        const skyMagnitude = skyPlacement?.magnitude ?? 0.9;

        return (
          <React.Fragment key={node.id}>
            {/* Sky Constellation Fresnel Star Node (Anchored Above Home Building) */}
            <FresnelStarNode
              position={[skyPos.x, skyPos.y, skyPos.z]}
              color={node.colorHex}
              magnitude={skyMagnitude}
              isSelected={isSelected}
              isHighlighted={isHovered || isConnectedToSelected || matchesSearch}
              phase={idxInCat * 1.37}
              onClick={() => flyToNode(node.id, skyPos)}
              onPointerOver={() => {
                setHoveredNode(node.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredNode(null);
                document.body.style.cursor = 'default';
              }}
            />

            {/* Subtle Sky-to-Building Tether Line */}
            {(isSkyFocus || isSelected || isHovered || isConnectedToSelected) && (
              <Line
                points={[
                  [lx + 0.32, ly + 1.7, lz],
                  [skyPos.x, skyPos.y, skyPos.z],
                ]}
                color={node.colorHex}
                lineWidth={isSelected || isHovered ? 1.5 : 0.8}
                transparent
                opacity={isSelected || isHovered ? 0.55 : 0.2}
              />
            )}

            {/* Floating Label on Sky Star when in Sky/Focused mode */}
            {isSkyFocus && shouldShowLabel && (
              <Html
                position={[skyPos.x, skyPos.y + 1.15 * skyMagnitude, skyPos.z]}
                center
                distanceFactor={36}
                className="pointer-events-auto select-none"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    flyToNode(node.id, skyPos);
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-950/90 border border-slate-700/90 text-slate-100 shadow-xl backdrop-blur-md cursor-pointer whitespace-nowrap"
                  style={{ borderColor: isSelected ? node.colorHex : undefined }}
                >
                  <SourceBadgeIcon sourceType={node.sourceType} sourceUri={node.sourceUri} />
                  <span className="truncate max-w-[155px]">{node.title}</span>
                </button>
              </Html>
            )}

            <group position={[lx, ly, lz]}>
            {/* Wooden Lantern Post */}
            <mesh position={[0, 0.95, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.09, 1.9, 8]} />
              <meshStandardMaterial color="#4a2e19" roughness={0.9} />
            </mesh>
            {/* Crossbeam Arm */}
            <mesh position={[0.16, 1.82, 0]} castShadow>
              <boxGeometry args={[0.42, 0.08, 0.08]} />
              <meshStandardMaterial color="#4a2e19" roughness={0.9} />
            </mesh>

            {/* Glowing Iron/Paper Lantern */}
            <mesh
              position={[0.32, 1.62, 0]}
              onClick={(e) => {
                e.stopPropagation();
                flyToNode(node.id, lanternPos);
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
              <sphereGeometry args={[isSelected ? 0.34 : isHovered ? 0.28 : 0.22, 14, 14]} />
              <meshStandardMaterial
                color={node.colorHex}
                emissive={node.colorHex}
                emissiveIntensity={
                  isSelected
                    ? 2.8
                    : isHovered || isConnectedToSelected || matchesSearch
                    ? 2.0
                    : isMorning
                    ? 0.55
                    : 1.35
                }
                roughness={0.2}
              />
            </mesh>

            {/* Selection Indicator Ring on the Grass */}
            {(isSelected || isConnectedToSelected) && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
                <ringGeometry args={[0.42, 0.58, 20]} />
                <meshBasicMaterial color={isSelected ? '#fde047' : node.colorHex} />
              </mesh>
            )}

            {/* On-Demand Floating Badge Pill (Ground Lantern) */}
            {!isSkyFocus && shouldShowLabel && (
              <Html
                position={[0.32, 2.35, 0]}
                center
                distanceFactor={28}
                className="pointer-events-auto select-none"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    flyToNode(node.id, lanternPos);
                  }}
                  className={`group flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-all shadow-xl backdrop-blur-md cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900/95 border-2 text-white scale-110'
                      : 'bg-slate-950/85 border border-slate-700 text-slate-100 hover:border-slate-500'
                  }`}
                  style={{
                    borderColor: isSelected ? node.colorHex : undefined,
                  }}
                >
                  <SourceBadgeIcon sourceType={node.sourceType} sourceUri={node.sourceUri} />
                  <span className="truncate max-w-[155px] tracking-tight">{node.title}</span>
                  {node.sourceType === 'pdf' && (
                    <span className="text-[9px] font-mono px-1 rounded bg-rose-500/20 text-rose-300">
                      PDF
                    </span>
                  )}
                </button>
              </Html>
            )}
            </group>
          </React.Fragment>
        );
      })}
    </group>
  );
};

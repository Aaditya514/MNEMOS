import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { Sparkles } from 'lucide-react';
import { MnemosEdge, MnemosNode } from '../../types';
import { useSpatialStore } from '../../store/useSpatialStore';

interface CurvedNeuralArcProps {
  edge: MnemosEdge;
  sourceNode: MnemosNode;
  targetNode: MnemosNode;
  isHighlighted: boolean;
  dimmed: boolean;
}

export const CurvedNeuralArc: React.FC<CurvedNeuralArcProps> = ({
  edge,
  sourceNode,
  targetNode,
  isHighlighted,
  dimmed,
}) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const { hoveredEdgeId, setHoveredEdge } = useSpatialStore();
  const isEdgeHovered = hoveredEdgeId === edge.id;
  const isCrossCategory = sourceNode.category !== targetNode.category;

  const { curve, points, midPoint } = useMemo(() => {
    const start = new THREE.Vector3(sourceNode.position.x, sourceNode.position.y, sourceNode.position.z);
    const end = new THREE.Vector3(targetNode.position.x, targetNode.position.y, targetNode.position.z);
    const mid = start.clone().add(end).multiplyScalar(0.5);

    // Arch upward smoothly proportional to distance
    const dist = start.distanceTo(end);
    mid.y += Math.min(10, dist * 0.18);

    const bezier = new THREE.QuadraticBezierCurve3(start, mid, end);
    const sampledPoints = bezier.getPoints(28).map((p) => [p.x, p.y, p.z] as [number, number, number]);

    return { curve: bezier, points: sampledPoints, midPoint: bezier.getPoint(0.5) };
  }, [sourceNode.position, targetNode.position]);

  // Animate glowing energy pulse along the curve
  useFrame((state) => {
    if (pulseRef.current && (isHighlighted || isEdgeHovered)) {
      const t = (state.clock.elapsedTime * 0.45 + edge.pulsePhase) % 1;
      const pt = curve.getPoint(t);
      pulseRef.current.position.copy(pt);
    }
  });

  const arcColor = isEdgeHovered
    ? '#fde047'
    : isHighlighted
    ? '#38bdf8'
    : isCrossCategory
    ? '#818cf8'
    : '#334155';

  const opacity = isEdgeHovered ? 0.95 : isHighlighted ? 0.85 : dimmed ? 0.12 : 0.35;

  return (
    <group>
      <Line
        points={points}
        color={arcColor}
        lineWidth={isHighlighted || isEdgeHovered ? 2.2 : 1}
        transparent
        opacity={opacity}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEdge(edge.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredEdge(null);
          document.body.style.cursor = 'default';
        }}
      />

      {/* Animated Energy Pulse Traveling Along Highlighted Arcs */}
      {(isHighlighted || isEdgeHovered) && (
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.24, 12, 12]} />
          <meshBasicMaterial color={isEdgeHovered ? '#fef08a' : '#7dd3fc'} />
        </mesh>
      )}

      {/* Cross-Category Synthesis Spark Badge (Appears only on hover) */}
      {isEdgeHovered && isCrossCategory && (
        <Html position={[midPoint.x, midPoint.y + 0.8, midPoint.z]} center distanceFactor={34}>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/95 border border-amber-400/60 text-amber-200 text-[10px] font-medium shadow-xl backdrop-blur-md whitespace-nowrap pointer-events-none">
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span>NEW IDEA: {sourceNode.category} × {targetNode.category}</span>
          </div>
        </Html>
      )}
    </group>
  );
};

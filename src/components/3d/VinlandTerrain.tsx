import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Anchor } from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';

/**
 * Stylized Nordic Pine Tree cluster
 */
const PineTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.1, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.28, 2.2, 8]} />
      <meshStandardMaterial color="#3f2718" roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.7, 0]} castShadow>
      <coneGeometry args={[1.35, 2.6, 8]} />
      <meshStandardMaterial color="#1f422b" roughness={0.85} />
    </mesh>
    <mesh position={[0, 4.1, 0]} castShadow>
      <coneGeometry args={[1.0, 2.2, 8]} />
      <meshStandardMaterial color="#244d31" roughness={0.85} />
    </mesh>
    <mesh position={[0, 5.2, 0]} castShadow>
      <coneGeometry args={[0.62, 1.6, 8]} />
      <meshStandardMaterial color="#2a5938" roughness={0.85} />
    </mesh>
  </group>
);

/**
 * Dirt path segment rendered flush along the grass
 */
const PathSegment: React.FC<{
  from: [number, number];
  to: [number, number];
  width?: number;
}> = ({ from, to, width = 1.9 }) => {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.sqrt(dx * dx + dz * dz);
  const midX = (from[0] + to[0]) / 2;
  const midZ = (from[1] + to[1]) / 2;
  const angle = Math.atan2(dx, dz);

  return (
    <mesh position={[midX, 0.03, midZ]} rotation={[-Math.PI / 2, 0, -angle]} receiveShadow>
      <planeGeometry args={[width, length + 0.8]} />
      <meshStandardMaterial color="#7a5e42" roughness={0.95} />
    </mesh>
  );
};

export const VinlandTerrain: React.FC = () => {
  const { openCaptureModal } = useSpatialStore();
  const shipRef = useRef<THREE.Group>(null);
  const waterGlowRef = useRef<THREE.Mesh>(null);
  const [dockHovered, setDockHovered] = useState(false);

  // Gentle bobbing motion for the Viking Longship & water shimmer
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (shipRef.current) {
      shipRef.current.position.y = -0.35 + Math.sin(t * 1.1) * 0.08;
      shipRef.current.rotation.z = Math.sin(t * 0.8) * 0.025;
      shipRef.current.rotation.x = Math.cos(t * 0.6) * 0.015;
    }
    if (waterGlowRef.current) {
      const mat = waterGlowRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.28 + Math.sin(t * 0.9) * 0.06;
    }
  });

  return (
    <group>
      {/* Fjord Water Bay (West & Left Horizon) */}
      <mesh
        ref={waterGlowRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-48, -0.8, -10]}
        receiveShadow
      >
        <planeGeometry args={[120, 170]} />
        <meshStandardMaterial
          color="#0b2238"
          emissive="#114b5f"
          emissiveIntensity={0.28}
          roughness={0.18}
          metalness={0.75}
        />
      </mesh>

      {/* Aurora Reflection Shimmer Bands on the Fjord */}
      <mesh rotation={[-Math.PI / 2, 0, 0.15]} position={[-36, -0.77, -26]}>
        <planeGeometry args={[28, 70]} />
        <meshBasicMaterial color="#2dd4bf" transparent opacity={0.12} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.1]} position={[-44, -0.76, -34]}>
        <planeGeometry args={[18, 60]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={0.1} />
      </mesh>

      {/* Main Emerald Coastal Meadow (East / Center Settlement Ground) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12, 0, -6]} receiveShadow>
        <planeGeometry args={[62, 86]} />
        <meshStandardMaterial color="#2f5233" roughness={0.95} />
      </mesh>

      {/* Mossy Shoreline Slope Transition into the Fjord */}
      <mesh position={[-17.5, -0.45, -6]} rotation={[0, 0, 0.22]} receiveShadow>
        <boxGeometry args={[5.5, 0.9, 86]} />
        <meshStandardMaterial color="#3c5e3a" roughness={0.95} />
      </mesh>

      {/* Rolling Grassy Knolls & Cliffside Rise (North / East Backdrop) */}
      <mesh position={[-17, -0.2, -28]} receiveShadow>
        <cylinderGeometry args={[8.5, 11, 1.4, 20]} />
        <meshStandardMaterial color="#365c39" roughness={0.92} />
      </mesh>
      <mesh position={[28, 2.5, -30]} receiveShadow>
        <coneGeometry args={[16, 12, 7]} />
        <meshStandardMaterial color="#253f2c" roughness={0.95} />
      </mesh>

      {/* Distant Fjord Mountain Range Silhouettes (Matching Concept Art) */}
      {[
        { pos: [-56, 10, -64] as [number, number, number], r: 22, h: 28, c: '#162436' },
        { pos: [-30, 12, -74] as [number, number, number], r: 24, h: 32, c: '#1a2c3d' },
        { pos: [6, 14, -76] as [number, number, number], r: 28, h: 36, c: '#1e3338' },
        { pos: [42, 13, -64] as [number, number, number], r: 25, h: 34, c: '#1c302e' },
        { pos: [54, 10, -24] as [number, number, number], r: 22, h: 26, c: '#1e342d' },
      ].map((m, i) => (
        <mesh key={i} position={m.pos} receiveShadow>
          <coneGeometry args={[m.r, m.h, 6]} />
          <meshStandardMaterial color={m.c} roughness={0.95} />
        </mesh>
      ))}

      {/* Winding Sandy-Dirt Village Paths connecting all Districts */}
      {/* Center Crossroads Circular Plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 5.5]} receiveShadow>
        <circleGeometry args={[3.4, 24]} />
        <meshStandardMaterial color="#7d6145" roughness={0.95} />
      </mesh>
      <PathSegment from={[0, 5.5]} to={[0, 1.6]} width={2.4} />          {/* -> Stave Hall Door */}
      <PathSegment from={[0, 5.5]} to={[13.5, 9.5]} width={1.8} />       {/* -> Ideas Forge */}
      <PathSegment from={[0, 5.5]} to={[-7.5, -10]} width={1.9} />       {/* -> Mead Hall */}
      <PathSegment from={[0, 5.5]} to={[12.5, -11.5]} width={1.8} />     {/* -> Elder's Archive */}
      <PathSegment from={[-7.5, -10]} to={[-12.5, -22]} width={1.6} />   {/* -> Cliffside Reflections */}
      <PathSegment from={[0, 5.5]} to={[-15.5, 9.5]} width={1.7} />      {/* -> Wooden Dock */}
      <PathSegment from={[-7.5, -10]} to={[12.5, -11.5]} width={1.4} />  {/* Cross-village trail */}

      {/* Pine Trees Framing the Village */}
      {[
        [-13, 0, -2],
        [-14, 0, -18],
        [-22, 0.2, -33],
        [-8, 0, -32],
        [8, 0, -26],
        [23, 0, -22],
        [26, 0, -4],
        [25, 0, 16],
        [10, 0, 22],
        [-8, 0, 19],
      ].map(([x, y, z], idx) => (
        <PineTree key={idx} position={[x, y, z]} scale={0.9 + (idx % 3) * 0.25} />
      ))}

      {/* Mossy Stone Boulders */}
      {[
        [-13, 0.3, 4],
        [7, 0.3, 14],
        [-4, 0.25, -19],
        [20, 0.35, -6],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.7 + (idx % 2) * 0.3, 0]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>
      ))}

      {/* Wooden Fjord Dock + Viking Longship (External Links / Imports Port) */}
      <group
        position={[-17.5, 0, 10]}
        onClick={(e) => {
          e.stopPropagation();
          openCaptureModal();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setDockHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setDockHovered(false);
          document.body.style.cursor = 'default';
        }}
      >
        {/* Wooden Pier Planks */}
        <mesh position={[-2.2, -0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.5, 0.22, 2.4]} />
          <meshStandardMaterial color="#5c3d24" roughness={0.85} />
        </mesh>
        {/* Dock Support Pilings */}
        {[-5.2, -2.5, 0.2].map((px) =>
          [-0.95, 0.95].map((pz) => (
            <mesh key={`${px}-${pz}`} position={[px, -0.7, pz]}>
              <cylinderGeometry args={[0.14, 0.14, 1.4]} />
              <meshStandardMaterial color="#3b2614" />
            </mesh>
          ))
        )}
        {/* Warm Pier Lantern Post */}
        <mesh position={[-5.4, 0.65, 1.0]}>
          <cylinderGeometry args={[0.07, 0.09, 1.8]} />
          <meshStandardMaterial color="#2b1b10" />
        </mesh>
        <mesh position={[-5.4, 1.5, 1.0]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.6} />
        </mesh>
        <pointLight position={[-5.4, 1.5, 1.0]} color="#fbbf24" intensity={2.0} distance={8} />

        {/* Moored Viking Longship */}
        <group ref={shipRef} position={[-6.2, -0.35, -3.2]} rotation={[0, 0.32, 0]}>
          {/* Hull */}
          <mesh castShadow>
            <boxGeometry args={[2.1, 0.85, 8.2]} />
            <meshStandardMaterial color="#4a2c16" roughness={0.75} />
          </mesh>
          {/* Dragon Prow & Stern */}
          <mesh position={[0, 0.95, 4.3]} rotation={[-0.35, 0, 0]} castShadow>
            <coneGeometry args={[0.38, 1.8, 6]} />
            <meshStandardMaterial color="#3b2210" />
          </mesh>
          <mesh position={[0, 0.85, -4.3]} rotation={[0.35, 0, 0]} castShadow>
            <coneGeometry args={[0.32, 1.5, 6]} />
            <meshStandardMaterial color="#3b2210" />
          </mesh>
          {/* Wooden Mast & Furled/Billowing Sail */}
          <mesh position={[0, 2.7, 0.2]} castShadow>
            <cylinderGeometry args={[0.09, 0.12, 5.0]} />
            <meshStandardMaterial color="#3b2210" />
          </mesh>
          <mesh position={[0, 3.2, 0.35]} rotation={[0.08, 0, 0]} castShadow>
            <boxGeometry args={[3.4, 2.4, 0.08]} />
            <meshStandardMaterial color="#e7dec8" roughness={0.9} />
          </mesh>
          {/* Side Viking Shields */}
          {[-2.2, -0.8, 0.6, 2.0].map((sz, idx) => (
            <React.Fragment key={idx}>
              <mesh position={[1.12, 0.25, sz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.38, 0.38, 0.08, 14]} />
                <meshStandardMaterial color={idx % 2 === 0 ? '#7c2d12' : '#1e3a5f'} />
              </mesh>
              <mesh position={[-1.12, 0.25, sz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.38, 0.38, 0.08, 14]} />
                <meshStandardMaterial color={idx % 2 === 0 ? '#1e3a5f' : '#7c2d12'} />
              </mesh>
            </React.Fragment>
          ))}
        </group>

        {dockHovered && (
          <Html position={[-4.5, 2.8, -1]} center distanceFactor={28}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/90 border border-amber-400/60 text-amber-200 text-[11px] font-medium shadow-xl whitespace-nowrap pointer-events-none">
              <Anchor className="w-3 h-3 text-amber-400" />
              <span>Fjord Longship Dock — Import URL / PDF</span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Plus, Lightbulb, MessageSquare, BookOpen, Compass } from 'lucide-react';
import { VILLAGE_DISTRICTS } from '../../engine/coordinates';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { CategoryType } from '../../types';

const NordicRoof: React.FC<{
  width: number;
  height: number;
  depth: number;
  yOffset: number;
  roofColor?: string;
}> = ({ width, height, depth, yOffset, roofColor = '#1e242b' }) => (
  <group position={[0, yOffset, 0]}>
    <mesh rotation={[0, Math.PI / 4, 0]} scale={[width / 1.4, height, depth / 1.4]} castShadow>
      <coneGeometry args={[1, 1, 4]} />
      <meshStandardMaterial color={roofColor} roughness={0.85} />
    </mesh>
    <mesh position={[0, height * 0.52, depth * 0.38]} rotation={[0.45, 0, 0]} castShadow>
      <coneGeometry args={[0.14, 0.9, 5]} />
      <meshStandardMaterial color="#3b2616" />
    </mesh>
    <mesh position={[0, height * 0.52, -depth * 0.38]} rotation={[-0.45, 0, 0]} castShadow>
      <coneGeometry args={[0.14, 0.9, 5]} />
      <meshStandardMaterial color="#3b2616" />
    </mesh>
  </group>
);

const DoorThresholdRing: React.FC<{
  position: [number, number, number];
  color: string;
  active: boolean;
}> = ({ position, color, active }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={position}>
    <ringGeometry args={[1.05, 1.32, 24]} />
    <meshBasicMaterial color={color} transparent opacity={active ? 0.9 : 0.28} />
  </mesh>
);

export const VillageBuildings: React.FC = () => {
  const { nodes, isolateCategory, showAllCategories, activeCategories } = useKnowledgeStore();
  const { openCaptureModal, timeOfDay, enteredZone } = useSpatialStore();
  const isMorning = timeOfDay === 'morning';

  const [hoveredZone, setHoveredZone] = useState<'stave' | CategoryType | null>(null);
  const fireRef = useRef<THREE.PointLight>(null);
  const forgeRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const scale = isMorning ? 0.35 : 1.0;
    if (fireRef.current) {
      fireRef.current.intensity = (2.6 + Math.sin(t * 7.5) * 0.5 + Math.cos(t * 11) * 0.3) * scale;
    }
    if (forgeRef.current) {
      forgeRef.current.intensity = (2.2 + Math.sin(t * 5.5) * 0.4) * scale;
    }
  });

  const handleDistrictClick = (cat: CategoryType) => {
    const onlyThisActive =
      activeCategories[cat] &&
      Object.entries(activeCategories).every(([k, v]) => (k === cat ? v : !v));
    if (onlyThisActive) {
      showAllCategories();
    } else {
      isolateCategory(cat);
    }
  };

  const countByCat = (cat: CategoryType) => nodes.filter((n) => n.category === cat).length;

  return (
    <group>
      {/* 1. GRAND CENTRAL STAVE HALL */}
      <group
        position={[0, 0, -3]}
        onClick={(e) => {
          e.stopPropagation();
          openCaptureModal();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone('stave');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[8.8, 0.5, 10.2]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>
        {[0, 1, 2].map((step) => (
          <mesh key={step} position={[0, 0.1 + step * 0.13, 5.4 - step * 0.32]} receiveShadow>
            <boxGeometry args={[3.2, 0.14, 0.45]} />
            <meshStandardMaterial color="#5c3d24" />
          </mesh>
        ))}

        <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.2, 3.0, 8.4]} />
          <meshStandardMaterial color="#734728" roughness={0.78} />
        </mesh>

        <NordicRoof width={8.6} height={3.2} depth={9.8} yOffset={4.6} roofColor="#2b3440" />

        <mesh position={[0, 5.2, -0.4]} castShadow>
          <boxGeometry args={[4.2, 2.4, 4.6]} />
          <meshStandardMaterial color="#633c20" roughness={0.78} />
        </mesh>
        <NordicRoof width={5.2} height={2.8} depth={5.6} yOffset={7.5} roofColor="#222a33" />

        <mesh position={[0, 9.2, -0.4]} castShadow>
          <boxGeometry args={[1.8, 1.8, 1.8]} />
          <meshStandardMaterial color="#331e0f" />
        </mesh>
        <mesh position={[0, 10.9, -0.4]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.5, 2.1, 4]} />
          <meshStandardMaterial color="#11161c" />
        </mesh>

        <mesh position={[0, 1.6, 4.22]}>
          <boxGeometry args={[1.7, 2.3, 0.12]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#fb923c"
            emissiveIntensity={isMorning ? 0.35 : 1.4}
          />
        </mesh>
        <DoorThresholdRing
          position={[0, 0.06, 5.8]}
          color="#fbbf24"
          active={enteredZone === 'stave'}
        />
        {!isMorning && (
          <pointLight position={[0, 2.1, 5.1]} color="#fb923c" intensity={3.2} distance={14} />
        )}

        {[-1.5, 1.5].map((lx) => (
          <mesh key={lx} position={[lx, 2.1, 4.4]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial
              color="#fde047"
              emissive="#f59e0b"
              emissiveIntensity={isMorning ? 0.3 : 1.8}
            />
          </mesh>
        ))}

        {hoveredZone === 'stave' && (
          <Html position={[0, 12.2, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-amber-400/70 text-amber-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Grand Stave Hall — Click to Capture or Upload PDF</span>
            </div>
          </Html>
        )}
      </group>

      {/* 2. BUILDER'S FORGE CABIN (Ideas) */}
      <group
        position={[VILLAGE_DISTRICTS.ideas.buildingPos.x, 0, VILLAGE_DISTRICTS.ideas.buildingPos.z]}
        rotation={[0, -0.55, 0]}
        onClick={(e) => {
          e.stopPropagation();
          handleDistrictClick('ideas');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone('ideas');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 2.7, 4.6]} />
          <meshStandardMaterial color="#4e311c" roughness={0.85} />
        </mesh>
        <NordicRoof width={6.4} height={2.6} depth={5.6} yOffset={3.8} roofColor="#26332c" />
        <mesh position={[0, 1.15, 2.32]}>
          <boxGeometry args={[1.2, 1.9, 0.1]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={isMorning ? 0.3 : 1.1}
          />
        </mesh>
        <DoorThresholdRing
          position={[0, 0.06, 3.1]}
          color="#38bdf8"
          active={enteredZone === 'ideas'}
        />
        <mesh position={[-3.2, 0.45, 1.2]} castShadow>
          <cylinderGeometry args={[0.55, 0.7, 0.9, 10]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[-3.2, 0.95, 1.2]}>
          <sphereGeometry args={[0.38, 12, 12]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#00e5ff"
            emissiveIntensity={isMorning ? 0.5 : 1.6}
          />
        </mesh>
        <pointLight ref={forgeRef} position={[-3.2, 1.4, 1.2]} color="#38bdf8" intensity={2.2} distance={10} />

        {hoveredZone === 'ideas' && (
          <Html position={[0, 6.2, 0]} center distanceFactor={30}>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/95 border border-cyan-400/70 text-cyan-200 text-[11px] font-medium shadow-xl whitespace-nowrap pointer-events-none">
              <Lightbulb className="w-3 h-3 text-cyan-400" />
              <span>Builder&apos;s Forge • {countByCat('ideas')} Ideas</span>
            </div>
          </Html>
        )}
      </group>

      {/* 3. MEAD HALL & CAMPFIRE (Conversations) */}
      <group
        position={[
          VILLAGE_DISTRICTS.conversations.buildingPos.x,
          0,
          VILLAGE_DISTRICTS.conversations.buildingPos.z,
        ]}
        rotation={[0, 0.45, 0]}
        onClick={(e) => {
          e.stopPropagation();
          handleDistrictClick('conversations');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone('conversations');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.0, 2.7, 4.4]} />
          <meshStandardMaterial color="#52331c" roughness={0.85} />
        </mesh>
        <NordicRoof width={7.0} height={2.6} depth={5.4} yOffset={3.8} roofColor="#262a33" />
        <mesh position={[0, 1.15, 2.22]}>
          <boxGeometry args={[1.3, 1.9, 0.1]} />
          <meshStandardMaterial
            color="#e879f9"
            emissive="#c026d3"
            emissiveIntensity={isMorning ? 0.25 : 1.0}
          />
        </mesh>
        <DoorThresholdRing
          position={[0, 0.06, 3.0]}
          color="#e040fb"
          active={enteredZone === 'conversations'}
        />
        <group position={[0, 0, 4.4]}>
          <mesh position={[0, 0.18, 0]} receiveShadow>
            <torusGeometry args={[0.75, 0.22, 8, 14]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <coneGeometry args={[0.45, 0.9, 8]} />
            <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={1.6} />
          </mesh>
          <pointLight ref={fireRef} position={[0, 1.0, 0]} color="#fb923c" intensity={2.6} distance={12} />
        </group>

        {hoveredZone === 'conversations' && (
          <Html position={[0, 6.2, 0]} center distanceFactor={30}>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/95 border border-fuchsia-400/70 text-fuchsia-200 text-[11px] font-medium shadow-xl whitespace-nowrap pointer-events-none">
              <MessageSquare className="w-3 h-3 text-fuchsia-400" />
              <span>Mead Hall &amp; Hearth • {countByCat('conversations')} Conversations</span>
            </div>
          </Html>
        )}
      </group>

      {/* 4. ELDER'S ARCHIVE LIBRARY (Knowledge & PDFs) */}
      <group
        position={[
          VILLAGE_DISTRICTS.knowledge.buildingPos.x,
          0,
          VILLAGE_DISTRICTS.knowledge.buildingPos.z,
        ]}
        rotation={[0, -0.45, 0]}
        onClick={(e) => {
          e.stopPropagation();
          handleDistrictClick('knowledge');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone('knowledge');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 2.8, 5.2]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.8, 0]} castShadow>
          <boxGeometry args={[4.4, 2.2, 4.4]} />
          <meshStandardMaterial color="#4a2e19" roughness={0.85} />
        </mesh>
        <NordicRoof width={5.6} height={2.9} depth={5.6} yOffset={6.1} roofColor="#1c2c24" />
        <mesh position={[0, 1.15, 2.62]}>
          <boxGeometry args={[1.3, 2.0, 0.1]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={isMorning ? 0.3 : 1.1}
          />
        </mesh>
        <DoorThresholdRing
          position={[0, 0.06, 3.4]}
          color="#34d399"
          active={enteredZone === 'knowledge'}
        />
        <mesh position={[0, 3.8, 2.22]}>
          <boxGeometry args={[1.4, 0.9, 0.1]} />
          <meshStandardMaterial
            color="#6ee7b7"
            emissive="#10b981"
            emissiveIntensity={isMorning ? 0.25 : 1.0}
          />
        </mesh>
        {!isMorning && (
          <pointLight position={[0, 2.2, 3.4]} color="#34d399" intensity={1.8} distance={10} />
        )}

        {hoveredZone === 'knowledge' && (
          <Html position={[0, 8.4, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/95 border border-emerald-400/70 text-emerald-200 text-[11px] font-medium shadow-xl whitespace-nowrap pointer-events-none">
              <BookOpen className="w-3 h-3 text-emerald-400" />
              <span>Elder&apos;s Archive • {countByCat('knowledge')} Docs &amp; PDFs</span>
            </div>
          </Html>
        )}
      </group>

      {/* 5. CLIFFSIDE RUNESTONES (Reflections) */}
      <group
        position={[
          VILLAGE_DISTRICTS.reflections.buildingPos.x,
          VILLAGE_DISTRICTS.reflections.buildingPos.y,
          VILLAGE_DISTRICTS.reflections.buildingPos.z,
        ]}
        onClick={(e) => {
          e.stopPropagation();
          handleDistrictClick('reflections');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone('reflections');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <mesh position={[0, 1.8, 0]} castShadow>
          <boxGeometry args={[1.1, 3.6, 0.55]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.0, 0.29]}>
          <boxGeometry args={[0.45, 1.9, 0.04]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={isMorning ? 0.4 : 1.6}
          />
        </mesh>
        <DoorThresholdRing
          position={[0, -0.25, 2.1]}
          color="#fbbf24"
          active={enteredZone === 'reflections'}
        />
        <mesh position={[-1.9, 1.1, 0.8]} rotation={[0, 0.3, -0.06]} castShadow>
          <boxGeometry args={[0.7, 2.2, 0.45]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[1.9, 1.0, 0.9]} rotation={[0, -0.35, 0.05]} castShadow>
          <boxGeometry args={[0.65, 2.0, 0.45]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {!isMorning && (
          <pointLight position={[0, 2.4, 1.2]} color="#fbbf24" intensity={2.0} distance={10} />
        )}

        {hoveredZone === 'reflections' && (
          <Html position={[0, 4.6, 0]} center distanceFactor={30}>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/95 border border-amber-400/70 text-amber-200 text-[11px] font-medium shadow-xl whitespace-nowrap pointer-events-none">
              <Compass className="w-3 h-3 text-amber-400" />
              <span>Cliffside Runestones • {countByCat('reflections')} Reflections</span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

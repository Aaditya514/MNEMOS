import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Plus, Lightbulb, MessageSquare, BookOpen, Compass } from 'lucide-react';
import { VILLAGE_DISTRICTS } from '../../engine/coordinates';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { CategoryType } from '../../types';
import { GlbModel } from './GlbModel';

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
      {/* 1. GRAND CENTRAL STAVE HALL (Blender GLB) */}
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
        <GlbModel url="/models/stave-hall.glb" />
        <DoorThresholdRing
          position={[0, 0.06, 5.8]}
          color="#fbbf24"
          active={enteredZone === 'stave'}
        />
        {!isMorning && (
          <pointLight position={[0, 2.3, 5.4]} color="#fb923c" intensity={3.2} distance={14} />
        )}

        {hoveredZone === 'stave' && (
          <Html position={[0, 14.5, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-amber-400/70 text-amber-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Grand Stave Hall — Click to Capture or Upload PDF</span>
            </div>
          </Html>
        )}
      </group>

      {/* 2. BUILDER'S FORGE CABIN (Ideas -> Blender GLB) */}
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
        <GlbModel url="/models/forge-cabin.glb" />
        <DoorThresholdRing
          position={[0, 0.06, 3.1]}
          color="#38bdf8"
          active={enteredZone === 'ideas'}
        />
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

      {/* 3. MEAD HALL & CAMPFIRE (Conversations -> Blender GLB) */}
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
        <GlbModel url="/models/mead-hall.glb" />
        <DoorThresholdRing
          position={[0, 0.06, 3.0]}
          color="#e040fb"
          active={enteredZone === 'conversations'}
        />
        {/* Outdoor Stone Campfire & Flickering Light */}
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

      {/* 4. ELDER'S ARCHIVE TOWER (Knowledge & PDFs -> Blender GLB) */}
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
        <GlbModel url="/models/archive-tower.glb" />
        <DoorThresholdRing
          position={[0, 0.06, 3.4]}
          color="#34d399"
          active={enteredZone === 'knowledge'}
        />
        {!isMorning && (
          <pointLight position={[0, 2.2, 3.4]} color="#34d399" intensity={1.8} distance={10} />
        )}

        {hoveredZone === 'knowledge' && (
          <Html position={[0, 8.6, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/95 border border-emerald-400/70 text-emerald-200 text-[11px] font-medium shadow-xl whitespace-nowrap pointer-events-none">
              <BookOpen className="w-3 h-3 text-emerald-400" />
              <span>Elder&apos;s Archive • {countByCat('knowledge')} Docs &amp; PDFs</span>
            </div>
          </Html>
        )}
      </group>

      {/* 5. CLIFFSIDE RUNESTONES (Reflections -> Blender GLB) */}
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
        <GlbModel url="/models/runestone-shrine.glb" />
        <DoorThresholdRing
          position={[0, -0.25, 2.1]}
          color="#fbbf24"
          active={enteredZone === 'reflections'}
        />
        {!isMorning && (
          <pointLight position={[0, 2.4, 1.2]} color="#fbbf24" intensity={2.0} distance={10} />
        )}

        {hoveredZone === 'reflections' && (
          <Html position={[0, 5.0, 0]} center distanceFactor={30}>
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

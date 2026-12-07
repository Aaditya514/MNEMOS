import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Plus, Lightbulb, MessageSquare, BookOpen, Compass } from 'lucide-react';
import {
  TRAVELERS_HOME_LOCATION,
  VILLAGE_DISTRICTS,
} from '../../engine/coordinates';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { CategoryType } from '../../types';
import { GlbModel } from './GlbModel';
import { HingedDoorModel } from './HingedDoorModel';
import { sceneTransitionManager } from '../../game/controllers/SceneTransitionManager';

const DoorThresholdRing: React.FC<{
  position: [number, number, number];
  color: string;
  active: boolean;
}> = ({ position, color, active }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={position}>
    <ringGeometry args={[1.05, 1.35, 24]} />
    <meshBasicMaterial color={color} transparent opacity={active ? 0.92 : 0.3} />
  </mesh>
);

export const VillageBuildings: React.FC = () => {
  const { nodes, isolateCategory, showAllCategories, activeCategories } = useKnowledgeStore();
  const { openCaptureModal, timeOfDay, enteredZone, cameraPreset } = useSpatialStore();
  const isMorning = timeOfDay === 'morning';
  const isWalkMode = cameraPreset === 'walk';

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
      forgeRef.current.intensity = (2.4 + Math.sin(t * 5.5) * 0.4) * scale;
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
      {/* 1. TRAVELER'S HOME (Personal Space / Stave Hub) */}
      <group
        position={[
          TRAVELERS_HOME_LOCATION.buildingPos.x,
          TRAVELERS_HOME_LOCATION.buildingPos.y,
          TRAVELERS_HOME_LOCATION.buildingPos.z,
        ]}
        rotation={[0, TRAVELERS_HOME_LOCATION.rotationY, 0]}
        onClick={(e) => {
          if (isWalkMode) {
            e.stopPropagation();
            if (enteredZone === 'stave') sceneTransitionManager.enterInterior('stave');
            return;
          }
          e.stopPropagation();
          openCaptureModal();
        }}
        onPointerOver={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          setHoveredZone('stave');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <GlbModel url="/models/buildings/traveler-home-exterior.glb" />
        <HingedDoorModel
          doorId="stave"
          url="/models/buildings/traveler-home-door.glb"
          shouldOpen={enteredZone === 'stave'}
        />
        <DoorThresholdRing
          position={[0, 0.38, 4.1]}
          color="#fbbf24"
          active={enteredZone === 'stave'}
        />
        {!isMorning && (
          <pointLight position={[0, 2.3, 4.3]} color="#fb923c" intensity={2.8} distance={14} />
        )}

        {hoveredZone === 'stave' && (
          <Html position={[0, 8.2, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-amber-400/70 text-amber-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Traveler's Home — Walk up &amp; Press E to Enter</span>
            </div>
          </Html>
        )}
      </group>

      {/* 2. BLACKSMITH'S FORGE (IDEAS) */}
      <group
        position={[
          VILLAGE_DISTRICTS.ideas.buildingPos.x,
          VILLAGE_DISTRICTS.ideas.buildingPos.y,
          VILLAGE_DISTRICTS.ideas.buildingPos.z,
        ]}
        rotation={[0, VILLAGE_DISTRICTS.ideas.rotationY, 0]}
        onClick={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          handleDistrictClick('ideas');
        }}
        onPointerOver={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          setHoveredZone('ideas');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <GlbModel url="/models/buildings/blacksmith-exterior.glb" />
        <HingedDoorModel
          doorId="ideas"
          url="/models/buildings/blacksmith-door.glb"
          shouldOpen={enteredZone === 'ideas'}
        />
        <DoorThresholdRing
          position={[0, 0.36, 4.95]}
          color="#38bdf8"
          active={enteredZone === 'ideas'}
        />
        <pointLight ref={forgeRef} position={[2.8, 1.8, 1.5]} color="#f97316" intensity={2.4} distance={13} />

        {hoveredZone === 'ideas' && (
          <Html position={[0, 8.2, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-cyan-400/70 text-cyan-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <Lightbulb className="w-3.5 h-3.5 text-cyan-400" />
              <span>Blacksmith's Forge — {countByCat('ideas')} Ideas</span>
            </div>
          </Html>
        )}
      </group>

      {/* 3. MEAD LONGHOUSE (CONVERSATIONS) */}
      <group
        position={[
          VILLAGE_DISTRICTS.conversations.buildingPos.x,
          VILLAGE_DISTRICTS.conversations.buildingPos.y,
          VILLAGE_DISTRICTS.conversations.buildingPos.z,
        ]}
        rotation={[0, VILLAGE_DISTRICTS.conversations.rotationY, 0]}
        onClick={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          handleDistrictClick('conversations');
        }}
        onPointerOver={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          setHoveredZone('conversations');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <GlbModel url="/models/buildings/longhouse-exterior.glb" />
        <HingedDoorModel
          doorId="conversations"
          url="/models/buildings/longhouse-door.glb"
          shouldOpen={enteredZone === 'conversations'}
        />
        <DoorThresholdRing
          position={[0, 0.2, 9.0]}
          color="#e040fb"
          active={enteredZone === 'conversations'}
        />
        <pointLight ref={fireRef} position={[0, 2.6, 8.6]} color="#fb923c" intensity={2.6} distance={16} />

        {hoveredZone === 'conversations' && (
          <Html position={[0, 11.6, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-fuchsia-400/70 text-fuchsia-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <MessageSquare className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Mead Longhouse — {countByCat('conversations')} Conversations</span>
            </div>
          </Html>
        )}
      </group>

      {/* 4. ELDER'S LIBRARY (KNOWLEDGE) */}
      <group
        position={[
          VILLAGE_DISTRICTS.knowledge.buildingPos.x,
          VILLAGE_DISTRICTS.knowledge.buildingPos.y,
          VILLAGE_DISTRICTS.knowledge.buildingPos.z,
        ]}
        rotation={[0, VILLAGE_DISTRICTS.knowledge.rotationY, 0]}
        onClick={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          handleDistrictClick('knowledge');
        }}
        onPointerOver={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          setHoveredZone('knowledge');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <GlbModel url="/models/buildings/elder-library-exterior.glb" />
        <HingedDoorModel
          doorId="knowledge"
          url="/models/buildings/elder-library-door.glb"
          shouldOpen={enteredZone === 'knowledge'}
        />
        <DoorThresholdRing
          position={[0, 0.2, 7.4]}
          color="#34d399"
          active={enteredZone === 'knowledge'}
        />
        {!isMorning && (
          <pointLight position={[0, 2.8, 7.0]} color="#34d399" intensity={2.3} distance={15} />
        )}

        {hoveredZone === 'knowledge' && (
          <Html position={[0, 13.6, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-emerald-400/70 text-emerald-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              <span>Elder's Library — {countByCat('knowledge')} Knowledge Docs</span>
            </div>
          </Html>
        )}
      </group>

      {/* 5. RUNESTONE SANCTUARY (REFLECTIONS) */}
      <group
        position={[
          VILLAGE_DISTRICTS.reflections.buildingPos.x,
          VILLAGE_DISTRICTS.reflections.buildingPos.y,
          VILLAGE_DISTRICTS.reflections.buildingPos.z,
        ]}
        rotation={[0, VILLAGE_DISTRICTS.reflections.rotationY, 0]}
        onClick={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          handleDistrictClick('reflections');
        }}
        onPointerOver={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          setHoveredZone('reflections');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredZone(null);
          document.body.style.cursor = 'default';
        }}
      >
        <GlbModel url="/models/buildings/sanctuary-exterior.glb" />
        <HingedDoorModel
          doorId="reflections"
          url="/models/buildings/sanctuary-door.glb"
          shouldOpen={enteredZone === 'reflections'}
        />
        <DoorThresholdRing
          position={[0, 0.28, 4.65]}
          color="#fbbf24"
          active={enteredZone === 'reflections'}
        />
        {!isMorning && (
          <pointLight position={[0, 2.6, 4.3]} color="#fbbf24" intensity={2.4} distance={14} />
        )}

        {hoveredZone === 'reflections' && (
          <Html position={[0, 10.6, 0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-yellow-400/70 text-yellow-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <Compass className="w-3.5 h-3.5 text-yellow-400" />
              <span>Runestone Sanctuary — {countByCat('reflections')} Reflections</span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

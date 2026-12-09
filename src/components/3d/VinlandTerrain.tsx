import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Anchor } from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { GlbModel } from './GlbModel';
import { liveBoatState } from '../../game/state/LivePlayerState';
import { VikingLongshipMesh } from './VikingLongshipMesh';

const FjordWaterSurface: React.FC<{ isMorning: boolean }> = ({ isMorning }) => {
  const { scene } = useGLTF('/models/env/env-water.glb', '/draco/');
  const waterScene = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.receiveShadow = true;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.isMeshStandardMaterial) {
          const clonedMat = mat.clone();
          clonedMat.roughness = 0.28;
          clonedMat.metalness = 0.15;
          clonedMat.color = new THREE.Color(isMorning ? '#257099' : '#0f2d47');
          clonedMat.emissive = new THREE.Color(isMorning ? '#0e3c57' : '#081b2e');
          clonedMat.emissiveIntensity = isMorning ? 0.45 : 0.35;
          mesh.material = clonedMat;
        }
      }
    });
    return copy;
  }, [scene, isMorning]);

  return <primitive object={waterScene} />;
};

const cloneCenteredBoat = (scene: THREE.Group): THREE.Group => {
  const copy = scene.clone(true);
  if (copy.children[0]) {
    copy.children[0].position.set(0, 0, 0);
    copy.children[0].rotation.set(0, 0, 0);
    copy.children[0].quaternion.identity();
  }
  copy.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return copy;
};

const MovingFjordBoats: React.FC<{ isMorning: boolean }> = ({ isMorning }) => {
  const longshipGltf = useGLTF('/models/env/env-longship.glb', '/draco/');

  const longshipScene = useMemo(() => cloneCenteredBoat(longshipGltf.scene), [longshipGltf.scene]);

  const longshipRef = useRef<THREE.Group>(null);
  const rowboatRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (longshipRef.current) {
      // Cruise smoothly in an elliptical loop across the open deep fjord water
      const omega = 0.085;
      const angle = t * omega;
      const rx = 22.0;
      const rz = 4.5;
      const centerZ = 31.8;

      const x = Math.cos(angle) * rx;
      const z = centerZ + Math.sin(angle) * rz;
      const dx = -Math.sin(angle) * rx * omega;
      const dz = Math.cos(angle) * rz * omega;

      longshipRef.current.position.set(
        x,
        -1.65 + Math.sin(t * 1.15) * 0.09 + Math.sin(t * 0.53) * 0.04,
        z
      );
      longshipRef.current.rotation.order = 'YXZ';
      longshipRef.current.rotation.y = Math.atan2(dx, dz);
      longshipRef.current.rotation.z = Math.sin(t * 0.95) * 0.032;
      longshipRef.current.rotation.x = Math.sin(t * 1.35 + 0.8) * 0.018;
    }

    if (rowboatRef.current) {
      rowboatRef.current.rotation.order = 'YXZ';
      if (liveBoatState.boarded) {
        rowboatRef.current.position.set(
          liveBoatState.position.x,
          liveBoatState.position.y,
          liveBoatState.position.z
        );
        rowboatRef.current.rotation.y = liveBoatState.yaw;
        rowboatRef.current.rotation.z = Math.sin(t * 1.4) * 0.025;
        rowboatRef.current.rotation.x =
          -Math.min(Math.abs(liveBoatState.speed) / 10, 1) * 0.05 + Math.cos(t * 1.2) * 0.015;
      } else {
        // Gentle tethered bobbing around its current moored position
        rowboatRef.current.position.set(
          liveBoatState.position.x + Math.sin(t * 0.42) * 0.2,
          -1.65 + Math.sin(t * 1.3 + 0.6) * 0.07,
          liveBoatState.position.z + Math.cos(t * 0.35) * 0.25
        );
        rowboatRef.current.rotation.y = liveBoatState.yaw + Math.sin(t * 0.38) * 0.09;
        rowboatRef.current.rotation.z = Math.sin(t * 1.1 + 0.4) * 0.04;
        rowboatRef.current.rotation.x = Math.cos(t * 0.95) * 0.022;
      }
    }
  });

  return (
    <group>
      <group ref={longshipRef} position={[-23.5, -1.65, 26.5]}>
        <primitive object={longshipScene} />
      </group>
      <group ref={rowboatRef} position={[-14.8, -1.65, 22.8]}>
        <VikingLongshipMesh isMorning={isMorning} />
      </group>
    </group>
  );
};

export const VinlandTerrain: React.FC = () => {
  const { openCaptureModal, timeOfDay, enteredZone, cameraPreset } = useSpatialStore();
  const isMorning = timeOfDay === 'morning';
  const isWalkMode = cameraPreset === 'walk';

  const [dockHovered, setDockHovered] = useState(false);

  return (
    <group>
      {/* Blender Enhanced Terrain, Alpine Peaks, Waterfall, Fjord Water, Forest & Village Props */}
      <GlbModel url="/models/env/env-terrain.glb" />
      <GlbModel url="/models/env/env-mountains.glb" />
      <FjordWaterSurface isMorning={isMorning} />
      {/* Endless Fjord Horizon Sea Skirting Outer Valley Edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.75, 0]} receiveShadow>
        <circleGeometry args={[340, 48]} />
        <meshStandardMaterial
          color={isMorning ? '#257099' : '#0f2d47'}
          emissive={isMorning ? '#0e3c57' : '#081b2e'}
          emissiveIntensity={isMorning ? 0.35 : 0.25}
          roughness={0.3}
          metalness={0.12}
        />
      </mesh>
      <GlbModel url="/models/env/env-waterfall.glb" />
      <GlbModel url="/models/env/env-forest.glb" />
      <GlbModel url="/models/env/env-vegetation.glb" />
      <GlbModel url="/models/env/env-bridge.glb" />
      <GlbModel url="/models/env/env-props.glb" />

      {/* Animated Playable Viking Longship & Outer Fjord Longship */}
      <MovingFjordBoats isMorning={isMorning} />

      {/* Interactive Fjord Pier & Dock Entrance */}
      <group
        onClick={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          openCaptureModal();
        }}
        onPointerOver={(e) => {
          if (isWalkMode) return;
          e.stopPropagation();
          setDockHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setDockHovered(false);
          document.body.style.cursor = 'default';
        }}
      >
        <GlbModel url="/models/env/env-dock.glb" />

        {/* Dock interactive ring on Fjord Pier (-19.5, 0.35, 20.0) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-19.5, 0.36, 20.0]}>
          <ringGeometry args={[1.05, 1.35, 24]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={enteredZone === 'dock' ? 0.9 : 0.32} />
        </mesh>

        {dockHovered && (
          <Html position={[-19.5, 3.8, 20.0]} center distanceFactor={32}>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/95 border border-sky-400/70 text-sky-200 text-[11px] font-semibold shadow-2xl whitespace-nowrap pointer-events-none">
              <Anchor className="w-3.5 h-3.5 text-sky-400" />
              <span>Fjord Longship Dock — Click to Import Voyage</span>
            </div>
          </Html>
        )}
      </group>

      {/* Central Square Fire Pit + Village Lantern Lights */}
      <pointLight
        position={[0, 1.35, -3.5]}
        color="#fb923c"
        intensity={isMorning ? 0.9 : 3.4}
        distance={16}
      />
      {!isMorning && (
        <>
          <pointLight position={[-8.0, 2.3, -5.0]} color="#fbbf24" intensity={2.2} distance={14} />
          <pointLight position={[3.28, 2.2, 1.73]} color="#fb923c" intensity={2.2} distance={14} />
          <pointLight position={[0.39, 2.6, 10.94]} color="#fb923c" intensity={2.2} distance={14} />
          <pointLight position={[-17.9, 2.2, 12.4]} color="#38bdf8" intensity={2.2} distance={14} />
          <pointLight position={[18.5, 2.1, 10.8]} color="#fbbf24" intensity={2.0} distance={14} />
        </>
      )}
    </group>
  );
};

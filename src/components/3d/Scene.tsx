import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { AuroraSky } from './AuroraSky';
import { VinlandTerrain } from './VinlandTerrain';
import { VillageBuildings } from './VillageBuildings';
import { VillageTravelers } from './VillageTravelers';
import { WalkableAvatar } from './WalkableAvatar';
import { Constellation } from './Constellation';
import { CameraRig } from './CameraRig';
import { useSpatialStore } from '../../store/useSpatialStore';

export const Scene: React.FC = () => {
  const { resetView, timeOfDay } = useSpatialStore();
  const isMorning = timeOfDay === 'morning';

  return (
    <div className="w-full h-full absolute inset-0 z-0">
      <Canvas
        camera={{ position: [-25, 11.5, 25], fov: 54 }}
        gl={{ antialias: true, alpha: false }}
        shadows
        onPointerMissed={() => {
          resetView();
        }}
      >
        {/* Dynamic Nordic Sky & Horizon Fog (Morning Golden Dawn vs Aurora Night) */}
        <color attach="background" args={[isMorning ? '#6ba3c9' : '#091124']} />
        <fog attach="fog" args={[isMorning ? '#a4cae0' : '#091124', 52, 165]} />

        {/* Ambient + Directional Lighting (brighter fill so Nordic wood & grass pop clearly) */}
        <ambientLight
          intensity={isMorning ? 0.95 : 0.72}
          color={isMorning ? '#fef3c7' : '#93c5fd'}
        />
        <hemisphereLight
          args={[
            isMorning ? '#bae6fd' : '#34d399',
            isMorning ? '#3f6212' : '#1e293b',
            isMorning ? 0.8 : 0.65,
          ]}
        />
        <directionalLight
          position={isMorning ? [30, 48, -28] : [-20, 42, 24]}
          intensity={isMorning ? 2.2 : 1.35}
          color={isMorning ? '#fde68a' : '#e2e8f0'}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-35}
          shadow-camera-right={35}
          shadow-camera-top={35}
          shadow-camera-bottom={-35}
        />

        {/* 3D Vinland Memory Village Layers */}
        <Suspense fallback={null}>
          <AuroraSky />
          <VinlandTerrain />
          <VillageBuildings />
          <VillageTravelers />
          <WalkableAvatar />
          <Constellation />
        </Suspense>
        <CameraRig />
      </Canvas>
    </div>
  );
};

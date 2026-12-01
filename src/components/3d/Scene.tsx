import React from 'react';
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
        camera={{ position: [-24, 19, 28], fov: 54 }}
        gl={{ antialias: true, alpha: false }}
        shadows
        onPointerMissed={() => {
          resetView();
        }}
      >
        {/* Dynamic Nordic Sky & Horizon Fog (Morning Golden Dawn vs Aurora Night) */}
        <color attach="background" args={[isMorning ? '#6ba3c9' : '#070d1f']} />
        <fog attach="fog" args={[isMorning ? '#a4cae0' : '#070d1f', 52, 185]} />

        {/* Ambient + Directional Lighting */}
        <ambientLight
          intensity={isMorning ? 0.85 : 0.48}
          color={isMorning ? '#fef3c7' : '#94a3b8'}
        />
        <hemisphereLight
          args={[
            isMorning ? '#bae6fd' : '#38bdf8',
            isMorning ? '#3f6212' : '#1e293b',
            isMorning ? 0.75 : 0.45,
          ]}
        />
        <directionalLight
          position={isMorning ? [30, 48, -28] : [-20, 42, 24]}
          intensity={isMorning ? 2.15 : 1.15}
          color={isMorning ? '#fde68a' : '#cbd5e1'}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-35}
          shadow-camera-right={35}
          shadow-camera-top={35}
          shadow-camera-bottom={-35}
        />

        {/* 3D Vinland Memory Village Layers */}
        <AuroraSky />
        <VinlandTerrain />
        <VillageBuildings />
        <VillageTravelers />
        <WalkableAvatar />
        <Constellation />
        <CameraRig />
      </Canvas>
    </div>
  );
};

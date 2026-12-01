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
  const { resetView } = useSpatialStore();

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
        {/* Deep Nordic Twilight Sky */}
        <color attach="background" args={['#070d1f']} />
        <fog attach="fog" args={['#070d1f', 48, 175]} />

        {/* Twilight Moon / Aurora Ambient + Warm Village Lighting */}
        <ambientLight intensity={0.48} color="#94a3b8" />
        <hemisphereLight args={['#38bdf8', '#1e293b', 0.45]} />
        <directionalLight
          position={[-20, 42, 24]}
          intensity={1.15}
          color="#cbd5e1"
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

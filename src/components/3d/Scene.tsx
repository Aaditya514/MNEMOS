import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { AuroraSky } from './AuroraSky';
import { VinlandTerrain } from './VinlandTerrain';
import { VillageBuildings } from './VillageBuildings';
import { VillageTravelers } from './VillageTravelers';
import { WalkableAvatar } from './WalkableAvatar';
import { Constellation } from './Constellation';
import { CameraRig } from './CameraRig';
import { BuildingInteriorScene } from './BuildingInteriorScene';
import { isEnterableBuilding } from '../../game/data/interiorsRegistry';
import { useSpatialStore } from '../../store/useSpatialStore';

export const Scene: React.FC = () => {
  const { resetView, timeOfDay, isIndoor, activeInteriorId } = useSpatialStore();
  const isMorning = timeOfDay === 'morning';
  const showInterior = isIndoor && isEnterableBuilding(activeInteriorId);

  return (
    <div className="w-full h-full absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 3.6, 7.2], fov: 54 }}
        gl={{ antialias: true, alpha: false }}
        shadows
        onPointerMissed={() => {
          if (!isIndoor) resetView();
        }}
      >
        {!showInterior && (
          <>
            <color attach="background" args={[isMorning ? '#6ba3c9' : '#091124']} />
            <fog attach="fog" args={[isMorning ? '#a4cae0' : '#091124', 65, 195]} />

            <ambientLight
              intensity={isMorning ? 0.95 : 0.72}
              color={isMorning ? '#fef3c7' : '#93c5fd'}
            />
            <hemisphereLight
              args={[
                isMorning ? '#bae6fd' : '#34d399',
                isMorning ? '#3f6212' : '#1e293b',
                isMorning ? 0.85 : 0.65,
              ]}
            />
            <directionalLight
              position={isMorning ? [28, 46, 26] : [-20, 42, 24]}
              intensity={isMorning ? 2.15 : 1.4}
              color={isMorning ? '#fde68a' : '#e2e8f0'}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-bias={-0.0005}
              shadow-normalBias={0.06}
              shadow-camera-left={-54}
              shadow-camera-right={54}
              shadow-camera-top={54}
              shadow-camera-bottom={-54}
            />
            <directionalLight
              position={[-24, 22, -26]}
              intensity={isMorning ? 0.65 : 0.45}
              color={isMorning ? '#bae6fd' : '#60a5fa'}
            />
          </>
        )}

        <Suspense fallback={null}>
          {showInterior ? (
            <BuildingInteriorScene interiorId={activeInteriorId} />
          ) : (
            <>
              <AuroraSky />
              <VinlandTerrain />
              <VillageBuildings />
              <VillageTravelers />
              <Constellation />
            </>
          )}
          <WalkableAvatar />
        </Suspense>
        <CameraRig />
      </Canvas>
    </div>
  );
};

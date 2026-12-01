import React from 'react';
import { Canvas } from '@react-three/fiber';
import { GroundRoom } from './GroundRoom';
import { Constellation } from './Constellation';
import { CameraRig } from './CameraRig';
import { GalaxyField } from './GalaxyField';
import { useSpatialStore } from '../../store/useSpatialStore';

export const Scene: React.FC = () => {
  const { resetView } = useSpatialStore();

  return (
    <div className="w-full h-full absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 34, 68], fov: 58 }}
        gl={{ antialias: true, alpha: false }}
        shadows
        onPointerMissed={() => {
          resetView();
        }}
      >
        <color attach="background" args={['#02050d']} />

        {/* Deep space fog for infinite celestial depth */}
        <fog attach="fog" args={['#02050d', 50, 230]} />

        {/* Warm Studio + Cool Cosmic Lighting */}
        <ambientLight intensity={0.45} />
        <directionalLight
          position={[18, 35, 22]}
          intensity={1.3}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[0, 6.5, -2]} intensity={2.0} color="#fed7aa" distance={26} />
        <pointLight position={[0, 22, 0]} intensity={1.8} color="#38bdf8" distance={45} />

        {/* 3D Scene Layers */}
        <GalaxyField />
        <GroundRoom />
        <Constellation />
        <CameraRig />
      </Canvas>
    </div>
  );
};

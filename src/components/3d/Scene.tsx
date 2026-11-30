import React from 'react';
import { Canvas } from '@react-three/fiber';
import { GroundRoom } from './GroundRoom';
import { Constellation } from './Constellation';
import { CameraRig } from './CameraRig';

export const Scene: React.FC = () => {
  return (
    <div className="w-full h-full absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 18, 45], fov: 60 }}
        gl={{ antialias: true, alpha: false }}
        shadows
      >
        <color attach="background" args={['#030712']} />
        
        {/* Deep space fog for infinite celestial atmosphere */}
        <fog attach="fog" args={['#030712', 30, 140]} />

        {/* Ambient & Directional Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[15, 30, 20]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[0, 8, 0]} intensity={2.5} color="#38bdf8" distance={25} />

        {/* 3D Scene Layers */}
        <GroundRoom />
        <Constellation />
        <CameraRig />
      </Canvas>
    </div>
  );
};

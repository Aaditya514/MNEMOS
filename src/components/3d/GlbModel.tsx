import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface GlbModelProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
}

export const GlbModel: React.FC<GlbModelProps> = ({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  // Uses local /draco/ decoder copied from three/examples/jsm/libs/draco/gltf
  const { scene } = useGLTF(url, '/draco/');

  const clonedScene = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  return (
    <primitive
      object={clonedScene}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
};

// Preload all village models for instant startup
useGLTF.preload('/models/stave-hall.glb', '/draco/');
useGLTF.preload('/models/forge-cabin.glb', '/draco/');
useGLTF.preload('/models/mead-hall.glb', '/draco/');
useGLTF.preload('/models/archive-tower.glb', '/draco/');
useGLTF.preload('/models/runestone-shrine.glb', '/draco/');
useGLTF.preload('/models/longship.glb', '/draco/');

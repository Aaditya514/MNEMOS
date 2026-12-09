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

// Preload core enhanced Blender world, buildings, and playable character assets
useGLTF.preload('/models/nordic-traveler.glb', '/draco/');
useGLTF.preload('/models/env/env-terrain.glb', '/draco/');
useGLTF.preload('/models/env/env-mountains.glb', '/draco/');
useGLTF.preload('/models/env/env-water.glb', '/draco/');
useGLTF.preload('/models/env/env-bridge.glb', '/draco/');
useGLTF.preload('/models/env/env-dock.glb', '/draco/');
useGLTF.preload('/models/env/env-forest.glb', '/draco/');
useGLTF.preload('/models/env/env-props.glb', '/draco/');
useGLTF.preload('/models/buildings/traveler-home-exterior.glb', '/draco/');
useGLTF.preload('/models/buildings/traveler-home-door.glb', '/draco/');
useGLTF.preload('/models/buildings/blacksmith-exterior.glb', '/draco/');
useGLTF.preload('/models/buildings/longhouse-exterior.glb', '/draco/');
useGLTF.preload('/models/buildings/sanctuary-exterior.glb', '/draco/');
useGLTF.preload('/models/buildings/elder-library-exterior.glb', '/draco/');
useGLTF.preload('/models/buildings/traveler-home-interior.glb', '/draco/');
useGLTF.preload('/models/buildings/traveler-home-interactive.glb', '/draco/');

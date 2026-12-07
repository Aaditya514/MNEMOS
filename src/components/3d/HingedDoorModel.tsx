import React, { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  DoorAnimationController,
  isDoorForcedOpen,
} from '../../game/controllers/DoorAnimationController';

interface HingedDoorModelProps {
  doorId: string;
  url: string;
  shouldOpen?: boolean;
}

export const HingedDoorModel: React.FC<HingedDoorModelProps> = ({
  doorId,
  url,
  shouldOpen = false,
}) => {
  const { scene } = useGLTF(url, '/draco/');

  const { doorScene, controller } = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return {
      doorScene: copy,
      controller: new DoorAnimationController(copy),
    };
  }, [scene]);

  useFrame((_, delta) => {
    const open = shouldOpen || isDoorForcedOpen(doorId);
    controller.update(delta, open);
  });

  return <primitive object={doorScene} />;
};

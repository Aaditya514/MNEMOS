import React, { useRef, useEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';

// Hero angle framing the Fjord Longship, Stave Hall, Houses & Aurora Borealis together
const VILLAGE_TARGET = new THREE.Vector3(1, 3.5, -8);
const VILLAGE_POS = new THREE.Vector3(-25, 11.5, 25);

// Bird's-eye overview of the entire Vinland Fjord Village
const SKY_TARGET = new THREE.Vector3(2, 2, -6);
const SKY_POS = new THREE.Vector3(-12, 34, 42);

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const {
    cameraPreset,
    activeCameraTarget,
    isFlyingToTarget,
    stopFlying,
    avatarPosition,
  } = useSpatialStore();

  const targetVec = useRef(new THREE.Vector3());
  const cameraTargetVec = useRef(new THREE.Vector3());

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleUserInteractionStart = () => {
      if (cameraPreset !== 'walk') {
        stopFlying();
      }
    };

    controls.addEventListener('start', handleUserInteractionStart);
    return () => {
      controls.removeEventListener('start', handleUserInteractionStart);
    };
  }, [stopFlying, cameraPreset]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (cameraPreset === 'walk') {
      targetVec.current.set(avatarPosition.x, avatarPosition.y + 1.8, avatarPosition.z);
      cameraTargetVec.current.set(avatarPosition.x, avatarPosition.y + 6.5, avatarPosition.z + 11.5);

      controls.target.lerp(targetVec.current, delta * 5.0);
      if (isFlyingToTarget) {
        camera.position.lerp(cameraTargetVec.current, delta * 3.5);
        if (camera.position.distanceTo(cameraTargetVec.current) < 0.4) {
          stopFlying();
        }
      }
      controls.update();
      return;
    }

    if (isFlyingToTarget) {
      if (cameraPreset === 'focused' && activeCameraTarget) {
        targetVec.current.set(activeCameraTarget.x, activeCameraTarget.y, activeCameraTarget.z);
        cameraTargetVec.current.set(
          activeCameraTarget.x - 4.0,
          activeCameraTarget.y + 2.8,
          activeCameraTarget.z + 7.5
        );
      } else if (cameraPreset === 'sky') {
        targetVec.current.copy(SKY_TARGET);
        cameraTargetVec.current.copy(SKY_POS);
      } else {
        targetVec.current.copy(VILLAGE_TARGET);
        cameraTargetVec.current.copy(VILLAGE_POS);
      }

      controls.target.lerp(targetVec.current, delta * 4.2);
      camera.position.lerp(cameraTargetVec.current, delta * 3.8);
      controls.update();

      if (camera.position.distanceTo(cameraTargetVec.current) < 0.35) {
        stopFlying();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={3}
      maxDistance={175}
      maxPolarAngle={Math.PI / 2 - 0.03}
    />
  );
};

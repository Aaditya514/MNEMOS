import React, { useRef, useEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';

// Hero isometric angle matching the Vinland Fjord Village concept artwork
const VILLAGE_TARGET = new THREE.Vector3(2, 4.5, -6);
const VILLAGE_POS = new THREE.Vector3(-24, 19, 28);

// Elevated overview of the Sky Lanterns & Aurora
const SKY_TARGET = new THREE.Vector3(2, 18, -8);
const SKY_POS = new THREE.Vector3(-8, 36, 48);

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

    // 1. Third-person Walk Mode: smoothly follow the WASD traveler avatar
    if (cameraPreset === 'walk') {
      targetVec.current.set(avatarPosition.x, avatarPosition.y + 1.8, avatarPosition.z);
      cameraTargetVec.current.set(avatarPosition.x, avatarPosition.y + 7.5, avatarPosition.z + 12.5);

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

    // 2. Automated Preset / Fly-To Transitions (releases upon arrival or mouse interaction)
    if (isFlyingToTarget) {
      if (cameraPreset === 'focused' && activeCameraTarget) {
        targetVec.current.set(activeCameraTarget.x, activeCameraTarget.y, activeCameraTarget.z);
        cameraTargetVec.current.set(
          activeCameraTarget.x - 4.0,
          activeCameraTarget.y + 3.2,
          activeCameraTarget.z + 12.0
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
      maxDistance={190}
      maxPolarAngle={Math.PI / 2 - 0.03} // Prevents clipping underground/underwater
    />
  );
};

import React, { useRef, useEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { activeCameraTarget, isFlyingToTarget, stopFlying } = useSpatialStore();

  const targetVec = useRef(new THREE.Vector3(0, 18, 0));
  const cameraTargetVec = useRef(new THREE.Vector3(0, 24, 50));

  // If user touches/scrolls/drags controls, immediately release any automated flight
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleUserInteractionStart = () => {
      stopFlying();
    };

    controls.addEventListener('start', handleUserInteractionStart);
    return () => {
      controls.removeEventListener('start', handleUserInteractionStart);
    };
  }, [stopFlying]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Automated fly-to interpolation ONLY runs while isFlyingToTarget is active
    if (isFlyingToTarget && activeCameraTarget) {
      targetVec.current.set(activeCameraTarget.x, activeCameraTarget.y, activeCameraTarget.z);
      cameraTargetVec.current.set(
        activeCameraTarget.x,
        activeCameraTarget.y + 3.5,
        activeCameraTarget.z + 13.0
      );

      // Smoothly glide controls target and camera position
      controls.target.lerp(targetVec.current, delta * 4.0);
      state.camera.position.lerp(cameraTargetVec.current, delta * 3.5);
      controls.update();

      // Once arrived close to destination, release flight so user can freely zoom/pan
      const dist = state.camera.position.distanceTo(cameraTargetVec.current);
      if (dist < 0.25) {
        stopFlying();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={2}
      maxDistance={250}
      maxPolarAngle={Math.PI / 2 + 0.15}
    />
  );
};

import React, { useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { activeCameraTarget } = useSpatialStore();

  const targetVec = useRef(new THREE.Vector3(0, 18, 0));
  const cameraTargetVec = useRef(new THREE.Vector3(0, 24, 50));

  useFrame((state, delta) => {
    if (!controlsRef.current) return;

    // Smoothly interpolate the orbit target towards active selected node
    if (activeCameraTarget) {
      targetVec.current.set(activeCameraTarget.x, activeCameraTarget.y, activeCameraTarget.z);
      
      // Calculate ideal viewing position offset
      cameraTargetVec.current.set(
        activeCameraTarget.x,
        activeCameraTarget.y + 4.0,
        activeCameraTarget.z + 14.0
      );

      // Lerp controls target
      controlsRef.current.target.lerp(targetVec.current, delta * 3.5);

      // Lerp camera position smoothly
      state.camera.position.lerp(cameraTargetVec.current, delta * 2.5);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={3}
      maxDistance={140}
      maxPolarAngle={Math.PI / 2 + 0.15}
    />
  );
};

import React, { useRef, useEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';

const STUDIO_TARGET = new THREE.Vector3(0, 2.2, -2.5);
const STUDIO_POS = new THREE.Vector3(16, 11, 20);

const GALAXY_TARGET = new THREE.Vector3(0, 26, 0);
const GALAXY_POS = new THREE.Vector3(0, 34, 68);

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const { cameraPreset, activeCameraTarget, isFlyingToTarget, stopFlying } = useSpatialStore();

  const keysPressed = useRef<Set<string>>(new Set());
  const targetVec = useRef(new THREE.Vector3());
  const cameraTargetVec = useRef(new THREE.Vector3());
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());

  // Listen for user orbit interaction to release automatic flight immediately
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

  // WASD / Arrow Keys movement listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      keysPressed.current.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // 1. Handle WASD Smooth Spatial Movement
    const keys = keysPressed.current;
    const moveSpeed = 24 * delta;
    let moved = false;

    if (keys.has('w') || keys.has('arrowup')) {
      camera.getWorldDirection(forwardVec.current);
      forwardVec.current.y = 0;
      forwardVec.current.normalize();
      camera.position.addScaledVector(forwardVec.current, moveSpeed);
      controls.target.addScaledVector(forwardVec.current, moveSpeed);
      moved = true;
    }
    if (keys.has('s') || keys.has('arrowdown')) {
      camera.getWorldDirection(forwardVec.current);
      forwardVec.current.y = 0;
      forwardVec.current.normalize();
      camera.position.addScaledVector(forwardVec.current, -moveSpeed);
      controls.target.addScaledVector(forwardVec.current, -moveSpeed);
      moved = true;
    }
    if (keys.has('a') || keys.has('arrowleft')) {
      camera.getWorldDirection(forwardVec.current);
      rightVec.current.crossVectors(forwardVec.current, camera.up).normalize();
      camera.position.addScaledVector(rightVec.current, -moveSpeed);
      controls.target.addScaledVector(rightVec.current, -moveSpeed);
      moved = true;
    }
    if (keys.has('d') || keys.has('arrowright')) {
      camera.getWorldDirection(forwardVec.current);
      rightVec.current.crossVectors(forwardVec.current, camera.up).normalize();
      camera.position.addScaledVector(rightVec.current, moveSpeed);
      controls.target.addScaledVector(rightVec.current, moveSpeed);
      moved = true;
    }

    if (moved) {
      stopFlying();
      controls.update();
      return;
    }

    // 2. Automated Preset / Fly-To Transitions (releases upon arrival)
    if (isFlyingToTarget) {
      if (cameraPreset === 'focused' && activeCameraTarget) {
        targetVec.current.set(activeCameraTarget.x, activeCameraTarget.y, activeCameraTarget.z);
        cameraTargetVec.current.set(
          activeCameraTarget.x,
          activeCameraTarget.y + 3.2,
          activeCameraTarget.z + 12.5
        );
      } else if (cameraPreset === 'studio') {
        targetVec.current.copy(STUDIO_TARGET);
        cameraTargetVec.current.copy(STUDIO_POS);
      } else {
        targetVec.current.copy(GALAXY_TARGET);
        cameraTargetVec.current.copy(GALAXY_POS);
      }

      controls.target.lerp(targetVec.current, delta * 4.2);
      camera.position.lerp(cameraTargetVec.current, delta * 3.8);
      controls.update();

      if (camera.position.distanceTo(cameraTargetVec.current) < 0.3) {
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
      maxDistance={260}
      maxPolarAngle={Math.PI / 2 + 0.15}
    />
  );
};

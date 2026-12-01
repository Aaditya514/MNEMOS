import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';
import { detectEnteredZone, resolveVillageCollision } from '../../engine/coordinates';

/**
 * Stylized Norse Traveler Avatar with solid building wall collision & doorway detection
 */
export const WalkableAvatar: React.FC = () => {
  const avatarGroupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const cloakRef = useRef<THREE.Mesh>(null);

  const keysPressed = useRef<Set<string>>(new Set());
  const posRef = useRef(new THREE.Vector3(1.5, 0, 6.5));
  const yawRef = useRef(Math.PI);
  const lastZoneRef = useRef<string | null>(null);

  const { setAvatarTransform, isCaptureModalOpen, isBlueprintOpen, timeOfDay } = useSpatialStore();
  const isMorning = timeOfDay === 'morning';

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

  useFrame((state, delta) => {
    if (!avatarGroupRef.current) return;
    if (isCaptureModalOpen || isBlueprintOpen) return;

    const keys = keysPressed.current;
    let moveX = 0;
    let moveZ = 0;

    if (keys.has('w') || keys.has('arrowup')) moveZ -= 1;
    if (keys.has('s') || keys.has('arrowdown')) moveZ += 1;
    if (keys.has('a') || keys.has('arrowleft')) moveX -= 1;
    if (keys.has('d') || keys.has('arrowright')) moveX += 1;

    const isMoving = moveX !== 0 || moveZ !== 0;

    if (isMoving) {
      const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
      const nx = moveX / len;
      const nz = moveZ / len;
      const walkSpeed = 8.5 * delta;

      // Resolve collisions against every house wall so the avatar never clips through!
      const resolved = resolveVillageCollision(
        posRef.current.x + nx * walkSpeed,
        posRef.current.z + nz * walkSpeed
      );
      posRef.current.set(resolved.x, 0, resolved.z);

      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - yawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yawRef.current += diff * Math.min(1, delta * 10);

      const walkCycle = state.clock.elapsedTime * 11;
      if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(walkCycle) * 0.55;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(walkCycle) * 0.55;
      if (cloakRef.current) cloakRef.current.rotation.x = 0.08 + Math.abs(Math.sin(walkCycle)) * 0.08;
      avatarGroupRef.current.position.y = Math.abs(Math.sin(walkCycle)) * 0.1;

      const enteredZone = detectEnteredZone(resolved.x, resolved.z);
      lastZoneRef.current = enteredZone;
      setAvatarTransform(
        { x: resolved.x, y: 0, z: resolved.z },
        yawRef.current,
        true,
        enteredZone
      );
    } else {
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, delta * 8);
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, delta * 8);
      }
      avatarGroupRef.current.position.y = THREE.MathUtils.lerp(avatarGroupRef.current.position.y, 0, delta * 8);
    }

    avatarGroupRef.current.position.x = posRef.current.x;
    avatarGroupRef.current.position.z = posRef.current.z;
    avatarGroupRef.current.rotation.y = yawRef.current;
  });

  return (
    <group ref={avatarGroupRef} position={[1.5, 0, 6.5]}>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.14, 0.38, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.45, 6, 10]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh ref={rightLegRef} position={[0.14, 0.38, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.45, 6, 10]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Nordic Cloak & Tunic */}
      <mesh ref={cloakRef} position={[0, 1.05, 0]} castShadow>
        <coneGeometry args={[0.38, 1.15, 10]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.8} />
      </mesh>
      {/* Fur Shoulder Mantle */}
      <mesh position={[0, 1.48, 0]} castShadow>
        <torusGeometry args={[0.25, 0.11, 8, 16]} />
        <meshStandardMaterial color="#78716c" roughness={0.95} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.82, 0]} castShadow>
        <sphereGeometry args={[0.24, 18, 18]} />
        <meshStandardMaterial color="#fcd5b5" />
      </mesh>
      {/* Hair / Hood */}
      <mesh position={[0, 1.88, -0.03]}>
        <sphereGeometry args={[0.26, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>

      {/* Held Traveler's Warm Lantern (Bright at Night, Dimmed in Morning) */}
      <mesh position={[0.38, 1.12, 0.28]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#f59e0b"
          emissiveIntensity={isMorning ? 0.35 : 2.0}
        />
      </mesh>
      {!isMorning && (
        <pointLight position={[0.38, 1.25, 0.32]} color="#fbbf24" intensity={1.8} distance={7} />
      )}
    </group>
  );
};

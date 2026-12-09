import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { GlbModel } from './GlbModel';
import { HingedDoorModel } from './HingedDoorModel';
import { TRAVELER_HOME_INTERACTABLES } from '../../game/controllers/InteractiveObjectManager';
import { livePlayerState } from '../../game/state/LivePlayerState';
import { TRAVELER_HOME_FLOOR_Y } from '../../game/controllers/PlayerCollisionManager';

/**
 * Playable 3D Interior for Traveler's Home rendered when isIndoor === true.
 * Uses traveler-home-interior.glb, traveler-home-interactive.glb, animated return door,
 * fireplace hearth lighting, chandelier illumination, and proximity highlights.
 */
export const TravelerHomeInterior: React.FC = () => {
  const { scene: interactiveRaw } = useGLTF(
    '/models/buildings/traveler-home-interactive.glb',
    '/draco/'
  );

  const fireLightRef = useRef<THREE.PointLight>(null);
  const candleLightRef = useRef<THREE.PointLight>(null);
  const nearDoorRef = useRef(false);

  const { interactiveScene, chestLid } = useMemo(() => {
    const copy = interactiveRaw.clone(true);
    let lid: THREE.Object3D | null = null;
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
      if (child.name === 'TH_Chest_Lid_Pivot') {
        lid = child;
      }
    });
    return { interactiveScene: copy, chestLid: lid as THREE.Object3D | null };
  }, [interactiveRaw]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (fireLightRef.current) {
      fireLightRef.current.intensity = 4.2 + Math.sin(t * 9.0) * 0.65 + Math.cos(t * 14.0) * 0.35;
    }
    if (candleLightRef.current) {
      candleLightRef.current.intensity = 1.6 + Math.sin(t * 12.0) * 0.2;
    }

    const px = livePlayerState.position.x;
    const pz = livePlayerState.position.z;
    nearDoorRef.current = Math.hypot(px - 0, pz - 3.1) <= 1.55;

    // Smoothly swing Storage Chest lid slightly ajar when player approaches
    if (chestLid) {
      const nearChest = Math.hypot(px - -1.95, pz - -0.1) <= 1.55;
      const targetRot = nearChest ? -0.95 : 0;
      chestLid.rotation.x = THREE.MathUtils.lerp(
        chestLid.rotation.x,
        targetRot,
        Math.min(1, delta * 6.5)
      );
    }
  });

  return (
    <group>
      <color attach="background" args={['#14100d']} />
      <fog attach="fog" args={['#1a1410', 8, 22]} />

      {/* Warm Nordic Interior Lighting */}
      <ambientLight intensity={0.62} color="#ffd8b0" />
      <pointLight
        position={[0, 2.95, 0]}
        color="#ffcf8b"
        intensity={4.4}
        distance={14}
        castShadow
      />
      <pointLight
        ref={fireLightRef}
        position={[0, 1.0, -2.7]}
        color="#ff8c38"
        intensity={4.2}
        distance={12}
      />
      <pointLight
        ref={candleLightRef}
        position={[2.35, 1.55, -0.4]}
        color="#fde68a"
        intensity={1.6}
        distance={6}
      />

      {/* Cabin Shell, Floor, Hearth & Props */}
      <GlbModel url="/models/buildings/traveler-home-interior.glb" />
      <primitive object={interactiveScene} />

      {/* Animated Hinged Exit Door */}
      <HingedDoorModel
        doorId="stave-interior"
        url="/models/buildings/traveler-home-door.glb"
      />

      {/* Subtle Interactive Floor Markers */}
      {TRAVELER_HOME_INTERACTABLES.map((item) => (
        <mesh
          key={item.id}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[item.x, TRAVELER_HOME_FLOOR_Y + 0.02, item.z]}
        >
          <ringGeometry args={[0.38, 0.48, 20]} />
          <meshBasicMaterial
            color={item.id === 'exit-door' ? '#38bdf8' : '#fbbf24'}
            transparent
            opacity={0.35}
          />
        </mesh>
      ))}
    </group>
  );
};

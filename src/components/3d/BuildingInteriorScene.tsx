import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { GlbModel } from './GlbModel';
import { HingedDoorModel } from './HingedDoorModel';
import {
  EnterableBuildingId,
  INTERIORS_REGISTRY,
} from '../../game/data/interiorsRegistry';
import { livePlayerState } from '../../game/state/LivePlayerState';

interface BuildingInteriorSceneProps {
  interiorId: EnterableBuildingId;
}

/**
 * Reusable 3D interior renderer for all 5 buildings (Traveler's Home, Blacksmith's Forge,
 * Mead Longhouse, Runestone Sanctuary, and Elder's Library).
 */
export const BuildingInteriorScene: React.FC<BuildingInteriorSceneProps> = ({
  interiorId,
}) => {
  const spec = INTERIORS_REGISTRY[interiorId];
  const { scene: interactiveRaw } = useGLTF(spec.interactiveUrl, '/draco/');

  const flickerRefs = useRef<Array<THREE.PointLight | null>>([]);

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
    spec.lights.forEach((light, idx) => {
      const ref = flickerRefs.current[idx];
      if (ref && light.flicker) {
        ref.intensity =
          light.intensity +
          Math.sin(t * 9.0 + idx * 1.7) * (light.intensity * 0.14) +
          Math.cos(t * 14.0 + idx) * (light.intensity * 0.08);
      }
    });

    if (chestLid) {
      const nearChest =
        Math.hypot(livePlayerState.position.x - -1.95, livePlayerState.position.z - -0.1) <= 1.55;
      chestLid.rotation.x = THREE.MathUtils.lerp(
        chestLid.rotation.x,
        nearChest ? -0.95 : 0,
        Math.min(1, delta * 6.5)
      );
    }
  });

  return (
    <group>
      <color attach="background" args={[spec.bgColor]} />
      <fog attach="fog" args={[spec.bgColor, 10, 28]} />

      <ambientLight intensity={spec.ambientIntensity} color={spec.ambientColor} />

      {spec.lights.map((light, idx) => (
        <pointLight
          key={`${interiorId}-light-${idx}`}
          ref={(el) => {
            flickerRefs.current[idx] = el;
          }}
          position={light.position}
          color={light.color}
          intensity={light.intensity}
          distance={light.distance}
          castShadow={idx === 0}
        />
      ))}

      <GlbModel url={spec.interiorUrl} />
      <primitive object={interactiveScene} />

      <HingedDoorModel
        doorId={`${interiorId}-interior`}
        url={spec.doorUrl}
      />

      {spec.interactables.map((item) => (
        <mesh
          key={`${interiorId}-${item.id}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[item.x, spec.floorY + 0.025, item.z]}
        >
          <ringGeometry args={[0.38, 0.48, 20]} />
          <meshBasicMaterial
            color={item.action === 'exit' ? '#38bdf8' : '#fbbf24'}
            transparent
            opacity={0.38}
          />
        </mesh>
      ))}
    </group>
  );
};

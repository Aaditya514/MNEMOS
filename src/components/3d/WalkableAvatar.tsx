import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';
import { PlayerCollisionManager } from '../../game/controllers/PlayerCollisionManager';
import { PlayerController } from '../../game/controllers/PlayerController';
import { CharacterAnimationController } from '../../game/controllers/CharacterAnimationController';
import { PlayerModel } from '../../game/controllers/PlayerModel';
import { liveBoatState, livePlayerState } from '../../game/state/LivePlayerState';
import { sceneTransitionManager } from '../../game/controllers/SceneTransitionManager';
import {
  findSafeDisembarkSpot,
  stepBoatMovement,
} from '../../game/controllers/BoatController';

const TRAVELER_MODEL_URL = '/models/nordic-traveler.glb';

/**
 * Hooded Nordic Traveler character powered by modular PlayerModel, PlayerController,
 * CharacterAnimationController, and PlayerCollisionManager.
 */
export const WalkableAvatar: React.FC = () => {
  const avatarGroupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(TRAVELER_MODEL_URL, '/draco/');

  const playerModel = useMemo(() => new PlayerModel(scene), [scene]);
  const collisionManager = useMemo(() => new PlayerCollisionManager(), []);
  const playerController = useMemo(
    () => new PlayerController({ x: 0, y: 0, z: 0.5 }, Math.PI),
    []
  );
  const animController = useMemo(
    () => new CharacterAnimationController(playerModel.root, animations),
    [playerModel, animations]
  );

  useEffect(() => {
    return () => {
      animController.dispose();
    };
  }, [animController]);

  const keysPressed = useRef<Set<string>>(new Set());
  const prevStateRef = useRef({
    x: 0,
    y: 0,
    z: 0.5,
    yaw: Math.PI,
    walking: false,
    running: false,
    locomotion: 'idle' as 'idle' | 'walk' | 'run' | 'jump' | 'fall',
    zone: null as string | null,
  });
  const camForwardTmp = useRef(new THREE.Vector3());
  const latchedChordRef = useRef('');
  const latchedBasisYawRef = useRef(0.0);
  const wasOnBoatRef = useRef(false);

  const {
    cameraPreset,
    cameraPerspective,
    isIndoor,
    activeInteriorId,
    isOnBoat,
    nearBoat,
    setNearBoat,
    setAvatarTransform,
    isCaptureModalOpen,
    isBlueprintOpen,
    isDetailDrawerOpen,
    timeOfDay,
  } = useSpatialStore();

  useEffect(() => {
    collisionManager.setInteriorMode(isIndoor, activeInteriorId);
    collisionManager.syncLastSafePosition(playerController.position.x, playerController.position.z);
  }, [collisionManager, isIndoor, activeInteriorId, playerController]);
  const isMorning = timeOfDay === 'morning';
  const isFirstPersonActive =
    cameraPreset === 'walk' && cameraPerspective === 'first_person';

  // Update head/hood culling cleanly whenever perspective switches
  useEffect(() => {
    playerModel.setFirstPersonVisibility(isFirstPersonActive);
  }, [playerModel, isFirstPersonActive]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Shift') {
        keysPressed.current.add('shift');
      } else if (e.code === 'Space') {
        keysPressed.current.add('space');
      } else {
        keysPressed.current.add(e.key.toLowerCase());
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        keysPressed.current.delete('shift');
      } else if (e.code === 'Space') {
        keysPressed.current.delete('space');
      } else {
        keysPressed.current.delete(e.key.toLowerCase());
      }
    };
    const onBlur = () => {
      keysPressed.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useFrame((state, delta) => {
    if (!avatarGroupRef.current) return;

    const teleport = sceneTransitionManager.consumeAvatarTeleport();
    if (teleport) {
      playerController.teleport(teleport.x, teleport.y, teleport.z, teleport.yaw);
      collisionManager.syncLastSafePosition(teleport.x, teleport.z);
      avatarGroupRef.current.position.set(teleport.x, teleport.y, teleport.z);
      avatarGroupRef.current.rotation.y = teleport.yaw;
      latchedChordRef.current = '';
      latchedBasisYawRef.current = teleport.cameraYaw;
    }

    const inputBlocked =
      isCaptureModalOpen ||
      isBlueprintOpen ||
      isDetailDrawerOpen ||
      sceneTransitionManager.isBusy();
    const keys = keysPressed.current;

    const f = keys.has('w') || keys.has('arrowup');
    const b = keys.has('s') || keys.has('arrowdown');
    const l = keys.has('a') || keys.has('arrowleft');
    const r = keys.has('d') || keys.has('arrowright');
    const chord = `${f ? 1 : 0}${b ? 1 : 0}${l ? 1 : 0}${r ? 1 : 0}`;
    const chordChanged = chord !== latchedChordRef.current;

    let cameraYaw = livePlayerState.cameraYaw;
    if (cameraPreset !== 'walk') {
      state.camera.getWorldDirection(camForwardTmp.current);
      cameraYaw = Math.atan2(-camForwardTmp.current.x, -camForwardTmp.current.z);
    } else {
      // Unified across BOTH 3rd-Person and 1st-Person:
      // - Pure forward (W) tracks live cameraYaw so mouse-steering + W goes where you look.
      // - Directional turns (A/D/S) latch initial camera basis while held so smooth camera
      //   yaw synchronization doesn't cause circular feedback spin.
      const isPureForward = f && !b && !l && !r;
      if (isPureForward || livePlayerState.mouseRotatedFlag || chordChanged) {
        latchedBasisYawRef.current = livePlayerState.cameraYaw;
        latchedChordRef.current = chord;
        livePlayerState.mouseRotatedFlag = false;
      }
      if (!isPureForward && chord !== '0000') {
        cameraYaw = latchedBasisYawRef.current;
      }
    }

    if (chordChanged && chord !== '0000' && !(f && !b && !l && !r)) {
      livePlayerState.hasSteerChange = true;
    }

    // Disembark transition: land safely on nearest shore or Fjord Pier
    if (wasOnBoatRef.current && !isOnBoat) {
      wasOnBoatRef.current = false;
      liveBoatState.boarded = false;
      liveBoatState.vx = 0;
      liveBoatState.vz = 0;
      liveBoatState.speed = 0;
      const landing = findSafeDisembarkSpot(liveBoatState.position.x, liveBoatState.position.z);
      playerController.teleport(landing.x, landing.y, landing.z, landing.yaw);
      collisionManager.syncLastSafePosition(landing.x, landing.z);
      avatarGroupRef.current.position.set(landing.x, landing.y, landing.z);
      avatarGroupRef.current.rotation.y = landing.yaw;
      livePlayerState.position.set(landing.x, landing.y, landing.z);
      livePlayerState.yaw = landing.yaw;
      livePlayerState.isMoving = false;
    }

    // Active boat sailing mode: camera-relative WASD steers & propels the longship like walking
    if (isOnBoat && !isIndoor) {
      wasOnBoatRef.current = true;
      liveBoatState.boarded = true;
      if (nearBoat) setNearBoat(false);

      const boatStep = stepBoatMovement(
        {
          x: liveBoatState.position.x,
          z: liveBoatState.position.z,
          yaw: liveBoatState.yaw,
          vx: liveBoatState.vx,
          vz: liveBoatState.vz,
          speed: liveBoatState.speed,
        },
        inputBlocked
          ? { forward: false, backward: false, left: false, right: false, boost: false }
          : { forward: f, backward: b, left: l, right: r, boost: keys.has('shift') },
        cameraYaw,
        delta
      );

      const waveY = -1.65 + Math.sin(state.clock.elapsedTime * 1.6) * 0.06;
      liveBoatState.position.set(boatStep.x, waveY, boatStep.z);
      liveBoatState.yaw = boatStep.yaw;
      liveBoatState.vx = boatStep.vx;
      liveBoatState.vz = boatStep.vz;
      liveBoatState.speed = boatStep.speed;

      const riderY = waveY + 0.28;
      const riderX = boatStep.x + Math.sin(boatStep.yaw) * -1.85;
      const riderZ = boatStep.z + Math.cos(boatStep.yaw) * -1.85;
      playerController.teleport(riderX, riderY, riderZ, boatStep.yaw);
      avatarGroupRef.current.position.set(riderX, riderY, riderZ);
      avatarGroupRef.current.rotation.y = boatStep.yaw;

      livePlayerState.position.set(riderX, riderY, riderZ);
      livePlayerState.yaw = boatStep.yaw;
      livePlayerState.isMoving = Math.abs(boatStep.speed) > 0.25;

      playerModel.setFirstPersonVisibility(
        isFirstPersonActive || (cameraPreset === 'walk' && livePlayerState.cameraCloseHide)
      );
      animController.update(delta, 'idle', 0);

      const prev = prevStateRef.current;
      if (
        prev.zone !== null ||
        Math.abs(boatStep.x - prev.x) > 0.01 ||
        Math.abs(boatStep.z - prev.z) > 0.01 ||
        Math.abs(boatStep.yaw - prev.yaw) > 0.01
      ) {
        prev.x = boatStep.x;
        prev.y = riderY;
        prev.z = boatStep.z;
        prev.yaw = boatStep.yaw;
        prev.walking = false;
        prev.running = false;
        prev.locomotion = 'idle';
        prev.zone = null;
        setAvatarTransform(
          { x: boatStep.x, y: riderY, z: boatStep.z },
          boatStep.yaw,
          false,
          null,
          false,
          'idle'
        );
      }
      return;
    }

    const step = playerController.update(
      inputBlocked
        ? {
            forward: false,
            backward: false,
            left: false,
            right: false,
            run: false,
            jump: false,
          }
        : {
            forward: f,
            backward: b,
            left: l,
            right: r,
            run: keys.has('shift'),
            jump: keys.has('space'),
          },
      cameraYaw,
      delta,
      collisionManager,
      cameraPreset === 'walk' ? cameraPerspective : 'third_person'
    );

    avatarGroupRef.current.position.copy(step.position);
    avatarGroupRef.current.rotation.y = step.yaw;

    // Publish synchronous live transform for 0-frame-lag behind-player camera following
    livePlayerState.position.copy(step.position);
    livePlayerState.yaw = step.yaw;
    livePlayerState.isMoving = !inputBlocked && (f || b || l || r);

    // Defer unhiding during 1st -> 3rd transition until camera pulls past body radius
    playerModel.setFirstPersonVisibility(
      isFirstPersonActive || (cameraPreset === 'walk' && livePlayerState.cameraCloseHide)
    );

    animController.update(delta, step.locomotion, step.horizontalSpeed);

    const isNearBoatNow =
      !isIndoor &&
      Math.hypot(
        step.position.x - liveBoatState.position.x,
        step.position.z - liveBoatState.position.z
      ) <= 8.0;
    if (isNearBoatNow !== nearBoat) {
      setNearBoat(isNearBoatNow);
    }

    const prev = prevStateRef.current;
    const moved =
      Math.abs(step.position.x - prev.x) > 0.004 ||
      Math.abs(step.position.y - prev.y) > 0.004 ||
      Math.abs(step.position.z - prev.z) > 0.004 ||
      Math.abs(step.yaw - prev.yaw) > 0.008;

    if (
      moved ||
      step.isMoving !== prev.walking ||
      step.isRunning !== prev.running ||
      step.locomotion !== prev.locomotion ||
      step.enteredZone !== prev.zone
    ) {
      prev.x = step.position.x;
      prev.y = step.position.y;
      prev.z = step.position.z;
      prev.yaw = step.yaw;
      prev.walking = step.isMoving;
      prev.running = step.isRunning;
      prev.locomotion = step.locomotion;
      prev.zone = step.enteredZone;

      setAvatarTransform(
        { x: step.position.x, y: step.position.y, z: step.position.z },
        step.yaw,
        step.isMoving,
        step.enteredZone,
        step.isRunning,
        step.locomotion
      );
    }
  });

  return (
    <group ref={avatarGroupRef} position={[0, 0, 0.5]} rotation={[0, Math.PI, 0]}>
      <primitive object={playerModel.root} />

      {/* Traveler's Warm Lantern Glow (hidden mesh sphere in 1st-person while preserving light illumination) */}
      {!isFirstPersonActive && (
        <mesh position={[0.31, 0.94, 0.14]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#f59e0b"
            emissiveIntensity={isMorning ? 0.35 : 2.1}
          />
        </mesh>
      )}
      {!isMorning && (
        <pointLight position={[0.32, 1.12, 0.22]} color="#fbbf24" intensity={2.0} distance={7.5} />
      )}
    </group>
  );
};

useGLTF.preload(TRAVELER_MODEL_URL, '/draco/');

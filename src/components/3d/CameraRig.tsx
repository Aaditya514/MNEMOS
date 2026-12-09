import React, { useEffect, useMemo, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSpatialStore } from '../../store/useSpatialStore';
import { CameraModeManager } from '../../game/controllers/CameraModeManager';
import { PlayerCollisionManager } from '../../game/controllers/PlayerCollisionManager';
import { livePlayerState } from '../../game/state/LivePlayerState';
import { sceneTransitionManager } from '../../game/controllers/SceneTransitionManager';
import { sampleWorldHeight } from '../../engine/worldTerrainSampler';

// Hero angle framing the spacious Fjord Village Square, Longhouse, Home, Forge & Harbor
const VILLAGE_TARGET = new THREE.Vector3(0, 3.0, -10);
const VILLAGE_POS = new THREE.Vector3(-24, 16.5, 24);

// Bird's-eye overview high above the entire spacious Vinland Fjord Village
const SKY_TARGET = new THREE.Vector3(0, 2.0, -10);
const SKY_POS = new THREE.Vector3(-8, 46, 44);

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, gl } = useThree();
  const {
    cameraPreset,
    cameraPerspective,
    activeCameraTarget,
    isFlyingToTarget,
    stopFlying,
    isIndoor,
    activeInteriorId,
    isCaptureModalOpen,
    isBlueprintOpen,
    isDetailDrawerOpen,
    setPointerLocked,
  } = useSpatialStore();

  const cameraModeManager = useMemo(() => new CameraModeManager('third_person', 0.0), []);
  const collisionManager = useMemo(() => new PlayerCollisionManager(), []);
  const isDraggingRef = useRef(false);

  const targetVec = useRef(new THREE.Vector3());
  const cameraTargetVec = useRef(new THREE.Vector3());

  // Switch perspectives smoothly while preserving viewing direction, position, and player heading
  useEffect(() => {
    cameraModeManager.setMode(cameraPerspective);
    livePlayerState.cameraYaw = cameraModeManager.yaw;
    livePlayerState.cameraPitch = cameraModeManager.pitch;
  }, [cameraModeManager, cameraPerspective]);

  // Dual-perspective mouse look (Pointer Lock on click + drag fallback + wheel zoom + Esc release)
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === dom;
      setPointerLocked(locked);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (cameraPreset !== 'walk') return;
      if (isCaptureModalOpen || isBlueprintOpen || isDetailDrawerOpen) return;

      if (e.button === 0 || e.button === 2) {
        isDraggingRef.current = true;
      }

      if (
        e.button === 0 &&
        document.pointerLockElement !== dom &&
        typeof dom.requestPointerLock === 'function'
      ) {
        try {
          const maybePromise = dom.requestPointerLock() as unknown as Promise<void> | undefined;
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => {});
          }
        } catch {
          // Drag rotation remains active even if Pointer Lock is unavailable
        }
      }
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (cameraPreset !== 'walk') return;
      if (isCaptureModalOpen || isBlueprintOpen || isDetailDrawerOpen) return;

      if (document.pointerLockElement === dom || isDraggingRef.current) {
        cameraModeManager.rotateByMouseDelta(e.movementX, e.movementY);
        livePlayerState.cameraYaw = cameraModeManager.yaw;
        livePlayerState.cameraPitch = cameraModeManager.pitch;
        livePlayerState.mouseRotatedFlag = true;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (cameraPreset !== 'walk') return;
      if (isCaptureModalOpen || isBlueprintOpen || isDetailDrawerOpen) return;
      cameraModeManager.zoomByWheel(e.deltaY);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      }
    };

    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('wheel', onWheel, { passive: true });
    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('wheel', onWheel);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('keydown', onKeyDown);
      if (document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      }
    };
  }, [
    gl.domElement,
    cameraPreset,
    isCaptureModalOpen,
    isBlueprintOpen,
    isDetailDrawerOpen,
    cameraModeManager,
    setPointerLocked,
  ]);

  useEffect(() => {
    if (
      (cameraPreset !== 'walk' || isCaptureModalOpen || isBlueprintOpen || isDetailDrawerOpen) &&
      document.pointerLockElement === gl.domElement
    ) {
      document.exitPointerLock?.();
    }
  }, [cameraPreset, isCaptureModalOpen, isBlueprintOpen, isDetailDrawerOpen, gl.domElement]);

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
    collisionManager.setInteriorMode(isIndoor, activeInteriorId);

    const camTeleport = sceneTransitionManager.consumeCameraTeleport();
    if (camTeleport) {
      cameraModeManager.snapOrientation(camTeleport.cameraYaw, camTeleport.cameraPitch);
    }

    if (cameraPreset === 'walk') {
      cameraModeManager.notifyPlayerMovement(
        livePlayerState.isMoving,
        livePlayerState.hasSteerChange
      );
      livePlayerState.hasSteerChange = false;
      cameraModeManager.update(
        camera,
        livePlayerState.position,
        delta,
        collisionManager,
        isIndoor,
        livePlayerState.yaw
      );
      livePlayerState.cameraYaw = cameraModeManager.yaw;
      livePlayerState.cameraPitch = cameraModeManager.pitch;
      livePlayerState.cameraCloseHide = cameraModeManager.shouldHideCharacterMesh(
        livePlayerState.position
      );
      return;
    }
    livePlayerState.cameraCloseHide = false;

    const controls = controlsRef.current;
    if (!controls) return;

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

    // Never allow OrbitControls (Sky / Village / Focused) to clip behind terrain ridges or below the world mesh
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -38, 38);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -34, 18);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 1.5, 8.0);

    const groundAtCam = sampleWorldHeight(camera.position.x, camera.position.z);
    const ridgeSafetyY = camera.position.z < -36 ? 20.0 : 5.0;
    const minCamY = Math.max(ridgeSafetyY, groundAtCam + 4.0);
    if (camera.position.y < minCamY) {
      camera.position.y = minCamY;
      controls.update();
    }
  });

  const isSkyMode = cameraPreset === 'sky';

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={cameraPreset !== 'walk'}
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      minDistance={isSkyMode ? 22 : 8}
      maxDistance={isSkyMode ? 76 : 58}
      minAzimuthAngle={-Math.PI * 0.52}
      maxAzimuthAngle={Math.PI * 0.52}
      minPolarAngle={0.2}
      maxPolarAngle={isSkyMode ? Math.PI * 0.34 : Math.PI * 0.41}
    />
  );
};

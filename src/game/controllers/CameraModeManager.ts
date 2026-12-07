import * as THREE from 'three';
import { CameraPerspective } from '../../types';
import { ThirdPersonCameraController } from './ThirdPersonCameraController';
import { FirstPersonCameraController } from './FirstPersonCameraController';
import { PlayerCollisionManager } from './PlayerCollisionManager';

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Coordinates dual Third-Person and First-Person cameras:
 * - Synchronizes horizontal camera yaw smoothly with player directional travel heading
 *   in BOTH third-person (4.2/s) and first-person (5.5/s), preserving camera pitch.
 * - Respects deliberate mouse look while stopped (cooldown prevents fighting user input)
 *   and allows immediate directional steering when WASD input begins.
 * - Switching perspectives (V) preserves world position, player heading, and camera view.
 */
export class CameraModeManager {
  public yaw: number;
  public pitch: number;
  public mode: CameraPerspective;

  public readonly thirdPerson: ThirdPersonCameraController;
  public readonly firstPerson: FirstPersonCameraController;

  private readonly rotateSensitivity: number;
  private readonly thirdPersonFollowRate = 4.2;
  private readonly firstPersonFollowRate = 5.5;
  private readonly blendedPos = new THREE.Vector3();
  private readonly blendedLook = new THREE.Vector3();
  private transitionAlpha = 1.0;
  private initialized = false;

  private manualOrbitCooldown = 0;
  private pendingHeadingAlign = false;

  constructor(
    initialMode: CameraPerspective = 'third_person',
    initialYaw: number = 0.0,
    rotateSensitivity: number = 0.0025
  ) {
    this.mode = initialMode;
    this.yaw = normalizeAngle(initialYaw);
    this.pitch = 0.24;
    this.rotateSensitivity = rotateSensitivity;
    this.thirdPerson = new ThirdPersonCameraController(this.yaw);
    this.firstPerson = new FirstPersonCameraController();
  }

  public shouldHideCharacterMesh(targetPos: { x: number; y: number; z: number }): boolean {
    if (this.mode === 'first_person') return true;
    const pivot = new THREE.Vector3(targetPos.x, targetPos.y + 1.48, targetPos.z);
    return this.blendedPos.distanceTo(pivot) < 1.15;
  }

  /**
   * Switches between First-Person and Third-Person cleanly while preserving
   * camera viewing direction (yaw & pitch), player position, and player heading.
   */
  public setMode(nextMode: CameraPerspective): void {
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    this.transitionAlpha = 0.0;
    this.pendingHeadingAlign = false;

    if (nextMode === 'third_person') {
      this.pitch = THREE.MathUtils.clamp(
        this.pitch,
        this.thirdPerson.minPitch,
        this.thirdPerson.maxPitch
      );
    } else {
      this.pitch = this.firstPerson.clampPitch(this.pitch);
    }
  }

  public rotateByMouseDelta(deltaX: number, deltaY: number): void {
    this.yaw = normalizeAngle(this.yaw - deltaX * this.rotateSensitivity);
    this.manualOrbitCooldown = 1.8;
    this.pendingHeadingAlign = false;

    const minP =
      this.mode === 'first_person'
        ? this.firstPerson.minPitch
        : this.thirdPerson.minPitch;
    const maxP =
      this.mode === 'first_person'
        ? this.firstPerson.maxPitch
        : this.thirdPerson.maxPitch;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + deltaY * this.rotateSensitivity,
      minP,
      maxP
    );
  }

  /**
   * Notifies the camera of player movement/steering state.
   * Starting or changing a directional travel chord cancels idle mouse-look cooldown
   * so directional A/D/S steering immediately aligns the camera smoothly behind travel.
   */
  public notifyPlayerMovement(isMoving: boolean, steerChanged: boolean = false): void {
    if (steerChanged && isMoving) {
      this.manualOrbitCooldown = 0;
      this.pendingHeadingAlign = true;
    }
  }

  public zoomByWheel(deltaY: number): void {
    if (this.mode === 'third_person') {
      this.thirdPerson.zoomByWheel(deltaY);
    }
  }

  public update(
    camera: THREE.Camera,
    targetPos: { x: number; y: number; z: number },
    delta: number,
    collisionManager: PlayerCollisionManager,
    isIndoor: boolean = false,
    characterYaw?: number
  ): void {
    const dt = Math.min(Math.max(delta, 0.0001), 0.05);

    if (this.manualOrbitCooldown > 0) {
      this.manualOrbitCooldown = Math.max(0, this.manualOrbitCooldown - dt);
    }

    // Smoothly synchronize camera yaw with player's travel heading in BOTH modes
    // while preserving vertical camera pitch and respecting active mouse-look cooldown.
    if (
      this.pendingHeadingAlign &&
      this.manualOrbitCooldown <= 0 &&
      characterYaw !== undefined
    ) {
      const targetCamYaw = normalizeAngle(characterYaw + Math.PI);
      const diff = normalizeAngle(targetCamYaw - this.yaw);
      const rate =
        this.mode === 'first_person'
          ? this.firstPersonFollowRate
          : this.thirdPersonFollowRate;

      if (Math.abs(diff) < 0.012) {
        this.yaw = targetCamYaw;
        this.pendingHeadingAlign = false;
      } else {
        this.yaw = normalizeAngle(this.yaw + diff * (1 - Math.exp(-rate * dt)));
      }
    }

    this.thirdPerson.yaw = this.yaw;
    this.thirdPerson.pitch = this.pitch;

    let desiredPos: THREE.Vector3;
    let desiredLook: THREE.Vector3;
    let desiredFov: number;

    if (this.mode === 'first_person') {
      const fp = this.firstPerson.computePose(
        targetPos,
        this.yaw,
        this.pitch,
        collisionManager
      );
      desiredPos = fp.position;
      desiredLook = fp.lookAt;
      desiredFov = this.firstPerson.fov;
    } else {
      const tp = this.thirdPerson.computePose(
        targetPos,
        dt,
        collisionManager,
        isIndoor
      );
      desiredPos = tp.position;
      desiredLook = tp.lookAt;
      desiredFov = 54;
    }

    if (!this.initialized) {
      this.blendedPos.copy(desiredPos);
      this.blendedLook.copy(desiredLook);
      this.initialized = true;
    } else if (this.transitionAlpha < 1.0) {
      this.transitionAlpha = Math.min(1.0, this.transitionAlpha + dt * 5.0);
      const smooth = 1 - Math.exp(-16 * dt);
      this.blendedPos.lerp(desiredPos, smooth);
      this.blendedLook.lerp(desiredLook, smooth);
    } else {
      this.blendedPos.copy(desiredPos);
      this.blendedLook.copy(desiredLook);
    }

    camera.position.copy(this.blendedPos);
    camera.lookAt(this.blendedLook);

    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const pCam = camera as THREE.PerspectiveCamera;
      if (Math.abs(pCam.fov - desiredFov) > 0.05) {
        pCam.fov = THREE.MathUtils.lerp(pCam.fov, desiredFov, 1 - Math.exp(-10 * dt));
        pCam.updateProjectionMatrix();
      }
    }
  }

  public snapOrientation(yaw: number, pitch: number): void {
    this.yaw = normalizeAngle(yaw);
    this.pitch =
      this.mode === 'first_person'
        ? this.firstPerson.clampPitch(pitch)
        : THREE.MathUtils.clamp(pitch, this.thirdPerson.minPitch, this.thirdPerson.maxPitch);
    this.thirdPerson.yaw = this.yaw;
    this.thirdPerson.pitch = this.pitch;
    this.initialized = false;
    this.transitionAlpha = 1.0;
    this.manualOrbitCooldown = 0;
  }
}

import * as THREE from 'three';
import { PlayerCollisionManager } from './PlayerCollisionManager';

export interface FirstPersonCameraConfig {
  eyeHeight?: number;
  forwardOffset?: number;
  fov?: number;
  minPitch?: number;
  maxPitch?: number;
  wallClearance?: number;
}

/**
 * Computes responsive eye-level first-person camera placement, pitch-clamped look target,
 * and wall-clipping prevention inside both open-world outdoors and compact interiors.
 */
export class FirstPersonCameraController {
  public readonly eyeHeight: number;
  public readonly forwardOffset: number;
  public readonly fov: number;
  public readonly minPitch: number;
  public readonly maxPitch: number;
  public readonly wallClearance: number;

  private readonly headPivot = new THREE.Vector3();
  private readonly desiredEyePos = new THREE.Vector3();
  private readonly lookTarget = new THREE.Vector3();

  constructor(config: FirstPersonCameraConfig = {}) {
    this.eyeHeight = config.eyeHeight ?? 1.62;
    this.forwardOffset = config.forwardOffset ?? 0.08;
    this.fov = config.fov ?? 68;
    this.minPitch = config.minPitch ?? -1.25;
    this.maxPitch = config.maxPitch ?? 1.25;
    this.wallClearance = config.wallClearance ?? 0.3;
  }

  public clampPitch(pitch: number): number {
    return THREE.MathUtils.clamp(pitch, this.minPitch, this.maxPitch);
  }

  public computePose(
    targetPos: { x: number; y: number; z: number },
    yaw: number,
    pitch: number,
    collisionManager: PlayerCollisionManager
  ): { position: THREE.Vector3; lookAt: THREE.Vector3 } {
    const clampedPitch = this.clampPitch(pitch);
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    this.headPivot.set(targetPos.x, targetPos.y + this.eyeHeight, targetPos.z);
    this.desiredEyePos.set(
      this.headPivot.x + fwdX * this.forwardOffset,
      this.headPivot.y,
      this.headPivot.z + fwdZ * this.forwardOffset
    );

    const safeEye = collisionManager.resolveCameraObstruction(
      this.headPivot,
      this.desiredEyePos,
      0.08
    );

    const cosP = Math.cos(clampedPitch);
    // Positive pitch tilts look downward along eye-level perspective (matching 3rd-person mouse pitch sign)
    const sinP = Math.sin(clampedPitch);
    this.lookTarget.set(
      safeEye.x + fwdX * cosP * 8.0,
      safeEye.y - sinP * 8.0,
      safeEye.z + fwdZ * cosP * 8.0
    );

    return {
      position: safeEye,
      lookAt: this.lookTarget.clone(),
    };
  }
}

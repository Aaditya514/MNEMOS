import * as THREE from 'three';
import { PlayerCollisionManager } from './PlayerCollisionManager';

export interface ThirdPersonCameraConfig {
  minDistance?: number;
  maxDistance?: number;
  indoorMaxDistance?: number;
  defaultDistance?: number;
  minPitch?: number;
  maxPitch?: number;
  defaultPitch?: number;
  followSmoothing?: number;
  zoomSmoothing?: number;
  rotateSensitivity?: number;
}

/**
 * Smooth third-person orbital follow camera with mouse rotation, scroll zoom,
 * indoor distance adaptation, and OBB/terrain collision avoidance.
 */
export class ThirdPersonCameraController {
  public yaw: number;
  public pitch: number;
  public targetDistance: number;
  private currentDistance: number;

  public readonly minDistance: number;
  public readonly maxDistance: number;
  public readonly indoorMaxDistance: number;
  public readonly minPitch: number;
  public readonly maxPitch: number;
  private readonly followSmoothing: number;
  private readonly zoomSmoothing: number;
  private readonly rotateSensitivity: number;

  private readonly smoothedPivot = new THREE.Vector3(1.5, 1.48, 6.5);
  private readonly desiredCameraPos = new THREE.Vector3();
  private initialized = false;

  constructor(initialYaw: number = 0.08, config: ThirdPersonCameraConfig = {}) {
    this.yaw = initialYaw;
    this.minDistance = config.minDistance ?? 2.6;
    this.maxDistance = config.maxDistance ?? 13.5;
    this.indoorMaxDistance = config.indoorMaxDistance ?? 3.1;
    this.targetDistance = config.defaultDistance ?? 5.6;
    this.currentDistance = this.targetDistance;
    this.minPitch = config.minPitch ?? -0.14;
    this.maxPitch = config.maxPitch ?? 1.02;
    this.pitch = config.defaultPitch ?? 0.24;
    this.followSmoothing = config.followSmoothing ?? 10.5;
    this.zoomSmoothing = config.zoomSmoothing ?? 10.0;
    this.rotateSensitivity = config.rotateSensitivity ?? 0.0025;
  }

  public rotateByMouseDelta(deltaX: number, deltaY: number): void {
    this.yaw -= deltaX * this.rotateSensitivity;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + deltaY * this.rotateSensitivity,
      this.minPitch,
      this.maxPitch
    );
  }

  public zoomByWheel(deltaY: number): void {
    const step = Math.sign(deltaY) * Math.min(1.6, Math.abs(deltaY) * 0.0035);
    this.targetDistance = THREE.MathUtils.clamp(
      this.targetDistance + step,
      this.minDistance,
      this.maxDistance
    );
  }

  public computePose(
    targetPos: { x: number; y: number; z: number },
    delta: number,
    collisionManager: PlayerCollisionManager,
    isIndoor: boolean = false
  ): { position: THREE.Vector3; lookAt: THREE.Vector3 } {
    const dt = Math.min(Math.max(delta, 0.0001), 0.05);
    const pivotTargetX = targetPos.x;
    const pivotTargetY = targetPos.y + (isIndoor ? 1.42 : 1.48);
    const pivotTargetZ = targetPos.z;

    if (!this.initialized) {
      this.smoothedPivot.set(pivotTargetX, pivotTargetY, pivotTargetZ);
      this.initialized = true;
    } else {
      const followAlpha = 1 - Math.exp(-this.followSmoothing * dt);
      this.smoothedPivot.x = THREE.MathUtils.lerp(this.smoothedPivot.x, pivotTargetX, followAlpha);
      this.smoothedPivot.y = THREE.MathUtils.lerp(this.smoothedPivot.y, pivotTargetY, followAlpha);
      this.smoothedPivot.z = THREE.MathUtils.lerp(this.smoothedPivot.z, pivotTargetZ, followAlpha);
    }

    const effectiveTargetDist = isIndoor
      ? Math.min(this.targetDistance, this.indoorMaxDistance)
      : this.targetDistance;

    const horizDist = effectiveTargetDist * Math.cos(this.pitch);
    const vertDist = effectiveTargetDist * Math.sin(this.pitch);

    this.desiredCameraPos.set(
      this.smoothedPivot.x + Math.sin(this.yaw) * horizDist,
      this.smoothedPivot.y + vertDist,
      this.smoothedPivot.z + Math.cos(this.yaw) * horizDist
    );

    const safePos = collisionManager.resolveCameraObstruction(
      this.smoothedPivot,
      this.desiredCameraPos,
      this.minDistance * 0.65
    );

    const obstructedDist = this.smoothedPivot.distanceTo(safePos);
    const distRate =
      obstructedDist < this.currentDistance ? 20.0 : this.zoomSmoothing;
    this.currentDistance = THREE.MathUtils.lerp(
      this.currentDistance,
      obstructedDist,
      1 - Math.exp(-distRate * dt)
    );

    const dirToCam = safePos.clone().sub(this.smoothedPivot);
    const len = dirToCam.length();
    const outPos = this.smoothedPivot.clone();
    if (len > 0.001) {
      dirToCam.multiplyScalar(this.currentDistance / len);
      outPos.add(dirToCam);
    } else {
      outPos.copy(safePos);
    }

    return {
      position: outPos,
      lookAt: this.smoothedPivot.clone(),
    };
  }

  public update(
    camera: THREE.Camera,
    targetPos: { x: number; y: number; z: number },
    delta: number,
    collisionManager: PlayerCollisionManager,
    isIndoor: boolean = false
  ): void {
    const pose = this.computePose(targetPos, delta, collisionManager, isIndoor);
    camera.position.copy(pose.position);
    camera.lookAt(pose.lookAt);
  }
}

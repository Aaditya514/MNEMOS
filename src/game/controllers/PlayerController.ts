import * as THREE from 'three';
import { CameraPerspective, VillageZoneId } from '../../types';
import { PlayerCollisionManager } from './PlayerCollisionManager';

export interface PlayerInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  run: boolean;
  jump: boolean;
}

export type LocomotionState = 'idle' | 'walk' | 'run' | 'jump' | 'fall';

export interface PlayerControllerConfig {
  walkSpeed?: number;
  runSpeed?: number;
  acceleration?: number;
  deceleration?: number;
  turnSpeed?: number;
  jumpImpulse?: number;
  gravity?: number;
  avatarRadius?: number;
}

export interface PlayerStepOutput {
  position: THREE.Vector3;
  yaw: number;
  horizontalSpeed: number;
  locomotion: LocomotionState;
  isMoving: boolean;
  isRunning: boolean;
  isTurning: boolean;
  isGrounded: boolean;
  enteredZone: VillageZoneId | null;
}

/**
 * Single authoritative frame-rate-independent directional character controller.
 * Computes camera-relative movement from the horizontal camera yaw, rotates the
 * character body smoothly to face the movement direction across both modes,
 * and avoids sideways sliding or mode-switch heading jumps.
 */
export class PlayerController {
  public readonly position: THREE.Vector3;
  public readonly velocity = new THREE.Vector3();
  public yaw: number;
  public verticalVelocity = 0;
  public isGrounded = true;

  private readonly walkSpeed: number;
  private readonly runSpeed: number;
  private readonly acceleration: number;
  private readonly deceleration: number;
  private readonly turnSpeed: number;
  private readonly jumpImpulse: number;
  private readonly gravity: number;
  private readonly avatarRadius: number;

  private jumpConsumed = false;

  constructor(
    initialPos: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0.5 },
    initialYaw: number = Math.PI,
    config: PlayerControllerConfig = {}
  ) {
    this.position = new THREE.Vector3(initialPos.x, initialPos.y, initialPos.z);
    this.yaw = initialYaw;
    this.walkSpeed = config.walkSpeed ?? 4.6;
    this.runSpeed = config.runSpeed ?? 8.6;
    this.acceleration = config.acceleration ?? 14.0;
    this.deceleration = config.deceleration ?? 12.0;
    this.turnSpeed = config.turnSpeed ?? 15.0;
    this.jumpImpulse = config.jumpImpulse ?? 7.2;
    this.gravity = config.gravity ?? -20.0;
    this.avatarRadius = config.avatarRadius ?? 0.45;
  }

  public update(
    input: PlayerInputState,
    cameraYaw: number,
    delta: number,
    collisionManager: PlayerCollisionManager,
    perspective: CameraPerspective = 'third_person'
  ): PlayerStepOutput {
    const dt = Math.min(Math.max(delta, 0.0001), 0.05);

    const moveForward = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
    const moveRight = (input.right ? 1 : 0) - (input.left ? 1 : 0);

    let wishX = 0;
    let wishZ = 0;

    if (moveForward !== 0 || moveRight !== 0) {
      // Authoritative horizontal camera basis from cameraYaw (pitch has zero effect)
      const fwdX = -Math.sin(cameraYaw);
      const fwdZ = -Math.cos(cameraYaw);
      const rightX = Math.cos(cameraYaw);
      const rightZ = -Math.sin(cameraYaw);

      wishX = fwdX * moveForward + rightX * moveRight;
      wishZ = fwdZ * moveForward + rightZ * moveRight;

      const wishLen = Math.hypot(wishX, wishZ);
      if (wishLen > 1e-5) {
        wishX /= wishLen;
        wishZ /= wishLen;
      }
    }

    const hasDirectionalInput = wishX !== 0 || wishZ !== 0;
    const wantsRun = hasDirectionalInput && input.run;
    const maxSpeed = wantsRun ? this.runSpeed : this.walkSpeed;

    // Smoothly turn body toward movement direction before driving full forward speed
    // in third-person to avoid sideways sliding or reverse moonwalking
    let isTurning = false;
    let alignmentThrottle = 1.0;

    if (hasDirectionalInput) {
      const targetYaw = Math.atan2(wishX, wishZ);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      if (Math.abs(diff) > 0.35) {
        isTurning = true;
      }

      if (perspective === 'third_person') {
        // Turn-first throttle prevents sliding laterally while 90°/180° turning completes
        alignmentThrottle = Math.max(0.2, (Math.cos(diff) + 1) * 0.5);
      }

      this.yaw += diff * (1 - Math.exp(-this.turnSpeed * dt));
      while (this.yaw > Math.PI) this.yaw -= Math.PI * 2;
      while (this.yaw < -Math.PI) this.yaw += Math.PI * 2;
    }

    const targetVelX = wishX * maxSpeed * alignmentThrottle;
    const targetVelZ = wishZ * maxSpeed * alignmentThrottle;

    const blendRate = hasDirectionalInput ? this.acceleration : this.deceleration;
    const alpha = 1 - Math.exp(-blendRate * dt);

    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVelX, alpha);
    this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetVelZ, alpha);

    if (!hasDirectionalInput && Math.hypot(this.velocity.x, this.velocity.z) < 0.03) {
      this.velocity.x = 0;
      this.velocity.z = 0;
    }

    const nextX = this.position.x + this.velocity.x * dt;
    const nextZ = this.position.z + this.velocity.z * dt;
    const resolved = collisionManager.resolveMovement(nextX, nextZ, this.avatarRadius);

    if (Math.abs(resolved.x - nextX) > 0.001) this.velocity.x = 0;
    if (Math.abs(resolved.z - nextZ) > 0.001) this.velocity.z = 0;

    this.position.x = resolved.x;
    this.position.z = resolved.z;

    if (!input.jump) {
      this.jumpConsumed = false;
    }
    if (input.jump && this.isGrounded && !this.jumpConsumed) {
      this.verticalVelocity = this.jumpImpulse;
      this.isGrounded = false;
      this.jumpConsumed = true;
    }

    if (!this.isGrounded) {
      this.verticalVelocity += this.gravity * dt;
      this.position.y += this.verticalVelocity * dt;
      if (this.position.y <= resolved.y) {
        this.position.y = resolved.y;
        this.verticalVelocity = 0;
        this.isGrounded = true;
      }
    } else {
      this.position.y = THREE.MathUtils.lerp(this.position.y, resolved.y, 1 - Math.exp(-16 * dt));
    }

    const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z);

    let locomotion: LocomotionState = 'idle';
    if (!this.isGrounded) {
      locomotion = this.verticalVelocity < -1.0 ? 'fall' : 'jump';
    } else if (horizontalSpeed > 5.4) {
      locomotion = 'run';
    } else if (horizontalSpeed > 0.35) {
      locomotion = 'walk';
    }

    return {
      position: this.position.clone(),
      yaw: this.yaw,
      horizontalSpeed,
      locomotion,
      isMoving: horizontalSpeed > 0.35,
      isRunning: locomotion === 'run',
      isTurning,
      isGrounded: this.isGrounded,
      enteredZone: resolved.enteredZone,
    };
  }

  public teleport(x: number, y: number, z: number, yaw: number): void {
    this.position.set(x, y, z);
    this.yaw = yaw;
    this.velocity.set(0, 0, 0);
    this.verticalVelocity = 0;
    this.isGrounded = true;
  }
}

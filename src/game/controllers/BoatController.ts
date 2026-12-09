import { isWaterAt, sampleWorldHeight, WORLD_PLAY_BOUNDS } from '../../engine/worldTerrainSampler';

export interface BoatInput {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  boost: boolean;
}

export interface BoatState {
  x: number;
  z: number;
  yaw: number;
  vx: number;
  vz: number;
  speed: number;
}

const MAX_FORWARD_SPEED = 8.5;
const MAX_BOOST_SPEED = 12.5;
const ACCEL = 16.0;
const WATER_DRAG = 5.0;
const TURN_SPEED = 6.5;

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Returns true when the longship hull at (x, z) is in navigable fjord water
 * and clear of the Fjord Pier pilings and village shoreline.
 */
export function canBoatOccupy(x: number, z: number): boolean {
  if (x < -180 || x > 180 || z < 12 || z > 240) {
    return false;
  }

  // Keep clear of Fjord Pier (x in [-21, -18], z in [11.8, 22.6]) with hull margin
  if (x >= -22.1 && x <= -16.9 && z >= 10.8 && z <= 23.8) {
    return false;
  }

  // Beyond the village shoreline grid (z > 39.6), the outer fjord is open deep water
  if (z > 39.6) {
    return true;
  }

  if (!isWaterAt(x, z) || sampleWorldHeight(x, z) > -1.35) {
    return false;
  }

  // Check hull perimeter points so the bow/stern/beam don't clip into shore
  const r = 1.6;
  return (
    isWaterAt(x + r, z) &&
    isWaterAt(x - r, z) &&
    isWaterAt(x, z + r) &&
    isWaterAt(x, z - r)
  );
}

/**
 * Advances the longship using camera-relative WASD/Arrow movement identical to
 * PlayerController: W/S/A/D steer relative to cameraYaw and smoothly turn the bow
 * toward the movement direction with shoreline/pier sliding collision.
 */
export function stepBoatMovement(
  state: BoatState,
  input: BoatInput,
  cameraYaw: number,
  delta: number
): BoatState {
  const dt = Math.min(Math.max(delta, 0.0001), 0.1);
  let { x, z, yaw, vx, vz } = state;

  const moveForward = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
  const moveRight = (input.right ? 1 : 0) - (input.left ? 1 : 0);

  let wishX = 0;
  let wishZ = 0;

  if (moveForward !== 0 || moveRight !== 0) {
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

  const hasInput = wishX !== 0 || wishZ !== 0;
  const maxSpeed = input.boost ? MAX_BOOST_SPEED : MAX_FORWARD_SPEED;

  if (hasInput) {
    const targetYaw = Math.atan2(wishX, wishZ);
    const yawDiff = normalizeAngle(targetYaw - yaw);
    const maxStep = TURN_SPEED * dt;
    if (Math.abs(yawDiff) <= maxStep) {
      yaw = targetYaw;
    } else {
      yaw = normalizeAngle(yaw + Math.sign(yawDiff) * maxStep);
    }

    const targetVx = wishX * maxSpeed;
    const targetVz = wishZ * maxSpeed;
    const blend = Math.min(1, ACCEL * dt * 0.18);
    vx += (targetVx - vx) * blend;
    vz += (targetVz - vz) * blend;
  } else {
    const currentSpeed = Math.hypot(vx, vz);
    const drop = WATER_DRAG * dt;
    if (currentSpeed <= drop) {
      vx = 0;
      vz = 0;
    } else {
      const scale = (currentSpeed - drop) / currentSpeed;
      vx *= scale;
      vz *= scale;
    }
  }

  const dx = vx * dt;
  const dz = vz * dt;
  if (Math.abs(dx) > 1e-5 || Math.abs(dz) > 1e-5) {
    if (canBoatOccupy(x + dx, z + dz)) {
      x += dx;
      z += dz;
    } else {
      if (canBoatOccupy(x + dx, z)) {
        x += dx;
      } else {
        vx = 0;
      }
      if (canBoatOccupy(x, z + dz)) {
        z += dz;
      } else {
        vz = 0;
      }
    }
  }

  return {
    x,
    z,
    yaw,
    vx,
    vz,
    speed: Math.hypot(vx, vz),
  };
}

/**
 * Finds the nearest dry land or pier deck spot around (boatX, boatZ) to disembark,
 * falling back to the Fjord Pier tip if the player disembarks in deep open water.
 */
export function findSafeDisembarkSpot(
  boatX: number,
  boatZ: number
): { x: number; y: number; z: number; yaw: number } {
  const radii = [2.6, 3.8, 5.2, 6.8, 8.5];
  const steps = 16;

  for (const r of radii) {
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = boatX + Math.cos(a) * r;
      const pz = boatZ + Math.sin(a) * r;
      if (
        px < WORLD_PLAY_BOUNDS.minX ||
        px > WORLD_PLAY_BOUNDS.maxX ||
        pz < WORLD_PLAY_BOUNDS.minZ ||
        pz > WORLD_PLAY_BOUNDS.maxZ
      ) {
        continue;
      }
      if (!isWaterAt(px, pz)) {
        const y = sampleWorldHeight(px, pz);
        if (y > -1.3) {
          return {
            x: px,
            y,
            z: pz,
            yaw: Math.atan2(boatX - px, boatZ - pz),
          };
        }
      }
    }
  }

  return { x: -19.5, y: 0.1, z: 21.2, yaw: 0 };
}

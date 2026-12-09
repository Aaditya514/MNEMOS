import * as THREE from 'three';

/**
 * Shared synchronous frame-level transform & camera heading state so
 * PlayerController, WalkableAvatar, and dual Camera controllers stay locked in sync.
 */
export const livePlayerState = {
  position: new THREE.Vector3(0, 0, 0.5),
  yaw: Math.PI,
  cameraYaw: 0.0,
  cameraPitch: 0.24,
  isMoving: false,
  hasSteerChange: false,
  cameraCloseHide: false,
  mouseRotatedFlag: false,
};

/**
 * Shared synchronous frame-level state for the boardable dock rowboat.
 */
export const liveBoatState = {
  position: new THREE.Vector3(-14.8, -1.65, 22.8),
  yaw: 0.15,
  vx: 0,
  vz: 0,
  speed: 0,
  boarded: false,
};

import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { PlayerController } from './PlayerController';
import { PlayerCollisionManager } from './PlayerCollisionManager';
import { ThirdPersonCameraController } from './ThirdPersonCameraController';
import { CameraModeManager } from './CameraModeManager';
import { PlayerModel } from './PlayerModel';
import { CharacterInteractionController } from './CharacterInteractionController';

const IDLE_INPUT = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  run: false,
  jump: false,
};

function shortestAngleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

describe('First-Person & Third-Person Camera Yaw Synchronization Suite (Test Cases A-F & 1-7)', () => {
  it('TEST A, B, C: First-Person directional steering (A=West, D=East, S=South) synchronizes camera yaw while preserving pitch', () => {
    const collision = new PlayerCollisionManager();
    const camMgr = new CameraModeManager('first_person', 0); // Looking North (-Z)
    const cam = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 200);
    const ctrl = new PlayerController({ x: 0, y: 0, z: -9.5 }, Math.PI); // Facing North in open courtyard

    camMgr.rotateByMouseDelta(0, -120); // Deliberate upward pitch to verify pitch preservation
    const savedPitch = camMgr.pitch;

    // TEST A: Face North in 1st-Person, press A -> turns West and camera looks West (-X)
    let firstFrame = true;
    for (let i = 0; i < 45; i++) {
      const out = ctrl.update({ ...IDLE_INPUT, left: true }, 0, 0.025, collision, 'first_person');
      camMgr.notifyPlayerMovement(out.isMoving, firstFrame);
      firstFrame = false;
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    const dirA = new THREE.Vector3();
    cam.getWorldDirection(dirA);
    expect(shortestAngleDiff(ctrl.yaw, -Math.PI / 2)).toBeLessThan(0.08);
    expect(dirA.x).toBeLessThan(-0.85);
    expect(camMgr.pitch).toBeCloseTo(savedPitch, 5); // Pitch preserved!

    // Press W after turning West -> continues moving West (+seeing West)
    const xBeforeW = ctrl.position.x;
    for (let i = 0; i < 20; i++) {
      const out = ctrl.update({ ...IDLE_INPUT, forward: true }, camMgr.yaw, 0.025, collision, 'first_person');
      camMgr.notifyPlayerMovement(out.isMoving, false);
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    expect(ctrl.position.x).toBeLessThan(xBeforeW - 1.5);

    // TEST B: From North look, press D -> turns East and camera looks East (+X)
    camMgr.yaw = 0;
    ctrl.yaw = Math.PI;
    firstFrame = true;
    for (let i = 0; i < 45; i++) {
      const out = ctrl.update({ ...IDLE_INPUT, right: true }, 0, 0.025, collision, 'first_person');
      camMgr.notifyPlayerMovement(out.isMoving, firstFrame);
      firstFrame = false;
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    const dirB = new THREE.Vector3();
    cam.getWorldDirection(dirB);
    expect(shortestAngleDiff(ctrl.yaw, Math.PI / 2)).toBeLessThan(0.08);
    expect(dirB.x).toBeGreaterThan(0.85);

    // TEST C: From North look, press S -> turns South and camera looks South (+Z)
    camMgr.yaw = 0;
    ctrl.yaw = Math.PI;
    firstFrame = true;
    for (let i = 0; i < 55; i++) {
      const out = ctrl.update({ ...IDLE_INPUT, backward: true }, 0, 0.025, collision, 'first_person');
      camMgr.notifyPlayerMovement(out.isMoving, firstFrame);
      firstFrame = false;
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    const dirC = new THREE.Vector3();
    cam.getWorldDirection(dirC);
    expect(shortestAngleDiff(ctrl.yaw, 0)).toBeLessThan(0.08);
    expect(dirC.z).toBeGreaterThan(0.85);
  });

  it('TEST D, E, F: Mouse look North when stopped stays North; W steers North; V preserves orientation both ways', () => {
    const collision = new PlayerCollisionManager();
    const camMgr = new CameraModeManager('first_person', Math.PI / 2); // Looking West
    const cam = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 200);
    const ctrl = new PlayerController({ x: -5, y: 0, z: -1.0 }, -Math.PI / 2); // Facing West in clear meadow

    // TEST D: Stop, rotate mouse North (yaw = 0) and wait 3.0s (> old 1.8s cooldown!)
    camMgr.rotateByMouseDelta(Math.round((Math.PI / 2) / 0.0025), 0); // rotate right 90 deg from West -> North
    expect(shortestAngleDiff(camMgr.yaw, 0)).toBeLessThan(0.05);
    for (let i = 0; i < 120; i++) {
      camMgr.notifyPlayerMovement(false, false);
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    const dirD = new THREE.Vector3();
    cam.getWorldDirection(dirD);
    expect(dirD.z).toBeLessThan(-0.9); // Still looking North freely!
    expect(shortestAngleDiff(ctrl.yaw, -Math.PI / 2)).toBeLessThan(0.05); // Did not move/turn while stopped

    // TEST E: After looking North, press W -> steers North without pulling camera back West!
    const zStartE = ctrl.position.z;
    for (let i = 0; i < 30; i++) {
      const out = ctrl.update({ ...IDLE_INPUT, forward: true }, camMgr.yaw, 0.025, collision, 'first_person');
      camMgr.notifyPlayerMovement(out.isMoving, false); // Pure W never sets steerChanged
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    expect(ctrl.position.z).toBeLessThan(zStartE - 1.5);
    expect(shortestAngleDiff(ctrl.yaw, Math.PI)).toBeLessThan(0.08);
    expect(shortestAngleDiff(camMgr.yaw, 0)).toBeLessThan(0.08);

    // TEST F: Switch to 3rd Person and back to 1st Person -> preserves position, player heading, and camera orientation
    const posF = ctrl.position.clone();
    const playerYawF = ctrl.yaw;
    const camYawF = camMgr.yaw;
    camMgr.setMode('third_person');
    expect(camMgr.yaw).toBeCloseTo(camYawF, 5);
    expect(ctrl.position.distanceTo(posF)).toBe(0);
    expect(ctrl.yaw).toBeCloseTo(playerYawF, 5);

    camMgr.setMode('first_person');
    expect(camMgr.yaw).toBeCloseTo(camYawF, 5);
    expect(ctrl.position.distanceTo(posF)).toBe(0);
    expect(ctrl.yaw).toBeCloseTo(playerYawF, 5);
  });

  it('Third-person behind-character camera follow & mouse orbit remain intact', () => {
    const collision = new PlayerCollisionManager();
    const camMgr = new CameraModeManager('third_person', 0);
    const cam = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 200);
    const ctrl = new PlayerController({ x: 0, y: 0, z: -9.5 }, Math.PI);

    // Turn West via A in 3rd-person -> camera smoothly moves behind East side looking West
    let firstFrame = true;
    for (let i = 0; i < 45; i++) {
      const out = ctrl.update({ ...IDLE_INPUT, left: true }, 0, 0.025, collision, 'third_person');
      camMgr.notifyPlayerMovement(out.isMoving, firstFrame);
      firstFrame = false;
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    const lookW = new THREE.Vector3();
    cam.getWorldDirection(lookW);
    expect(cam.position.x).toBeGreaterThan(ctrl.position.x + 2.5);
    expect(lookW.x).toBeLessThan(-0.8);

    // Mouse orbit while stationary does not get fought
    camMgr.rotateByMouseDelta(-400, 0);
    const orbited = camMgr.yaw;
    for (let i = 0; i < 30; i++) {
      camMgr.notifyPlayerMovement(false, false);
      camMgr.update(cam, ctrl.position, 0.025, collision, false, ctrl.yaw);
    }
    expect(shortestAngleDiff(camMgr.yaw, orbited)).toBeLessThan(0.01);
  });

  it('Camera collision guards buildings, trees, terrain & FP model visibility cleanly', () => {
    const collision = new PlayerCollisionManager();
    const camCtrl = new ThirdPersonCameraController(0);
    const cam = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 200);

    const resolvedWall = collision.resolveCameraObstruction(
      new THREE.Vector3(0, 1.5, -13.0),
      new THREE.Vector3(0, 1.8, -21.0),
      1.5
    );
    expect(resolvedWall.z).toBeGreaterThan(-17.0);

    const resolvedTree = collision.resolveCameraObstruction(
      new THREE.Vector3(-27.5, 1.5, -32.0),
      new THREE.Vector3(-27.5, 1.8, -38.0),
      1.0
    );
    expect(resolvedTree.z).toBeGreaterThan(-35.2);

    camCtrl.rotateByMouseDelta(0, -1000);
    for (let i = 0; i < 25; i++) {
      camCtrl.update(cam, { x: 1.5, y: 0, z: 6.5 }, 0.03, collision, true);
    }
    expect(cam.position.y).toBeGreaterThanOrEqual(0.45);
    expect(cam.position.distanceTo(new THREE.Vector3(1.5, 1.42, 6.5))).toBeLessThanOrEqual(3.3);

    const mockRoot = new THREE.Group();
    const model = new PlayerModel(mockRoot);
    model.setFirstPersonVisibility(true);
    expect(model.root.visible).toBe(false);
    model.setFirstPersonVisibility(false);
    expect(model.root.visible).toBe(true);

    const interact = new CharacterInteractionController();
    expect(interact.getNearbyPrompt(-22.91, -2.15, 'stave')?.prompt).toContain("Enter Traveler's Home");
  });
});

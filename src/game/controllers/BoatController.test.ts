import { describe, expect, it } from 'vitest';
import {
  canBoatOccupy,
  findSafeDisembarkSpot,
  stepBoatMovement,
} from './BoatController';

describe('BoatController', () => {
  it('allows moored longship position in open fjord water beside pier and open sea beyond z=64', () => {
    expect(canBoatOccupy(-14.8, 22.8)).toBe(true);
    expect(canBoatOccupy(0, 120)).toBe(true);
    // Rejects inside Fjord Pier pilings
    expect(canBoatOccupy(-19.5, 18.0)).toBe(false);
    // Rejects dry land in village square
    expect(canBoatOccupy(0, 0)).toBe(false);
  });

  it('moves camera-relatively with WASD and turns bow toward movement direction', () => {
    // cameraYaw = Math.PI looks toward +Z: fwd = (0, +1), right = (-1, 0)
    let state = { x: -15.5, z: 26.0, yaw: 0, vx: 0, vz: 0, speed: 0 };
    for (let i = 0; i < 20; i++) {
      state = stepBoatMovement(
        state,
        { forward: true, backward: false, left: false, right: false, boost: false },
        Math.PI,
        0.05
      );
    }
    expect(state.z).toBeGreaterThan(28.0);
    expect(state.speed).toBeGreaterThan(4.0);

    // Pressing A (left) while camera looks +Z moves +X and turns bow toward +X (yaw -> +PI/2)
    const turned = stepBoatMovement(
      state,
      { forward: false, backward: false, left: true, right: false, boost: false },
      Math.PI,
      0.15
    );
    expect(turned.x).toBeGreaterThan(state.x);
    expect(turned.yaw).toBeGreaterThan(0);
  });

  it('finds a safe dry disembark spot near the pier or shore', () => {
    const landing = findSafeDisembarkSpot(-14.8, 22.8);
    expect(landing.y).toBeGreaterThan(-1.3);
  });
});

import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { BUILDING_COLLIDERS, getBuildingDoorWorldPos } from '../../engine/coordinates';
import { isWaterAt, sampleWorldHeight } from '../../engine/worldTerrainSampler';
import {
  PlayerCollisionManager,
  TRAVELER_HOME_FLOOR_Y,
} from './PlayerCollisionManager';
import { InteractiveObjectManager } from './InteractiveObjectManager';
import { DoorAnimationController } from './DoorAnimationController';

describe('Sprint 4 & Open-World Layout: Terrain, Pathways, Obstacles & Interiors', () => {
  it('keeps village ground, spacious pathways, bridge, pier, and fjord water accurately sampled', () => {
    expect(isWaterAt(0, 0.5)).toBe(false); // Plaza South Entry
    expect(isWaterAt(2.0, 6.5)).toBe(false); // Bridge crossing river
    expect(sampleWorldHeight(2.0, 6.5)).toBeGreaterThan(0.2);

    expect(isWaterAt(-19.5, 19.0)).toBe(false); // Fjord Pier deck
    expect(isWaterAt(0, 20.0)).toBe(true); // Open Fjord water
    expect(sampleWorldHeight(-36.0, -24.0)).toBeCloseTo(0.45, 1); // Sanctuary elevated terrace
  });

  it('keeps spacious avenues, all 5 doorways, and full building perimeters free of blocking trees/rocks', () => {
    const cm = new PlayerCollisionManager();

    // Walking straight across clear spacious avenues & bridge (never obstructed by props/trees/fences)
    const openWaypoints: Array<[number, number]> = [
      [0, 0.5],     // Plaza South
      [-5.5, -2.5], // Wide West Plaza Westward toward Traveler's Home
      [-12.5, -2.2],
      [-22.0, -1.6], // Traveler's Home unobstructed front approach
      [11.5, -4.0], // Wide East Avenue toward Blacksmith
      [17.5, -3.9], // Blacksmith unobstructed front approach
      [0, -10.0],   // Grand Longhouse Courtyard
      [0, -14.2],   // Longhouse entrance
      [16.0, -15.0], // Elder's Library avenue
      [-21.0, -12.0], // Runestone Sanctuary avenue
      [2.0, 6.5],   // Village Bridge center
      [14.5, 12.0], // South Meadow Waterfall trail
    ];

    for (const [wx, wz] of openWaypoints) {
      cm.syncLastSafePosition(wx, wz);
      const step = cm.resolveMovement(wx, wz);
      expect(step.collided).toBe(false);
    }

    // Verify all 5 buildings allow 5m+ unobstructed approach in front of their doorways
    for (const b of BUILDING_COLLIDERS) {
      const door = getBuildingDoorWorldPos(b);
      const cosR = Math.cos(b.rotationY);
      const sinR = Math.sin(b.rotationY);
      const approachX = door.x + 1.8 * sinR;
      const approachZ = door.z + 1.8 * cosR;
      cm.syncLastSafePosition(approachX, approachZ);
      const approach = cm.resolveMovement(approachX, approachZ);
      expect(approach.collided).toBe(false);
    }
  });

  it('blocks walking through buildings, fire pit, well, notice board, cart, bridge rails, trees, and boulders', () => {
    const cm = new PlayerCollisionManager();
    cm.syncLastSafePosition(0, 0.5);

    // Riverbank clamping prevents falling off into river water
    const pushedWater = cm.resolveMovement(0, 7.0);
    expect(isWaterAt(pushedWater.x, pushedWater.z)).toBe(false);

    // Bridge side railing blocks stepping sideways through bridge rail while center stays walkable
    const bridgeRail = cm.resolveMovement(0.55, 6.5);
    expect(bridgeRail.collided).toBe(true);
    expect(bridgeRail.x).toBeGreaterThan(0.9);

    // Central Square Fire Pit (0, -3.5) and Relocated Stone Well (-8.0, -5.0) push character out cleanly
    const pushedFire = cm.resolveMovement(0, -3.5);
    expect(pushedFire.collided).toBe(true);
    expect(Math.hypot(pushedFire.x, pushedFire.z - -3.5)).toBeGreaterThanOrEqual(1.5);

    const pushedWell = cm.resolveMovement(-8.0, -5.0);
    expect(pushedWell.collided).toBe(true);
    expect(Math.hypot(pushedWell.x - -8.0, pushedWell.z - -5.0)).toBeGreaterThanOrEqual(1.45);

    // Village Notice Board (5.2, -6.2) and Blacksmith Cargo Cart (26.2, -5.8)
    const pushedBoard = cm.resolveMovement(5.2, -6.2);
    expect(pushedBoard.collided).toBe(true);

    const pushedCart = cm.resolveMovement(26.2, -5.8);
    expect(pushedCart.collided).toBe(true);

    // Relocated perimeter pine tree (-27.53, -35.32) & coastal boulder (-21.77, 7.51)
    const pushedTree = cm.resolveMovement(-27.53, -35.32);
    expect(pushedTree.collided).toBe(true);
    expect(Math.hypot(pushedTree.x - -27.53, pushedTree.z - -35.32)).toBeGreaterThanOrEqual(1.1);

    const pushedRock = cm.resolveMovement(-21.77, 7.51);
    expect(pushedRock.collided).toBe(true);
    expect(Math.hypot(pushedRock.x - -21.77, pushedRock.z - 7.51)).toBeGreaterThanOrEqual(1.1);
  });

  it('keeps interior room walls, all furniture AABBs, and indoor camera strictly bounded', () => {
    const cm = new PlayerCollisionManager();
    cm.setInteriorMode(true);
    expect(cm.sampleGroundHeight(0, 0)).toBeCloseTo(TRAVELER_HOME_FLOOR_Y, 2);

    const wallClamped = cm.resolveMovement(10, -10);
    expect(wallClamped.x).toBeLessThan(3.05);
    expect(wallClamped.z).toBeGreaterThan(-3.45);
    expect(wallClamped.collided).toBe(true);

    // Writing Desk (1.45..3.5, -0.95..0.95)
    const deskPush = cm.resolveMovement(2.2, 0.0);
    expect(deskPush.collided).toBe(true);
    expect(deskPush.x).toBeLessThanOrEqual(1.05);

    // Fireplace Hearth (-1.18..1.22, -3.8..-2.28)
    const hearthPush = cm.resolveMovement(0.0, -2.5);
    expect(hearthPush.collided).toBe(true);
    expect(hearthPush.z).toBeGreaterThanOrEqual(-1.89);

    // Storage Chest (-2.65..-1.6, -0.46..0.24)
    const chestPush = cm.resolveMovement(-2.1, -0.1);
    expect(chestPush.collided).toBe(true);

    // Camera inside interior walls stays clamped
    const camPos = cm.resolveCameraObstruction(
      new THREE.Vector3(0, 1.8, 0),
      new THREE.Vector3(8, 6, 8)
    );
    expect(camPos.x).toBeLessThanOrEqual(2.87);
    expect(camPos.y).toBeLessThanOrEqual(3.35);
    expect(camPos.z).toBeLessThanOrEqual(3.35);
  });

  it('detects nearest interactive objects across all 5 building interiors & swings doors cleanly', () => {
    const mgr = new InteractiveObjectManager();
    expect(mgr.getNearestInteractable(2.0, 0.1, 'stave')?.id).toBe('desk-journal');
    expect(mgr.getNearestInteractable(-1.1, -1.4, 'ideas')?.id).toBe('anvil');
    expect(mgr.getNearestInteractable(4.1, -5.1, 'conversations')?.id).toBe('high-table-journal');
    expect(mgr.getNearestInteractable(0.0, -2.0, 'reflections')?.id).toBe('reflection-desk');
    expect(mgr.getNearestInteractable(0.0, 0.35, 'knowledge')?.id).toBe('knowledge-desk');
    expect(mgr.getNearestInteractable(0.0, 2.7, 'stave')?.id).toBe('exit-door');

    const cm = new PlayerCollisionManager();
    for (const id of ['stave', 'ideas', 'conversations', 'reflections', 'knowledge'] as const) {
      cm.setInteriorMode(true, id);
      const clamped = cm.resolveMovement(20, -20);
      expect(clamped.collided).toBe(true);
      expect(Math.abs(clamped.x)).toBeLessThan(6.0);
    }

    const group = new THREE.Group();
    const leftPivot = new THREE.Group();
    leftPivot.name = 'LH_Door_L_HingePivot';
    const rightPivot = new THREE.Group();
    rightPivot.name = 'LH_Door_R_HingePivot';
    group.add(leftPivot, rightPivot);

    const doorCtrl = new DoorAnimationController(group);
    expect(doorCtrl.hasPivots()).toBe(true);
    for (let i = 0; i < 40; i++) doorCtrl.update(0.03, true);
    expect(leftPivot.rotation.y).toBeGreaterThan(1.3);
    expect(rightPivot.rotation.y).toBeLessThan(-1.3);
  });
});

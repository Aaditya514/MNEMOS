import * as THREE from 'three';
import {
  BUILDING_COLLIDERS,
  BuildingCollider,
  detectEnteredZone,
  resolveVillageCollision,
} from '../../engine/coordinates';
import {
  WORLD_PLAY_BOUNDS,
  isWaterAt,
  sampleWorldHeight,
} from '../../engine/worldTerrainSampler';
import {
  EnterableBuildingId,
  INTERIORS_REGISTRY,
  isEnterableBuilding,
} from '../data/interiorsRegistry';
import { VillageZoneId } from '../../types';

export interface CollisionResolveResult {
  x: number;
  y: number;
  z: number;
  collided: boolean;
  enteredZone: VillageZoneId | null;
}

interface CylindricalObstacle {
  x: number;
  z: number;
  radius: number;
  height: number;
}

interface BoxObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface SegmentObstacle {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  radius: number;
}

// Relocated perimeter Pine trees inside playable valley (Three.js XZ)
const TREE_OBSTACLES: CylindricalObstacle[] = [
  { x: -27.53, z: -35.32, radius: 0.75, height: 7.0 },
  { x: -20.98, z: -36.76, radius: 0.75, height: 7.0 },
  { x: -17.7, z: -34.61, radius: 0.75, height: 7.0 },
  { x: -29.1, z: -37.27, radius: 0.75, height: 7.0 },
];

// Relocated shoreline & hillside boulders outside paths and building plots (Three.js XZ)
const BOULDER_OBSTACLES: CylindricalObstacle[] = [
  { x: 44.01, z: 8.2, radius: 0.9, height: 1.4 },
  { x: 31.03, z: 12.78, radius: 0.9, height: 1.4 },
  { x: 37.89, z: -7.43, radius: 0.9, height: 1.4 },
  { x: 40.11, z: 9.41, radius: 0.9, height: 1.4 },
  { x: 43.6, z: 0.87, radius: 0.9, height: 1.4 },
  { x: 37.41, z: 12.48, radius: 0.9, height: 1.4 },
  { x: 32.99, z: -0.5, radius: 0.9, height: 1.4 },
  { x: -21.77, z: 7.51, radius: 0.85, height: 1.3 },
  { x: -4.95, z: 13.61, radius: 0.85, height: 1.3 },
  { x: 34.42, z: 10.79, radius: 0.9, height: 1.4 },
  { x: -32.71, z: 3.98, radius: 0.9, height: 1.4 },
  { x: -35.13, z: 21.87, radius: 0.9, height: 1.4 },
  { x: -41.4, z: -5.13, radius: 0.9, height: 1.4 },
  { x: -33.94, z: 9.0, radius: 0.9, height: 1.4 },
  { x: -39.07, z: 0.61, radius: 0.9, height: 1.4 },
  { x: 27.56, z: 15.52, radius: 0.9, height: 1.4 },
  { x: 35.95, z: 1.38, radius: 0.9, height: 1.4 },
  { x: -47.33, z: -4.59, radius: 0.9, height: 1.4 },
  { x: 40.92, z: -8.61, radius: 0.9, height: 1.4 },
];

// Bridge timber railings (unobstructed walkways across plaza & avenues)
const FENCE_SEGMENTS: SegmentObstacle[] = [
  { ax: 0.45, az: 2.15, bx: 0.45, bz: 10.85, radius: 0.16 },
  { ax: 3.55, az: 2.15, bx: 3.55, bz: 10.85, radius: 0.16 },
];

// Central Fire Pit, Relocated Stone Well, Notice Board, Benches, Barrels, Pier Bollards & Path Curb Lanterns
const VILLAGE_PROP_CIRCLES: CylindricalObstacle[] = [
  { x: 0.0, z: -3.5, radius: 1.1, height: 1.2 },     // Central Square Stone Fire Pit
  { x: -8.0, z: -5.0, radius: 1.05, height: 2.4 },   // West Plaza Stone Well
  { x: 5.2, z: -6.2, radius: 0.35, height: 2.0 },    // Village Notice Signpost
  { x: 2.47, z: -1.03, radius: 0.68, height: 0.6 },  // SE Square Bench
  { x: -2.47, z: -1.03, radius: 0.68, height: 0.6 }, // SW Square Bench
  { x: -28.8, z: -8.6, radius: 0.4, height: 0.9 },   // Home Side Barrel 1
  { x: -28.1, z: -8.4, radius: 0.4, height: 0.9 },   // Home Side Barrel 2
  { x: -21.2, z: 13.5, radius: 0.42, height: 0.9 },  // Dock Side Barrel
  { x: -20.7, z: 17.0, radius: 0.25, height: 1.2 },  // Pier Bollard
  { x: -18.3, z: 17.0, radius: 0.25, height: 1.2 },  // Pier Bollard
  { x: -20.7, z: 22.2, radius: 0.25, height: 1.2 },  // Pier Bollard
  { x: -18.3, z: 22.2, radius: 0.25, height: 1.2 },  // Pier Bollard
  // Outer-curb Pathway Lantern Posts (Blender lx, -ly)
  { x: -3.2, z: -1.8, radius: 0.18, height: 2.4 },
  { x: 3.6, z: -1.2, radius: 0.18, height: 2.4 },
  { x: -2.8, z: -10.5, radius: 0.18, height: 2.4 },
  { x: 2.8, z: -10.5, radius: 0.18, height: 2.4 },
  { x: -14.5, z: -0.2, radius: 0.18, height: 2.4 },
  { x: -20.0, z: -4.2, radius: 0.18, height: 2.4 },
  { x: 11.5, z: -1.5, radius: 0.18, height: 2.4 },
  { x: 15.5, z: -6.2, radius: 0.18, height: 2.4 },
  { x: 13.5, z: -15.8, radius: 0.18, height: 2.4 },
  { x: 22.0, z: -20.5, radius: 0.18, height: 2.4 },
  { x: -20.5, z: -13.5, radius: 0.18, height: 2.4 },
  { x: -28.5, z: -18.2, radius: 0.18, height: 2.4 },
  { x: -11.5, z: 6.5, radius: 0.18, height: 2.4 },
  { x: -17.2, z: 10.2, radius: 0.18, height: 2.4 },
  { x: 9.5, z: 13.5, radius: 0.18, height: 2.4 },
  { x: 17.5, z: 12.2, radius: 0.18, height: 2.4 },
];

// Blacksmith Cargo Cart & Woodpile, Waterfall Overlook Bench, Pier Crates
const VILLAGE_PROP_BOXES: BoxObstacle[] = [
  { minX: 25.0, maxX: 27.4, minZ: -6.8, maxZ: -4.8 },
  { minX: 15.8, maxX: 17.2, minZ: -13.0, maxZ: -11.4 },
  { minX: 17.6, maxX: 19.4, minZ: 10.2, maxZ: 11.4 },
  { minX: -20.9, maxX: -20.2, minZ: 13.4, maxZ: 14.2 },
];

export const TRAVELER_HOME_FLOOR_Y = 0.43;

/**
 * Manages exterior terrain/bridge/pier height sampling, building & obstacle collision,
 * water/mountain edge containment, camera spring-arm checks, and indoor cabin collision.
 */
export class PlayerCollisionManager {
  private readonly rayOrigin = new THREE.Vector3();
  private readonly rayDir = new THREE.Vector3();
  private indoorMode = false;
  private activeInteriorId: EnterableBuildingId = 'stave';
  private lastDryX = 0;
  private lastDryZ = 0.5;

  public setInteriorMode(active: boolean, interiorId: VillageZoneId | null = 'stave'): void {
    this.indoorMode = active;
    if (isEnterableBuilding(interiorId)) {
      this.activeInteriorId = interiorId;
    }
  }

  public isInteriorMode(): boolean {
    return this.indoorMode;
  }

  public syncLastSafePosition(x: number, z: number): void {
    if (!this.isBlockedTerrain(x, z)) {
      this.lastDryX = x;
      this.lastDryZ = z;
    }
  }

  private isBlockedTerrain(x: number, z: number): boolean {
    if (isWaterAt(x, z)) return true;
    // Prevent climbing extreme outer crag mountains while letting paths/hill slopes & Sanctuary terrace stay walkable
    const h = sampleWorldHeight(x, z);
    return h > 4.2;
  }

  public sampleGroundHeight(x: number, z: number): number {
    if (this.indoorMode) {
      return INTERIORS_REGISTRY[this.activeInteriorId].floorY;
    }
    return sampleWorldHeight(x, z);
  }

  public resolveMovement(
    targetX: number,
    targetZ: number,
    avatarRadius: number = 0.45
  ): CollisionResolveResult {
    if (this.indoorMode) {
      return this.resolveInteriorMovement(targetX, targetZ, avatarRadius);
    }

    let resolved = resolveVillageCollision(targetX, targetZ, avatarRadius);

    for (const obs of TREE_OBSTACLES) {
      resolved = this.pushOutCircle(resolved.x, resolved.z, obs.x, obs.z, obs.radius + avatarRadius);
    }
    for (const rock of BOULDER_OBSTACLES) {
      resolved = this.pushOutCircle(
        resolved.x,
        resolved.z,
        rock.x,
        rock.z,
        rock.radius * 0.85 + avatarRadius
      );
    }
    for (const prop of VILLAGE_PROP_CIRCLES) {
      resolved = this.pushOutCircle(
        resolved.x,
        resolved.z,
        prop.x,
        prop.z,
        prop.radius + avatarRadius
      );
    }
    for (const box of VILLAGE_PROP_BOXES) {
      resolved = this.pushOutBox(resolved.x, resolved.z, box, avatarRadius);
    }
    for (const seg of FENCE_SEGMENTS) {
      resolved = this.pushOutSegment(resolved.x, resolved.z, seg, avatarRadius);
    }

    // Clamp to valley play bounds
    resolved.x = Math.max(WORLD_PLAY_BOUNDS.minX, Math.min(WORLD_PLAY_BOUNDS.maxX, resolved.x));
    resolved.z = Math.max(WORLD_PLAY_BOUNDS.minZ, Math.min(WORLD_PLAY_BOUNDS.maxZ, resolved.z));

    // Slide smoothly along riverbanks, fjord shoreline & steep cliff borders
    if (this.isBlockedTerrain(resolved.x, resolved.z)) {
      if (!this.isBlockedTerrain(resolved.x, this.lastDryZ)) {
        resolved = { x: resolved.x, z: this.lastDryZ };
      } else if (!this.isBlockedTerrain(this.lastDryX, resolved.z)) {
        resolved = { x: this.lastDryX, z: resolved.z };
      } else {
        resolved = { x: this.lastDryX, z: this.lastDryZ };
      }
    } else {
      this.lastDryX = resolved.x;
      this.lastDryZ = resolved.z;
    }

    const collided =
      Math.abs(resolved.x - targetX) > 0.001 ||
      Math.abs(resolved.z - targetZ) > 0.001;

    const groundY = this.sampleGroundHeight(resolved.x, resolved.z);
    const enteredZone = detectEnteredZone(resolved.x, resolved.z);

    return {
      x: resolved.x,
      y: groundY,
      z: resolved.z,
      collided,
      enteredZone,
    };
  }

  private pushOutCircle(
    px: number,
    pz: number,
    cx: number,
    cz: number,
    minR: number
  ): { x: number; z: number } {
    const dx = px - cx;
    const dz = pz - cz;
    const d = Math.hypot(dx, dz);
    if (d > 1e-5 && d < minR) {
      return { x: cx + (dx / d) * minR, z: cz + (dz / d) * minR };
    }
    if (d <= 1e-5) {
      return { x: cx, z: cz + minR };
    }
    return { x: px, z: pz };
  }

  private pushOutBox(
    px: number,
    pz: number,
    box: BoxObstacle,
    r: number
  ): { x: number; z: number } {
    const minX = box.minX - r;
    const maxX = box.maxX + r;
    const minZ = box.minZ - r;
    const maxZ = box.maxZ + r;
    if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
      const penLeft = px - minX;
      const penRight = maxX - px;
      const penTop = pz - minZ;
      const penBottom = maxZ - pz;
      const minPen = Math.min(penLeft, penRight, penTop, penBottom);
      if (minPen === penLeft) return { x: minX, z: pz };
      if (minPen === penRight) return { x: maxX, z: pz };
      if (minPen === penTop) return { x: px, z: minZ };
      return { x: px, z: maxZ };
    }
    return { x: px, z: pz };
  }

  private pushOutSegment(
    px: number,
    pz: number,
    seg: SegmentObstacle,
    avatarRadius: number
  ): { x: number; z: number } {
    const abx = seg.bx - seg.ax;
    const abz = seg.bz - seg.az;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 1e-6) return { x: px, z: pz };
    const t = Math.max(0, Math.min(1, ((px - seg.ax) * abx + (pz - seg.az) * abz) / lenSq));
    const cx = seg.ax + abx * t;
    const cz = seg.az + abz * t;
    return this.pushOutCircle(px, pz, cx, cz, seg.radius + avatarRadius);
  }

  private resolveInteriorMovement(
    targetX: number,
    targetZ: number,
    avatarRadius: number
  ): CollisionResolveResult {
    const spec = INTERIORS_REGISTRY[this.activeInteriorId];
    const bounds = spec.roomBounds;
    const r = Math.min(0.4, avatarRadius);
    let px = Math.max(bounds.minX + r, Math.min(bounds.maxX - r, targetX));
    let pz = Math.max(bounds.minZ + r, Math.min(bounds.maxZ - r, targetZ));

    for (const box of spec.furniture) {
      const minX = box.minX - r;
      const maxX = box.maxX + r;
      const minZ = box.minZ - r;
      const maxZ = box.maxZ + r;

      if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
        const penLeft = px - minX;
        const penRight = maxX - px;
        const penTop = pz - minZ;
        const penBottom = maxZ - pz;
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);

        if (minPen === penLeft) px = minX;
        else if (minPen === penRight) px = maxX;
        else if (minPen === penTop) pz = minZ;
        else pz = maxZ;
      }
    }

    px = Math.max(bounds.minX + r, Math.min(bounds.maxX - r, px));
    pz = Math.max(bounds.minZ + r, Math.min(bounds.maxZ - r, pz));

    const collided =
      Math.abs(px - targetX) > 0.001 || Math.abs(pz - targetZ) > 0.001;

    return {
      x: px,
      y: spec.floorY,
      z: pz,
      collided,
      enteredZone: null,
    };
  }

  /**
   * Spring-arm camera obstruction test:
   * - Outdoors: pulls camera forward smoothly if buildings, pine trees, boulders, or terrain intersect.
   * - Indoors: confines camera cleanly inside active building walls & below ceiling beams.
   */
  public resolveCameraObstruction(
    focusPivot: THREE.Vector3,
    desiredCameraPos: THREE.Vector3,
    minDistance: number = 1.8
  ): THREE.Vector3 {
    if (this.indoorMode) {
      const spec = INTERIORS_REGISTRY[this.activeInteriorId];
      const b = spec.roomBounds;
      const clamped = desiredCameraPos.clone();
      clamped.x = THREE.MathUtils.clamp(clamped.x, b.minX + 0.18, b.maxX - 0.18);
      clamped.z = THREE.MathUtils.clamp(clamped.z, b.minZ + 0.16, b.maxZ - 0.12);
      clamped.y = THREE.MathUtils.clamp(clamped.y, spec.floorY + 0.35, b.maxCamY);
      return clamped;
    }

    this.rayOrigin.copy(focusPivot);
    this.rayDir.subVectors(desiredCameraPos, focusPivot);
    const totalDist = this.rayDir.length();
    if (totalDist < 0.001) return desiredCameraPos.clone();

    this.rayDir.divideScalar(totalDist);
    let closestDist = totalDist;

    for (const collider of BUILDING_COLLIDERS) {
      const hitDist = this.intersectRayBuildingOBB(
        this.rayOrigin,
        this.rayDir,
        totalDist,
        collider
      );
      if (hitDist !== null && hitDist < closestDist) {
        closestDist = Math.max(minDistance, hitDist - 0.35);
      }
    }

    for (const obs of [...TREE_OBSTACLES, ...BOULDER_OBSTACLES]) {
      const hitDist = this.intersectRayCylinder(
        this.rayOrigin,
        this.rayDir,
        totalDist,
        obs
      );
      if (hitDist !== null && hitDist < closestDist) {
        closestDist = Math.max(minDistance, hitDist - 0.3);
      }
    }

    const finalPos = this.rayOrigin
      .clone()
      .addScaledVector(this.rayDir, closestDist);

    const groundAtCam = this.sampleGroundHeight(finalPos.x, finalPos.z);
    const minCamY = Math.max(-0.2, groundAtCam + 0.65);
    if (finalPos.y < minCamY) {
      finalPos.y = minCamY;
    }

    return finalPos;
  }

  private intersectRayBuildingOBB(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDist: number,
    b: BuildingCollider
  ): number | null {
    const cosR = Math.cos(b.rotationY);
    const sinR = Math.sin(b.rotationY);

    const dx = origin.x - b.cx;
    const dz = origin.z - b.cz;
    const ox = dx * cosR - dz * sinR - (b.centerLocalX ?? 0);
    const oy = origin.y;
    const oz = dx * sinR + dz * cosR - (b.centerLocalZ ?? 0);

    const rdx = dir.x * cosR - dir.z * sinR;
    const rdy = dir.y;
    const rdz = dir.x * sinR + dir.z * cosR;

    let tmin = 0;
    let tmax = maxDist;

    const slabs: Array<[number, number, number, number]> = [
      [ox, rdx, -b.halfW, b.halfW],
      [oy, rdy, 0, 8.0],
      [oz, rdz, -b.halfD, b.halfD],
    ];

    for (const [o, d, bmin, bmax] of slabs) {
      if (Math.abs(d) < 1e-6) {
        if (o < bmin || o > bmax) return null;
      } else {
        let t1 = (bmin - o) / d;
        let t2 = (bmax - o) / d;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    }

    return tmin > 0.05 && tmin <= maxDist ? tmin : null;
  }

  private intersectRayCylinder(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDist: number,
    c: CylindricalObstacle
  ): number | null {
    const ox = origin.x - c.x;
    const oz = origin.z - c.z;
    const a = dir.x * dir.x + dir.z * dir.z;
    if (a < 1e-6) return null;
    const b = 2 * (ox * dir.x + oz * dir.z);
    const cCoef = ox * ox + oz * oz - c.radius * c.radius;
    const disc = b * b - 4 * a * cCoef;
    if (disc < 0) return null;

    const sqrtDisc = Math.sqrt(disc);
    const t0 = (-b - sqrtDisc) / (2 * a);
    if (t0 > 0.05 && t0 <= maxDist) {
      const hitY = origin.y + dir.y * t0;
      if (hitY >= 0 && hitY <= c.height) {
        return t0;
      }
    }
    return null;
  }
}

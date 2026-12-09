import * as THREE from 'three';

export interface DoorPivotBinding {
  object: THREE.Object3D;
  openAngle: number;
  closedAngle: number;
}

const forcedOpenUntil = new Map<string, number>();

export function triggerDoorSwing(doorId: string, durationMs: number = 1400): void {
  forcedOpenUntil.set(doorId, performance.now() + durationMs);
}

export function isDoorForcedOpen(doorId: string): boolean {
  const until = forcedOpenUntil.get(doorId);
  if (!until) return false;
  if (performance.now() > until) {
    forcedOpenUntil.delete(doorId);
    return false;
  }
  return true;
}

/**
 * Discovers glTF *_HingePivot nodes inside a loaded door model and smoothly
 * interpolates them between closed (0) and open (+93 deg / -93 deg inward).
 */
export class DoorAnimationController {
  private readonly pivots: DoorPivotBinding[] = [];
  private currentT = 0;

  constructor(doorRoot: THREE.Object3D) {
    doorRoot.traverse((child) => {
      if (child.name.includes('HingePivot')) {
        const isRightLeaf = child.name.includes('_R_');
        // Positive Y rotation swings left/single doors inward (-Z in local space);
        // Negative Y rotation swings right-hinged double doors inward.
        const openAngle = isRightLeaf ? -1.58 : 1.62;
        this.pivots.push({
          object: child,
          closedAngle: child.rotation.y,
          openAngle: child.rotation.y + openAngle,
        });
      }
    });
  }

  public hasPivots(): boolean {
    return this.pivots.length > 0;
  }

  public update(delta: number, shouldOpen: boolean): void {
    const dt = Math.min(delta, 0.05);
    const targetT = shouldOpen ? 1 : 0;
    const speed = shouldOpen ? 6.5 : 4.2;
    this.currentT = THREE.MathUtils.lerp(this.currentT, targetT, Math.min(1, dt * speed));

    for (const pivot of this.pivots) {
      pivot.object.rotation.y = THREE.MathUtils.lerp(
        pivot.closedAngle,
        pivot.openAngle,
        this.currentT
      );
    }
  }
}

import { useSpatialStore } from '../../store/useSpatialStore';
import { livePlayerState } from '../state/LivePlayerState';
import { sampleWorldHeight } from '../../engine/worldTerrainSampler';
import { triggerDoorSwing } from './DoorAnimationController';
import {
  EnterableBuildingId,
  INTERIORS_REGISTRY,
  isEnterableBuilding,
} from '../data/interiorsRegistry';
import { VillageZoneId } from '../../types';

export interface TeleportInstruction {
  x: number;
  y: number;
  z: number;
  yaw: number;
  cameraYaw: number;
  cameraPitch: number;
}

interface ExteriorCheckpoint {
  x: number;
  y: number;
  z: number;
  yaw: number;
  cameraYaw: number;
}

type TransitionListener = (opacity: number, isTransitioning: boolean) => void;

/**
 * Coordinates physical hinged-door opening animations, camera/player state saving,
 * fade-to-dark transitions, and seamless switching between Village Exterior and
 * all 5 playable 3D Interiors.
 */
class SceneTransitionManager {
  private isTransitioning = false;
  private fadeOpacity = 0;
  private activeBuildingId: EnterableBuildingId = 'stave';
  private checkpoint: ExteriorCheckpoint = {
    x: INTERIORS_REGISTRY.stave.exteriorReturn.x,
    y: 0.25,
    z: INTERIORS_REGISTRY.stave.exteriorReturn.z,
    yaw: INTERIORS_REGISTRY.stave.exteriorReturn.yaw,
    cameraYaw: INTERIORS_REGISTRY.stave.exteriorReturn.cameraYaw,
  };
  private pendingAvatarTeleport: TeleportInstruction | null = null;
  private pendingCameraTeleport: TeleportInstruction | null = null;
  private listeners = new Set<TransitionListener>();

  public subscribe(listener: TransitionListener): () => void {
    this.listeners.add(listener);
    listener(this.fadeOpacity, this.isTransitioning);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const cb of this.listeners) {
      cb(this.fadeOpacity, this.isTransitioning);
    }
  }

  public isBusy(): boolean {
    return this.isTransitioning;
  }

  public consumeAvatarTeleport(): TeleportInstruction | null {
    const next = this.pendingAvatarTeleport;
    this.pendingAvatarTeleport = null;
    return next;
  }

  public consumeCameraTeleport(): TeleportInstruction | null {
    const next = this.pendingCameraTeleport;
    this.pendingCameraTeleport = null;
    return next;
  }

  public enterInterior(interiorId: VillageZoneId): void {
    if (this.isTransitioning) return;
    if (!isEnterableBuilding(interiorId)) return;

    const spec = INTERIORS_REGISTRY[interiorId];
    this.activeBuildingId = interiorId;
    this.isTransitioning = true;
    this.emit();

    const ret = spec.exteriorReturn;
    this.checkpoint = {
      x: ret.x,
      y: sampleWorldHeight(ret.x, ret.z),
      z: ret.z,
      yaw: ret.yaw,
      cameraYaw: ret.cameraYaw,
    };

    triggerDoorSwing(interiorId, 1600);
    livePlayerState.isMoving = true;

    window.setTimeout(() => {
      this.fadeOpacity = 1;
      this.emit();
    }, 360);

    window.setTimeout(() => {
      const enterYaw = Math.PI;
      const enterCamYaw = 0.0;
      const startPos = { x: 0, y: spec.floorY, z: spec.spawnZ };
      const instr: TeleportInstruction = {
        ...startPos,
        yaw: enterYaw,
        cameraYaw: enterCamYaw,
        cameraPitch: 0.16,
      };
      this.pendingAvatarTeleport = instr;
      this.pendingCameraTeleport = instr;

      livePlayerState.position.set(startPos.x, startPos.y, startPos.z);
      livePlayerState.yaw = enterYaw;
      livePlayerState.cameraYaw = enterCamYaw;
      livePlayerState.cameraPitch = 0.16;
      livePlayerState.isMoving = false;

      const store = useSpatialStore.getState();
      store.setIndoorState(true, interiorId);
      store.clearEnteredZone();
      store.setAvatarTransform(startPos, enterYaw, false, null, false, 'idle');
    }, 680);

    window.setTimeout(() => {
      this.fadeOpacity = 0;
      this.isTransitioning = false;
      this.emit();
    }, 820);
  }

  public exitInterior(): void {
    if (this.isTransitioning) return;

    this.isTransitioning = true;
    this.emit();

    const returnDoorId = this.activeBuildingId;
    triggerDoorSwing(`${returnDoorId}-interior`, 1400);

    window.setTimeout(() => {
      this.fadeOpacity = 1;
      this.emit();
    }, 320);

    window.setTimeout(() => {
      const cp = this.checkpoint;
      const instr: TeleportInstruction = {
        x: cp.x,
        y: cp.y,
        z: cp.z,
        yaw: cp.yaw,
        cameraYaw: cp.cameraYaw,
        cameraPitch: 0.22,
      };
      this.pendingAvatarTeleport = instr;
      this.pendingCameraTeleport = instr;

      livePlayerState.position.set(cp.x, cp.y, cp.z);
      livePlayerState.yaw = cp.yaw;
      livePlayerState.cameraYaw = cp.cameraYaw;
      livePlayerState.cameraPitch = 0.22;
      livePlayerState.isMoving = false;

      const store = useSpatialStore.getState();
      store.setIndoorState(false, null);
      store.setAvatarTransform(
        { x: cp.x, y: cp.y, z: cp.z },
        cp.yaw,
        false,
        null,
        false,
        'idle'
      );
      triggerDoorSwing(returnDoorId, 1000);
    }, 640);

    window.setTimeout(() => {
      this.fadeOpacity = 0;
      this.isTransitioning = false;
      this.emit();
    }, 780);
  }
}

export const sceneTransitionManager = new SceneTransitionManager();

import { create } from 'zustand';
import {
  CameraPerspective,
  CameraPreset,
  SpatialCoordinate3D,
  TimeOfDay,
  VillageZoneId,
} from '../types';

interface SpatialState {
  cameraPreset: CameraPreset;
  cameraPerspective: CameraPerspective;
  timeOfDay: TimeOfDay;
  activeCameraTarget: SpatialCoordinate3D | null;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  hoveredEdgeId: string | null;
  isDetailDrawerOpen: boolean;
  isCaptureModalOpen: boolean;
  isBlueprintOpen: boolean;
  isFlyingToTarget: boolean;
  showAllLabels: boolean;
  pendingDroppedFile: File | null;
  avatarPosition: SpatialCoordinate3D;
  avatarYaw: number;
  isAvatarWalking: boolean;
  isAvatarRunning: boolean;
  avatarLocomotion: 'idle' | 'walk' | 'run' | 'jump' | 'fall';
  isPointerLocked: boolean;
  isIndoor: boolean;
  activeInteriorId: VillageZoneId | null;
  enteredZone: VillageZoneId | null;
  isOnBoat: boolean;
  nearBoat: boolean;

  setCameraPreset: (preset: CameraPreset) => void;
  setCameraPerspective: (perspective: CameraPerspective) => void;
  toggleCameraPerspective: () => void;
  setIndoorState: (isIndoor: boolean, interiorId?: VillageZoneId | null) => void;
  setOnBoat: (onBoat: boolean) => void;
  setNearBoat: (nearBoat: boolean) => void;
  setTimeOfDay: (mode: TimeOfDay) => void;
  toggleTimeOfDay: () => void;
  flyToNode: (nodeId: string, position: SpatialCoordinate3D) => void;
  stopFlying: () => void;
  resetView: () => void;
  setHoveredNode: (nodeId: string | null) => void;
  setHoveredEdge: (edgeId: string | null) => void;
  closeDetailDrawer: () => void;
  openCaptureModal: (droppedFile?: File) => void;
  closeCaptureModal: () => void;
  openBlueprint: () => void;
  closeBlueprint: () => void;
  toggleShowAllLabels: () => void;
  clearPendingDroppedFile: () => void;
  setPointerLocked: (locked: boolean) => void;
  setAvatarTransform: (
    pos: SpatialCoordinate3D,
    yaw: number,
    walking: boolean,
    enteredZone: VillageZoneId | null,
    running?: boolean,
    locomotion?: 'idle' | 'walk' | 'run' | 'jump' | 'fall'
  ) => void;
  clearEnteredZone: () => void;
}

export const useSpatialStore = create<SpatialState>((set) => ({
  cameraPreset: 'walk',
  cameraPerspective: 'third_person',
  timeOfDay: 'night',
  activeCameraTarget: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  hoveredEdgeId: null,
  isDetailDrawerOpen: false,
  isCaptureModalOpen: false,
  isBlueprintOpen: false,
  isFlyingToTarget: true,
  showAllLabels: false,
  pendingDroppedFile: null,
  avatarPosition: { x: 0, y: 0, z: 0.5 },
  avatarYaw: Math.PI,
  isAvatarWalking: false,
  isAvatarRunning: false,
  avatarLocomotion: 'idle',
  isPointerLocked: false,
  isIndoor: false,
  activeInteriorId: null,
  enteredZone: null,
  isOnBoat: false,
  nearBoat: false,

  setCameraPreset: (preset) =>
    set((state) => ({
      cameraPreset: preset,
      isFlyingToTarget: true,
      ...(preset !== 'walk' ? { isIndoor: false, activeInteriorId: null, isOnBoat: false } : {}),
      ...(preset !== 'focused'
        ? { selectedNodeId: null, isDetailDrawerOpen: false, activeCameraTarget: null }
        : { activeCameraTarget: state.activeCameraTarget }),
    })),

  setCameraPerspective: (perspective) => set({ cameraPerspective: perspective }),
  toggleCameraPerspective: () =>
    set((state) => ({
      cameraPerspective:
        state.cameraPerspective === 'third_person' ? 'first_person' : 'third_person',
    })),
  setIndoorState: (isIndoor, interiorId = null) =>
    set({ isIndoor, activeInteriorId: interiorId, ...(isIndoor ? { isOnBoat: false } : {}) }),
  setOnBoat: (isOnBoat) => set({ isOnBoat }),
  setNearBoat: (nearBoat) => set({ nearBoat }),

  setTimeOfDay: (mode) => set({ timeOfDay: mode }),
  toggleTimeOfDay: () =>
    set((state) => ({ timeOfDay: state.timeOfDay === 'night' ? 'morning' : 'night' })),

  flyToNode: (nodeId, position) =>
    set({
      cameraPreset: 'focused',
      selectedNodeId: nodeId,
      activeCameraTarget: position,
      isDetailDrawerOpen: true,
      isFlyingToTarget: true,
    }),

  stopFlying: () => set({ isFlyingToTarget: false }),

  resetView: () =>
    set((state) => ({
      selectedNodeId: null,
      activeCameraTarget: null,
      isDetailDrawerOpen: false,
      isFlyingToTarget: false,
      cameraPreset: state.cameraPreset === 'walk' ? 'walk' : 'village',
    })),

  setHoveredNode: (nodeId) => set({ hoveredNodeId: nodeId }),
  setHoveredEdge: (edgeId) => set({ hoveredEdgeId: edgeId }),

  closeDetailDrawer: () =>
    set({
      isDetailDrawerOpen: false,
      selectedNodeId: null,
      activeCameraTarget: null,
      isFlyingToTarget: false,
      cameraPreset: 'village',
    }),

  openCaptureModal: (droppedFile) =>
    set({
      isCaptureModalOpen: true,
      pendingDroppedFile: droppedFile ?? null,
    }),

  closeCaptureModal: () =>
    set({
      isCaptureModalOpen: false,
      pendingDroppedFile: null,
    }),

  openBlueprint: () => set({ isBlueprintOpen: true }),
  closeBlueprint: () => set({ isBlueprintOpen: false }),
  toggleShowAllLabels: () => set((state) => ({ showAllLabels: !state.showAllLabels })),
  clearPendingDroppedFile: () => set({ pendingDroppedFile: null }),
  setPointerLocked: (locked) => set({ isPointerLocked: locked }),
  setAvatarTransform: (pos, yaw, walking, enteredZone, running = false, locomotion = 'idle') =>
    set({
      avatarPosition: pos,
      avatarYaw: yaw,
      isAvatarWalking: walking,
      isAvatarRunning: running,
      avatarLocomotion: locomotion,
      enteredZone,
    }),
  clearEnteredZone: () => set({ enteredZone: null }),
}));

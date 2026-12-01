import { create } from 'zustand';
import { CameraPreset, SpatialCoordinate3D, TimeOfDay, VillageZoneId } from '../types';

interface SpatialState {
  cameraPreset: CameraPreset;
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
  enteredZone: VillageZoneId | null;

  setCameraPreset: (preset: CameraPreset) => void;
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
  setAvatarTransform: (
    pos: SpatialCoordinate3D,
    yaw: number,
    walking: boolean,
    enteredZone: VillageZoneId | null
  ) => void;
  clearEnteredZone: () => void;
}

export const useSpatialStore = create<SpatialState>((set) => ({
  cameraPreset: 'village',
  timeOfDay: 'night',
  activeCameraTarget: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  hoveredEdgeId: null,
  isDetailDrawerOpen: false,
  isCaptureModalOpen: false,
  isBlueprintOpen: false,
  isFlyingToTarget: false,
  showAllLabels: false,
  pendingDroppedFile: null,
  avatarPosition: { x: 1.5, y: 0, z: 6.5 },
  avatarYaw: Math.PI,
  isAvatarWalking: false,
  enteredZone: null,

  setCameraPreset: (preset) =>
    set((state) => ({
      cameraPreset: preset,
      isFlyingToTarget: true,
      ...(preset !== 'focused'
        ? { selectedNodeId: null, isDetailDrawerOpen: false, activeCameraTarget: null }
        : { activeCameraTarget: state.activeCameraTarget }),
    })),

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
    set({
      selectedNodeId: null,
      activeCameraTarget: null,
      isDetailDrawerOpen: false,
      isFlyingToTarget: false,
      cameraPreset: 'village',
    }),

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
  setAvatarTransform: (pos, yaw, walking, enteredZone) =>
    set({ avatarPosition: pos, avatarYaw: yaw, isAvatarWalking: walking, enteredZone }),
  clearEnteredZone: () => set({ enteredZone: null }),
}));

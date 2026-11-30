import { create } from 'zustand';
import { SpatialCoordinate3D } from '../types';

interface SpatialState {
  navigationMode: 'first-person' | 'celestial-orbit';
  activeCameraTarget: SpatialCoordinate3D | null;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  isDetailDrawerOpen: boolean;
  isCaptureModalOpen: boolean;
  isFlyingToTarget: boolean;

  setNavigationMode: (mode: 'first-person' | 'celestial-orbit') => void;
  flyToNode: (nodeId: string, position: SpatialCoordinate3D) => void;
  stopFlying: () => void;
  resetView: () => void;
  setHoveredNode: (nodeId: string | null) => void;
  closeDetailDrawer: () => void;
  openCaptureModal: () => void;
  closeCaptureModal: () => void;
}

export const useSpatialStore = create<SpatialState>((set) => ({
  navigationMode: 'celestial-orbit',
  activeCameraTarget: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  isDetailDrawerOpen: false,
  isCaptureModalOpen: false,
  isFlyingToTarget: false,

  setNavigationMode: (mode) => set({ navigationMode: mode }),
  flyToNode: (nodeId, position) =>
    set({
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
    }),
  setHoveredNode: (nodeId) => set({ hoveredNodeId: nodeId }),
  closeDetailDrawer: () =>
    set({
      isDetailDrawerOpen: false,
      selectedNodeId: null,
      activeCameraTarget: null,
      isFlyingToTarget: false,
    }),
  openCaptureModal: () => set({ isCaptureModalOpen: true }),
  closeCaptureModal: () => set({ isCaptureModalOpen: false }),
}));

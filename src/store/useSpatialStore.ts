import { create } from 'zustand';
import { SpatialCoordinate3D } from '../types';

interface SpatialState {
  navigationMode: 'first-person' | 'celestial-orbit';
  activeCameraTarget: SpatialCoordinate3D | null;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  isDetailDrawerOpen: boolean;

  setNavigationMode: (mode: 'first-person' | 'celestial-orbit') => void;
  flyToNode: (nodeId: string, position: SpatialCoordinate3D) => void;
  setHoveredNode: (nodeId: string | null) => void;
  closeDetailDrawer: () => void;
}

export const useSpatialStore = create<SpatialState>((set) => ({
  navigationMode: 'celestial-orbit',
  activeCameraTarget: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  isDetailDrawerOpen: false,

  setNavigationMode: (mode) => set({ navigationMode: mode }),
  flyToNode: (nodeId, position) => set({
    selectedNodeId: nodeId,
    activeCameraTarget: position,
    isDetailDrawerOpen: true,
  }),
  setHoveredNode: (nodeId) => set({ hoveredNodeId: nodeId }),
  closeDetailDrawer: () => set({ isDetailDrawerOpen: false, selectedNodeId: null }),
}));

export type CategoryType = 'ideas' | 'reflections' | 'conversations' | 'knowledge';

export type SourceType = 'notes' | 'email' | 'transcript' | 'bookmark' | 'manual';

export interface SpatialCoordinate3D {
  x: number;
  y: number;
  z: number;
}

export interface MnemosNode {
  id: string;
  title: string;
  summary: string;
  rawContent: string;
  category: CategoryType;
  tags: string[];
  sourceType: SourceType;
  sourceUri?: string;
  
  // 3D Spatial Attributes
  position: SpatialCoordinate3D;
  targetPosition: SpatialCoordinate3D;
  velocity: SpatialCoordinate3D;
  radius: number;
  colorHex: string;
  
  // Semantic Vector Metadata
  embedding?: number[];
  clusterId?: string;
  
  createdAt: number;
  updatedAt: number;
}

export interface MnemosEdge {
  id: string;
  sourceId: string;
  targetId: string;
  similarityWeight: number; // 0.0 to 1.0
  pulsePhase: number;       // 0.0 to 1.0
  isActive: boolean;
}

export interface SpatialAnchor {
  id: string;
  name: string;
  description: string;
  roomZone: 'desk' | 'bookshelf' | 'lounge' | 'skylight';
  position: SpatialCoordinate3D;
  associatedNodeIds: string[];
}

export type CategoryType = 'ideas' | 'reflections' | 'conversations' | 'knowledge';

export type SourceType = 'notes' | 'email' | 'transcript' | 'bookmark' | 'pdf' | 'markdown' | 'manual';

export type CameraPreset = 'village' | 'walk' | 'sky' | 'focused';

export type CameraPerspective = 'third_person' | 'first_person';

export type TimeOfDay = 'morning' | 'night';

export type VillageZoneId = 'stave' | 'ideas' | 'conversations' | 'knowledge' | 'reflections' | 'dock';

export type NodeImportanceTier = 'landmark' | 'core' | 'satellite';

export interface SpatialCoordinate3D {
  x: number;
  y: number;
  z: number;
}

export interface FileMetadata {
  fileName: string;
  fileSize: number; // bytes
  pageCount?: number;
  mimeType: string;
}

export interface MnemosNode {
  id: string;
  title: string;
  summary: string;
  rawContent: string;
  category: CategoryType;
  tags: string[];
  wikiLinks?: string[];
  sourceType: SourceType;
  sourceUri?: string;
  fileMetadata?: FileMetadata;

  // 3D Spatial Attributes
  position: SpatialCoordinate3D;
  targetPosition: SpatialCoordinate3D;
  velocity: SpatialCoordinate3D;
  radius: number;
  colorHex: string;
  tier?: NodeImportanceTier;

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
  reason?: string;
}

export interface SpatialAnchor {
  id: string;
  name: string;
  description: string;
  roomZone: 'stave-hall' | 'forge' | 'library' | 'mead-hall' | 'cliffside' | 'dock';
  position: SpatialCoordinate3D;
  associatedNodeIds: string[];
}

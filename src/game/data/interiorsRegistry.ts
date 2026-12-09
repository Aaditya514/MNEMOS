import { CategoryType, VillageZoneId } from '../../types';

export type EnterableBuildingId = Exclude<VillageZoneId, 'dock'>;

export interface InteriorBoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type InteriorActionType =
  | 'capture'
  | 'blueprint'
  | 'filter_category'
  | 'sky'
  | 'toggle_time'
  | 'exit';

export interface InteriorInteractable {
  id: string;
  title: string;
  promptLabel: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  action: InteriorActionType;
}

export interface InteriorLightSpec {
  position: [number, number, number];
  color: string;
  intensity: number;
  distance: number;
  flicker?: boolean;
}

export interface InteriorDefinition {
  id: EnterableBuildingId;
  title: string;
  category?: CategoryType;
  interiorUrl: string;
  interactiveUrl: string;
  doorUrl: string;
  floorY: number;
  spawnZ: number;
  roomBounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    maxCamY: number;
  };
  exteriorReturn: {
    x: number;
    z: number;
    yaw: number;
    cameraYaw: number;
  };
  bgColor: string;
  ambientColor: string;
  ambientIntensity: number;
  lights: InteriorLightSpec[];
  furniture: InteriorBoxCollider[];
  interactables: InteriorInteractable[];
}

export const INTERIORS_REGISTRY: Record<EnterableBuildingId, InteriorDefinition> = {
  stave: {
    id: 'stave',
    title: "Traveler's Home",
    interiorUrl: '/models/buildings/traveler-home-interior.glb',
    interactiveUrl: '/models/buildings/traveler-home-interactive.glb',
    doorUrl: '/models/buildings/traveler-home-door.glb',
    floorY: 0.43,
    spawnZ: 1.55,
    roomBounds: { minX: -3.04, maxX: 3.04, minZ: -3.44, maxZ: 3.45, maxCamY: 3.35 },
    exteriorReturn: { x: -22.2, z: -1.65, yaw: 0.5585, cameraYaw: -2.583 },
    bgColor: '#14100d',
    ambientColor: '#ffd8b0',
    ambientIntensity: 0.62,
    lights: [
      { position: [0, 2.95, 0], color: '#ffcf8b', intensity: 4.4, distance: 14 },
      { position: [0, 1.0, -2.7], color: '#ff8c38', intensity: 4.2, distance: 12, flicker: true },
      { position: [2.35, 1.55, -0.4], color: '#fde68a', intensity: 1.6, distance: 6, flicker: true },
    ],
    furniture: [
      { minX: -1.18, maxX: 1.22, minZ: -3.8, maxZ: -2.28 }, // Fireplace Hearth
      { minX: 1.45, maxX: 3.5, minZ: -0.95, maxZ: 0.95 },   // Desk & Chair
      { minX: -2.65, maxX: -1.6, minZ: -0.46, maxZ: 0.24 }, // Storage Chest
      { minX: -3.5, maxX: -1.56, minZ: -2.85, maxZ: -0.58 }, // Bed
      { minX: -3.5, maxX: -2.38, minZ: 1.25, maxZ: 2.86 },  // Bookshelf
    ],
    interactables: [
      {
        id: 'desk-journal',
        title: 'Writing Desk & Open Journal',
        promptLabel: 'Write Note / Open Quick Capture',
        x: 2.15,
        y: 0.43,
        z: 0.0,
        radius: 1.75,
        action: 'capture',
      },
      {
        id: 'storage-chest',
        title: 'Traveler Storage Chest',
        promptLabel: 'Open Knowledge Archive',
        x: -1.95,
        y: 0.43,
        z: -0.1,
        radius: 1.55,
        action: 'blueprint',
      },
      {
        id: 'bookshelf',
        title: 'Nordic Lore Shelf',
        promptLabel: 'Browse Library Notes',
        x: -2.4,
        y: 0.43,
        z: 2.05,
        radius: 1.65,
        action: 'blueprint',
      },
      {
        id: 'wall-map',
        title: 'Vinland Mind Map',
        promptLabel: 'Open Blueprint & Knowledge Graph',
        x: 2.05,
        y: 0.43,
        z: -2.65,
        radius: 1.75,
        action: 'sky',
      },
      {
        id: 'bed',
        title: 'Warm Hearth Bunk',
        promptLabel: 'Rest (Toggle Morning / Night)',
        x: -1.95,
        y: 0.43,
        z: -1.65,
        radius: 1.7,
        action: 'toggle_time',
      },
      {
        id: 'exit-door',
        title: 'Cabin Front Door',
        promptLabel: "Exit Traveler's Home",
        x: 0.0,
        y: 0.43,
        z: 3.1,
        radius: 1.55,
        action: 'exit',
      },
    ],
  },

  ideas: {
    id: 'ideas',
    title: "Blacksmith's Forge",
    category: 'ideas',
    interiorUrl: '/models/buildings/blacksmith-interior.glb',
    interactiveUrl: '/models/buildings/blacksmith-interactive.glb',
    doorUrl: '/models/buildings/blacksmith-door.glb',
    floorY: 0.35,
    spawnZ: 2.25,
    roomBounds: { minX: -3.6, maxX: 3.55, minZ: -4.15, maxZ: 4.15, maxCamY: 4.2 },
    exteriorReturn: { x: 17.6, z: -3.45, yaw: -0.5934, cameraYaw: 2.548 },
    bgColor: '#170f0b',
    ambientColor: '#ffc896',
    ambientIntensity: 0.65,
    lights: [
      { position: [-2.42, 1.85, -2.22], color: '#ff6d1f', intensity: 5.5, distance: 14, flicker: true },
      { position: [-1.15, 2.25, -1.45], color: '#ffb057', intensity: 3.4, distance: 10 },
      { position: [2.25, 2.25, 0.0], color: '#fde68a', intensity: 3.0, distance: 12 },
    ],
    furniture: [
      { minX: -4.1, maxX: -2.0, minZ: -3.2, maxZ: -0.55 },  // Forge Furnace & Bellows
      { minX: -1.6, maxX: -0.68, minZ: -1.98, maxZ: -0.95 }, // Anvil & Stump
      { minX: -1.72, maxX: -0.98, minZ: -0.42, maxZ: 0.72 }, // Quench Trough
      { minX: 1.15, maxX: 3.8, minZ: -4.3, maxZ: -3.05 },    // Idea Archive Rack
      { minX: 2.0, maxX: 3.8, minZ: -1.12, maxZ: 1.12 },     // Planning Workbench
      { minX: 1.75, maxX: 3.8, minZ: 2.58, maxZ: 3.55 },     // Crafting Bench
      { minX: -3.8, maxX: -2.4, minZ: 2.82, maxZ: 3.68 },    // Grindstone
    ],
    interactables: [
      {
        id: 'anvil',
        title: 'Master Anvil',
        promptLabel: 'Forge New Idea (Capture)',
        x: -1.1,
        y: 0.35,
        z: -1.4,
        radius: 1.85,
        action: 'capture',
      },
      {
        id: 'planning-bench',
        title: 'Planning Workbench',
        promptLabel: 'Isolate Ideas Category',
        x: 2.4,
        y: 0.35,
        z: 0.0,
        radius: 1.85,
        action: 'filter_category',
      },
      {
        id: 'forge-hearth',
        title: 'Blazing Forge',
        promptLabel: 'Open Knowledge Blueprint',
        x: -2.4,
        y: 0.35,
        z: -2.0,
        radius: 1.9,
        action: 'blueprint',
      },
      {
        id: 'exit-door',
        title: 'Forge Double Doors',
        promptLabel: "Exit Blacksmith's Forge",
        x: 0.0,
        y: 0.35,
        z: 3.85,
        radius: 1.65,
        action: 'exit',
      },
    ],
  },

  conversations: {
    id: 'conversations',
    title: 'Mead Longhouse',
    category: 'conversations',
    interiorUrl: '/models/buildings/longhouse-interior.glb',
    interactiveUrl: '/models/buildings/longhouse-interactive.glb',
    doorUrl: '/models/buildings/longhouse-door.glb',
    floorY: 0.54,
    spawnZ: 4.95,
    roomBounds: { minX: -5.0, maxX: 5.0, minZ: -7.5, maxZ: 7.55, maxCamY: 5.5 },
    exteriorReturn: { x: 0.0, z: -13.6, yaw: 0.0, cameraYaw: Math.PI },
    bgColor: '#16100c',
    ambientColor: '#ffdcb8',
    ambientIntensity: 0.65,
    lights: [
      { position: [0, 1.65, -6.2], color: '#ff8a2e', intensity: 6.2, distance: 18, flicker: true },
      { position: [0, 4.1, -2.45], color: '#ffd28e', intensity: 4.5, distance: 16 },
      { position: [0, 4.1, 2.25], color: '#ffd28e', intensity: 4.5, distance: 16 },
      { position: [3.75, 2.25, -4.55], color: '#fbbf24', intensity: 2.4, distance: 10 },
    ],
    furniture: [
      { minX: -2.05, maxX: 2.05, minZ: -7.8, maxZ: -5.5 }, // Grand Hearth
      { minX: -2.75, maxX: 2.75, minZ: -3.72, maxZ: 4.52 }, // Long Banquet Table
      { minX: -5.2, maxX: -3.95, minZ: -6.38, maxZ: -4.12 }, // Chronicles Archive
      { minX: -5.2, maxX: -3.45, minZ: -0.98, maxZ: 1.58 },  // Meeting Booth
      { minX: 3.52, maxX: 5.2, minZ: -5.92, maxZ: -4.38 },   // High Table Journal
      { minX: 3.35, maxX: 5.2, minZ: 3.08, maxZ: 5.42 },     // Bard Notes Corner
    ],
    interactables: [
      {
        id: 'high-table-journal',
        title: 'High Table Journal',
        promptLabel: 'Record Conversation / Note',
        x: 4.1,
        y: 0.54,
        z: -5.1,
        radius: 1.9,
        action: 'capture',
      },
      {
        id: 'meeting-booth',
        title: 'Council Meeting Booth',
        promptLabel: 'Isolate Conversations',
        x: -3.8,
        y: 0.54,
        z: 0.3,
        radius: 1.95,
        action: 'filter_category',
      },
      {
        id: 'chronicles',
        title: 'Hall Chronicles',
        promptLabel: 'Open Knowledge Blueprint',
        x: -4.1,
        y: 0.54,
        z: -5.1,
        radius: 1.95,
        action: 'blueprint',
      },
      {
        id: 'notes-corner',
        title: "Bard's Corner",
        promptLabel: 'Rest (Toggle Morning / Night)',
        x: 4.0,
        y: 0.54,
        z: 4.2,
        radius: 1.9,
        action: 'toggle_time',
      },
      {
        id: 'exit-door',
        title: 'Longhouse Portal',
        promptLabel: 'Exit Mead Longhouse',
        x: 0.0,
        y: 0.54,
        z: 7.25,
        radius: 1.8,
        action: 'exit',
      },
    ],
  },

  reflections: {
    id: 'reflections',
    title: 'Runestone Sanctuary',
    category: 'reflections',
    interiorUrl: '/models/buildings/sanctuary-interior.glb',
    interactiveUrl: '/models/buildings/sanctuary-interactive.glb',
    doorUrl: '/models/buildings/sanctuary-door.glb',
    floorY: 0.43,
    spawnZ: 1.75,
    roomBounds: { minX: -3.5, maxX: 3.5, minZ: -3.6, maxZ: 3.6, maxCamY: 4.0 },
    exteriorReturn: { x: -32.4, z: -19.4, yaw: 0.6632, cameraYaw: -2.478 },
    bgColor: '#10141c',
    ambientColor: '#dbeafe',
    ambientIntensity: 0.68,
    lights: [
      { position: [0, 4.5, -0.25], color: '#bfdbfe', intensity: 4.0, distance: 14 },
      { position: [2.75, 1.2, -1.65], color: '#fb923c', intensity: 3.4, distance: 10, flicker: true },
      { position: [-2.05, 1.3, -0.95], color: '#fde68a', intensity: 1.8, distance: 7, flicker: true },
    ],
    furniture: [
      { minX: -0.9, maxX: 0.9, minZ: -2.85, maxZ: -1.25 },  // Reflection Desk & Chair
      { minX: 2.75, maxX: 3.8, minZ: -2.38, maxZ: -0.92 },  // Calm Hearth
      { minX: 2.88, maxX: 3.8, minZ: -0.55, maxZ: 1.05 },   // Memory Cabinet
      { minX: -3.8, maxX: -1.45, minZ: -2.12, maxZ: 0.02 }, // Meditation Corner
      { minX: -2.25, maxX: -1.48, minZ: 1.72, maxZ: 2.38 }, // Journal Lectern
      { minX: -3.8, maxX: -2.95, minZ: 1.75, maxZ: 3.18 },  // Growth Shelf
    ],
    interactables: [
      {
        id: 'reflection-desk',
        title: 'Reflection Desk',
        promptLabel: 'Write Reflection (Capture)',
        x: 0.0,
        y: 0.43,
        z: -2.0,
        radius: 1.85,
        action: 'capture',
      },
      {
        id: 'lectern',
        title: 'Sanctuary Lectern',
        promptLabel: 'Isolate Reflections',
        x: -1.85,
        y: 0.43,
        z: 2.05,
        radius: 1.7,
        action: 'filter_category',
      },
      {
        id: 'memory-cabinet',
        title: 'Memory Cabinet',
        promptLabel: 'Open Knowledge Blueprint',
        x: 3.05,
        y: 0.43,
        z: 0.25,
        radius: 1.7,
        action: 'blueprint',
      },
      {
        id: 'meditation',
        title: 'Meditation Hearth',
        promptLabel: 'Meditate (Toggle Morning / Night)',
        x: -2.3,
        y: 0.43,
        z: -1.0,
        radius: 1.8,
        action: 'toggle_time',
      },
      {
        id: 'exit-door',
        title: 'Sanctuary Door',
        promptLabel: 'Exit Runestone Sanctuary',
        x: 0.0,
        y: 0.43,
        z: 3.35,
        radius: 1.6,
        action: 'exit',
      },
    ],
  },

  knowledge: {
    id: 'knowledge',
    title: "Elder's Library",
    category: 'knowledge',
    interiorUrl: '/models/buildings/elder-library-interior.glb',
    interactiveUrl: '/models/buildings/elder-library-interactive.glb',
    doorUrl: '/models/buildings/elder-library-door.glb',
    floorY: 0.48,
    spawnZ: 3.65,
    roomBounds: { minX: -5.35, maxX: 5.35, minZ: -5.75, maxZ: 5.75, maxCamY: 6.2 },
    exteriorReturn: { x: 26.7, z: -20.7, yaw: -0.6283, cameraYaw: 2.513 },
    bgColor: '#121318',
    ambientColor: '#fef3c7',
    ambientIntensity: 0.68,
    lights: [
      { position: [0, 5.45, 0], color: '#fde68a', intensity: 5.8, distance: 18 },
      { position: [0, 8.8, 0], color: '#bae6fd', intensity: 3.8, distance: 18 },
      { position: [-2.05, 2.05, 3.15], color: '#fed7aa', intensity: 2.4, distance: 9 },
      { position: [2.05, 2.05, 3.15], color: '#fed7aa', intensity: 2.4, distance: 9 },
    ],
    furniture: [
      { minX: -1.08, maxX: 1.08, minZ: -0.75, maxZ: 1.45 },  // Central Knowledge Desk
      { minX: -2.82, maxX: -1.28, minZ: 2.65, maxZ: 3.65 },  // West Reading Study
      { minX: 1.28, maxX: 2.82, minZ: 2.65, maxZ: 3.65 },    // East Technical Bench
      { minX: 3.68, maxX: 5.4, minZ: -4.55, maxZ: -3.7 },    // Archive Cabinet
      { minX: -3.45, maxX: -1.18, minZ: -2.58, maxZ: -0.78 }, // West Spiral Stairs
      { minX: 1.18, maxX: 3.45, minZ: -2.14, maxZ: -0.32 },  // East Spiral Stairs
    ],
    interactables: [
      {
        id: 'knowledge-desk',
        title: 'Grand Index Desk',
        promptLabel: 'Upload PDF / Capture Knowledge',
        x: 0.0,
        y: 0.48,
        z: 0.35,
        radius: 2.0,
        action: 'capture',
      },
      {
        id: 'reading-study',
        title: 'West Reading Desk',
        promptLabel: 'Isolate Knowledge Base',
        x: -2.05,
        y: 0.48,
        z: 3.15,
        radius: 1.75,
        action: 'filter_category',
      },
      {
        id: 'tech-bench',
        title: 'Technical Archives Bench',
        promptLabel: 'Open Knowledge Blueprint',
        x: 2.05,
        y: 0.48,
        z: 3.15,
        radius: 1.75,
        action: 'blueprint',
      },
      {
        id: 'archive-cabinet',
        title: 'Celestial Observatory Cabinet',
        promptLabel: 'View Knowledge Sky Graph',
        x: 4.4,
        y: 0.48,
        z: -4.1,
        radius: 1.9,
        action: 'sky',
      },
      {
        id: 'exit-door',
        title: 'Library Grand Doors',
        promptLabel: "Exit Elder's Library",
        x: 0.0,
        y: 0.48,
        z: 5.45,
        radius: 1.75,
        action: 'exit',
      },
    ],
  },
};

export function isEnterableBuilding(zoneId: VillageZoneId | null): zoneId is EnterableBuildingId {
  return zoneId !== null && zoneId !== 'dock' && zoneId in INTERIORS_REGISTRY;
}

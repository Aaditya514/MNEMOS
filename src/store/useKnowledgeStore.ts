import { create } from 'zustand';
import { MnemosNode, MnemosEdge, CategoryType } from '../types';
import { CATEGORY_COLORS, calculateCelestialPosition } from '../engine/coordinates';

// Initial sample mock data for Sprint 1 foundation
const INITIAL_NODES: MnemosNode[] = [
  {
    id: 'node-1',
    title: 'Visual Memory Palace Architecture',
    summary: 'Combining 3D spatial cognition with semantic vector constellations.',
    rawContent: 'Human memory works best spatially (the Method of Loci). Flat 2D folder structures cause cognitive fatigue.',
    category: 'ideas',
    tags: ['spatial-computing', 'threejs', 'memory'],
    sourceType: 'notes',
    position: calculateCelestialPosition('ideas', 0, 3),
    targetPosition: calculateCelestialPosition('ideas', 0, 3),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.2,
    colorHex: CATEGORY_COLORS.ideas,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'node-2',
    title: 'Daily Reflection: Flow State in 3D',
    summary: 'Reflecting on how spatial visualizers reduce anxiety during deep work.',
    rawContent: 'When thoughts are anchored in a virtual sky, the mind feels less cluttered. Ambient lighting is key.',
    category: 'reflections',
    tags: ['mindfulness', 'focus', 'creativity'],
    sourceType: 'notes',
    position: calculateCelestialPosition('reflections', 0, 3),
    targetPosition: calculateCelestialPosition('reflections', 0, 3),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.0,
    colorHex: CATEGORY_COLORS.reflections,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: 'node-3',
    title: 'Sync Briefing: Gemini Vector Ingestion',
    summary: 'Meeting transcript analyzing text-embedding-004 vs alternative models.',
    rawContent: 'Gemini embeddings provide 768 dimensions with industry-leading MTEB scores and 1M+ token context.',
    category: 'conversations',
    tags: ['meeting-transcript', 'ai', 'gemini'],
    sourceType: 'transcript',
    position: calculateCelestialPosition('conversations', 0, 3),
    targetPosition: calculateCelestialPosition('conversations', 0, 3),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.1,
    colorHex: CATEGORY_COLORS.conversations,
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now() - 172800000,
  },
  {
    id: 'node-4',
    title: 'Three.js InstancedMesh Performance Guide',
    summary: 'Technical reference on single draw calls for 10,000+ glowing nodes.',
    rawContent: 'Always use InstancedMesh over multiple individual meshes to maintain 60 FPS on integrated GPUs.',
    category: 'knowledge',
    tags: ['webgl', 'threejs', 'performance'],
    sourceType: 'bookmark',
    position: calculateCelestialPosition('knowledge', 0, 3),
    targetPosition: calculateCelestialPosition('knowledge', 0, 3),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.0,
    colorHex: CATEGORY_COLORS.knowledge,
    createdAt: Date.now() - 259200000,
    updatedAt: Date.now() - 259200000,
  },
];

const INITIAL_EDGES: MnemosEdge[] = [
  {
    id: 'edge-1-2',
    sourceId: 'node-1',
    targetId: 'node-2',
    similarityWeight: 0.82,
    pulsePhase: 0.0,
    isActive: true,
  },
  {
    id: 'edge-1-4',
    sourceId: 'node-1',
    targetId: 'node-4',
    similarityWeight: 0.88,
    pulsePhase: 0.3,
    isActive: true,
  },
];

interface KnowledgeState {
  nodes: MnemosNode[];
  edges: MnemosEdge[];
  searchQuery: string;
  activeCategories: Record<CategoryType, boolean>;

  setSearchQuery: (query: string) => void;
  toggleCategory: (category: CategoryType) => void;
  addNode: (node: MnemosNode) => void;
}

export const useKnowledgeStore = create<KnowledgeState>((set) => ({
  nodes: INITIAL_NODES,
  edges: INITIAL_EDGES,
  searchQuery: '',
  activeCategories: {
    ideas: true,
    reflections: true,
    conversations: true,
    knowledge: true,
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleCategory: (category) =>
    set((state) => ({
      activeCategories: {
        ...state.activeCategories,
        [category]: !state.activeCategories[category],
      },
    })),
  addNode: (node) =>
    set((state) => ({
      nodes: [...state.nodes, node],
    })),
}));

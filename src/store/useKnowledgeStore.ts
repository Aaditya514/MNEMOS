import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MnemosNode, MnemosEdge, CategoryType, SourceType } from '../types';
import { CATEGORY_COLORS, calculateCelestialPosition, findSemanticConnections } from '../engine/coordinates';

const INITIAL_NODES: MnemosNode[] = [
  {
    id: 'node-1',
    title: 'Visual Memory Palace Architecture',
    summary: 'Combining 3D spatial cognition with semantic vector constellations.',
    rawContent: 'Human memory works best spatially (the Method of Loci). Flat 2D folder structures cause cognitive fatigue.',
    category: 'ideas',
    tags: ['spatial-computing', 'threejs', 'memory'],
    sourceType: 'notes',
    position: calculateCelestialPosition('ideas', 0, 4),
    targetPosition: calculateCelestialPosition('ideas', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.2,
    colorHex: CATEGORY_COLORS.ideas,
    createdAt: 1732800000000,
    updatedAt: 1732800000000,
  },
  {
    id: 'node-2',
    title: 'Daily Reflection: Flow State in 3D',
    summary: 'Reflecting on how spatial visualizers reduce anxiety during deep work.',
    rawContent: 'When thoughts are anchored in a virtual sky, the mind feels less cluttered. Ambient lighting is key.',
    category: 'reflections',
    tags: ['mindfulness', 'focus', 'creativity'],
    sourceType: 'notes',
    position: calculateCelestialPosition('reflections', 0, 4),
    targetPosition: calculateCelestialPosition('reflections', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.0,
    colorHex: CATEGORY_COLORS.reflections,
    createdAt: 1732810000000,
    updatedAt: 1732810000000,
  },
  {
    id: 'node-3',
    title: 'Google Antigravity | Genzbestie Breakdown',
    summary: 'YouTube short breakdown showcasing visual second brain with AI coding agents.',
    rawContent: 'Using Google Antigravity to build a visual second brain with AI agents coding the interactive world and knowledge system.',
    category: 'conversations',
    tags: ['antigravity', 'youtube', 'ai-agents'],
    sourceType: 'transcript',
    sourceUri: 'https://youtube.com/shorts/GYO3TfsUZ00',
    position: calculateCelestialPosition('conversations', 0, 4),
    targetPosition: calculateCelestialPosition('conversations', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.1,
    colorHex: CATEGORY_COLORS.conversations,
    createdAt: 1732820000000,
    updatedAt: 1732820000000,
  },
  {
    id: 'node-4',
    title: 'Three.js InstancedMesh Performance Guide',
    summary: 'Technical reference on single draw calls for 10,000+ glowing nodes.',
    rawContent: 'Always use InstancedMesh over multiple individual meshes to maintain 60 FPS on integrated GPUs.',
    category: 'knowledge',
    tags: ['webgl', 'threejs', 'performance'],
    sourceType: 'bookmark',
    sourceUri: 'https://threejs.org/docs/#api/en/objects/InstancedMesh',
    position: calculateCelestialPosition('knowledge', 0, 4),
    targetPosition: calculateCelestialPosition('knowledge', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.0,
    colorHex: CATEGORY_COLORS.knowledge,
    createdAt: 1732830000000,
    updatedAt: 1732830000000,
  },
];

const INITIAL_EDGES: MnemosEdge[] = [
  {
    id: 'edge-node-1-node-4',
    sourceId: 'node-1',
    targetId: 'node-4',
    similarityWeight: 0.85,
    pulsePhase: 0.2,
    isActive: true,
  },
];

export interface CreateNodeInput {
  title: string;
  summary: string;
  rawContent: string;
  category: CategoryType;
  tags: string[];
  sourceType: SourceType;
  sourceUri?: string;
}

export interface UpdateNodeInput {
  id: string;
  title?: string;
  summary?: string;
  rawContent?: string;
  category?: CategoryType;
  tags?: string[];
  sourceUri?: string;
}

interface KnowledgeState {
  nodes: MnemosNode[];
  edges: MnemosEdge[];
  searchQuery: string;
  activeCategories: Record<CategoryType, boolean>;

  // Actions
  setSearchQuery: (query: string) => void;
  toggleCategory: (category: CategoryType) => void;
  createNode: (input: CreateNodeInput) => MnemosNode;
  updateNode: (input: UpdateNodeInput) => void;
  deleteNode: (id: string) => void;
  resetToSampleData: () => void;
}

export const useKnowledgeStore = create<KnowledgeState>()(
  persist(
    (set, get) => ({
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

      createNode: (input) => {
        const { nodes, edges } = get();
        const categoryCount = nodes.filter((n) => n.category === input.category).length;
        const position = calculateCelestialPosition(input.category, categoryCount, categoryCount + 1);

        // Auto-detect source type if URL is present
        let detectedSource = input.sourceType;
        if (input.sourceUri) {
          const lower = input.sourceUri.toLowerCase();
          if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
            detectedSource = 'transcript';
          } else {
            detectedSource = 'bookmark';
          }
        }

        const newNode: MnemosNode = {
          id: `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          title: input.title.trim(),
          summary: input.summary.trim() || input.rawContent.slice(0, 120) + '...',
          rawContent: input.rawContent.trim(),
          category: input.category,
          tags: input.tags,
          sourceType: detectedSource,
          sourceUri: input.sourceUri?.trim() || undefined,
          position,
          targetPosition: position,
          velocity: { x: 0, y: 0, z: 0 },
          radius: 1.0,
          colorHex: CATEGORY_COLORS[input.category],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const newEdges = findSemanticConnections(newNode, nodes);

        set({
          nodes: [...nodes, newNode],
          edges: [...edges, ...newEdges],
        });

        return newNode;
      },

      updateNode: (input) => {
        set((state) => {
          const updatedNodes = state.nodes.map((node) => {
            if (node.id !== input.id) return node;

            const category = input.category ?? node.category;
            const colorHex = input.category ? CATEGORY_COLORS[input.category] : node.colorHex;

            return {
              ...node,
              title: input.title ?? node.title,
              summary: input.summary ?? node.summary,
              rawContent: input.rawContent ?? node.rawContent,
              category,
              colorHex,
              tags: input.tags ?? node.tags,
              sourceUri: input.sourceUri !== undefined ? (input.sourceUri.trim() || undefined) : node.sourceUri,
              updatedAt: Date.now(),
            };
          });

          // Refresh edges for the updated node
          const updatedNode = updatedNodes.find((n) => n.id === input.id);
          let filteredEdges = state.edges.filter(
            (e) => e.sourceId !== input.id && e.targetId !== input.id
          );

          if (updatedNode) {
            const freshEdges = findSemanticConnections(updatedNode, updatedNodes);
            filteredEdges = [...filteredEdges, ...freshEdges];
          }

          return {
            nodes: updatedNodes,
            edges: filteredEdges,
          };
        });
      },

      deleteNode: (id) => {
        set((state) => ({
          nodes: state.nodes.filter((n) => n.id !== id),
          edges: state.edges.filter((e) => e.sourceId !== id && e.targetId !== id),
        }));
      },

      resetToSampleData: () => {
        set({
          nodes: INITIAL_NODES,
          edges: INITIAL_EDGES,
        });
      },
    }),
    {
      name: 'mnemos-knowledge-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
      }),
    }
  )
);

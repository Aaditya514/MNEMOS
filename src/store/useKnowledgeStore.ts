import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MnemosNode, MnemosEdge, CategoryType, SourceType, FileMetadata } from '../types';
import {
  CATEGORY_COLORS,
  calculateCelestialPosition,
  computeNodeTierAndRadius,
  findSemanticConnections,
} from '../engine/coordinates';
import { buildNodeEmbeddingText, computeLocalEmbedding } from '../engine/vectorEngine';

const INITIAL_NODES: MnemosNode[] = [
  {
    id: 'node-1',
    title: 'Vinland Memory Village Vision',
    summary: 'Turning the second brain into a living Nordic fjord village under the Aurora.',
    rawContent:
      'Instead of cold folders, thoughts live in a cozy Nordic settlement. Villager messengers carry lanterns along dirt paths between connected houses.\n\nLinked to [[Three.js InstancedMesh Performance Guide]] and [[MNEMOS Architecture HLD]].',
    category: 'ideas',
    tags: ['spatial-computing', 'threejs', 'vinland'],
    wikiLinks: ['Three.js InstancedMesh Performance Guide', 'MNEMOS Architecture HLD'],
    sourceType: 'notes',
    position: calculateCelestialPosition('ideas', 0, 4),
    targetPosition: calculateCelestialPosition('ideas', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.25,
    tier: 'landmark',
    colorHex: CATEGORY_COLORS.ideas,
    createdAt: 1732800000000,
    updatedAt: 1732800000000,
  },
  {
    id: 'node-2',
    title: 'Daily Reflection: Calm Fjord Focus',
    summary: 'Reflecting on how serene Nordic nature vibes reduce digital overwhelm.',
    rawContent:
      'Watching lanterns rise above the cliffside meadow brings stillness to deep work. Warm amber light and green aurora skies make reviewing past ideas peaceful.',
    category: 'reflections',
    tags: ['mindfulness', 'focus', 'vinland'],
    sourceType: 'notes',
    position: calculateCelestialPosition('reflections', 0, 4),
    targetPosition: calculateCelestialPosition('reflections', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 0.95,
    tier: 'core',
    colorHex: CATEGORY_COLORS.reflections,
    createdAt: 1732810000000,
    updatedAt: 1732810000000,
  },
  {
    id: 'node-3',
    title: 'Google Antigravity | Genzbestie Breakdown',
    summary: 'YouTube short & Substack breakdown showcasing visual second brain workflows.',
    rawContent:
      'Magan Chin demonstrated building a spatial second brain using coding agents, connecting notes, transcripts, and live visual landmarks.',
    category: 'conversations',
    tags: ['antigravity', 'youtube', 'ai-agents', 'spatial-computing'],
    sourceType: 'transcript',
    sourceUri: 'https://youtube.com/shorts/GYO3TfsUZ00',
    position: calculateCelestialPosition('conversations', 0, 4),
    targetPosition: calculateCelestialPosition('conversations', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 0.95,
    tier: 'core',
    colorHex: CATEGORY_COLORS.conversations,
    createdAt: 1732820000000,
    updatedAt: 1732820000000,
  },
  {
    id: 'node-4',
    title: 'Three.js InstancedMesh Performance Guide',
    summary: 'Technical reference on WebGL draw calls for smooth 60 FPS village & sky.',
    rawContent:
      'Batch particle rendering and keep labels on-demand to maintain 60 FPS on integrated GPUs while rendering water reflections and aurora shaders.',
    category: 'knowledge',
    tags: ['webgl', 'threejs', 'performance'],
    sourceType: 'bookmark',
    sourceUri: 'https://threejs.org/docs/#api/en/objects/InstancedMesh',
    position: calculateCelestialPosition('knowledge', 0, 4),
    targetPosition: calculateCelestialPosition('knowledge', 0, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 0.95,
    tier: 'core',
    colorHex: CATEGORY_COLORS.knowledge,
    createdAt: 1732830000000,
    updatedAt: 1732830000000,
  },
  {
    id: 'node-5',
    title: 'MNEMOS Architecture HLD',
    summary: 'System specification for dual-plane memory village and local-first PDF/Markdown ingestion.',
    rawContent:
      'Dual-plane spatial architecture: Ground Memory Village + Floating Sky Lantern Constellation. Supports browser PDF extraction, Markdown WikiLinks, and Gemini embeddings.',
    category: 'knowledge',
    tags: ['architecture', 'pdf', 'markdown', 'threejs'],
    sourceType: 'markdown',
    fileMetadata: {
      fileName: 'HLD.md',
      fileSize: 19093,
      mimeType: 'text/markdown',
    },
    position: calculateCelestialPosition('knowledge', 1, 4),
    targetPosition: calculateCelestialPosition('knowledge', 1, 4),
    velocity: { x: 0, y: 0, z: 0 },
    radius: 1.25,
    tier: 'landmark',
    colorHex: CATEGORY_COLORS.knowledge,
    createdAt: 1732840000000,
    updatedAt: 1732840000000,
  },
];

const INITIAL_EDGES: MnemosEdge[] = [
  {
    id: 'edge-node-1-node-4',
    sourceId: 'node-1',
    targetId: 'node-4',
    similarityWeight: 0.92,
    pulsePhase: 0.2,
    isActive: true,
    reason: 'Direct [[WikiLink]] reference',
  },
  {
    id: 'edge-node-1-node-5',
    sourceId: 'node-1',
    targetId: 'node-5',
    similarityWeight: 0.92,
    pulsePhase: 0.55,
    isActive: true,
    reason: 'Direct [[WikiLink]] reference',
  },
  {
    id: 'edge-node-1-node-2',
    sourceId: 'node-1',
    targetId: 'node-2',
    similarityWeight: 0.65,
    pulsePhase: 0.78,
    isActive: true,
    reason: 'Shared tags: vinland',
  },
  {
    id: 'edge-node-1-node-3',
    sourceId: 'node-1',
    targetId: 'node-3',
    similarityWeight: 0.62,
    pulsePhase: 0.1,
    isActive: true,
    reason: 'Shared tags: spatial-computing',
  },
  {
    id: 'edge-node-4-node-5',
    sourceId: 'node-4',
    targetId: 'node-5',
    similarityWeight: 0.58,
    pulsePhase: 0.4,
    isActive: true,
    reason: 'Shared tags: threejs',
  },
];

export interface CreateNodeInput {
  title: string;
  summary: string;
  rawContent: string;
  category: CategoryType;
  tags: string[];
  wikiLinks?: string[];
  sourceType: SourceType;
  sourceUri?: string;
  fileMetadata?: FileMetadata;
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

  setSearchQuery: (query: string) => void;
  toggleCategory: (category: CategoryType) => void;
  isolateCategory: (category: CategoryType) => void;
  showAllCategories: () => void;
  createNode: (input: CreateNodeInput) => MnemosNode;
  updateNode: (input: UpdateNodeInput) => void;
  deleteNode: (id: string) => void;
  resetToSampleData: () => void;
}

function applyImportanceTiers(nodes: MnemosNode[], edges: MnemosEdge[]): MnemosNode[] {
  return nodes.map((node) => {
    const { tier, radius } = computeNodeTierAndRadius(node.id, edges);
    return { ...node, tier, radius };
  });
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

      isolateCategory: (category) =>
        set({
          activeCategories: {
            ideas: category === 'ideas',
            reflections: category === 'reflections',
            conversations: category === 'conversations',
            knowledge: category === 'knowledge',
          },
        }),

      showAllCategories: () =>
        set({
          activeCategories: {
            ideas: true,
            reflections: true,
            conversations: true,
            knowledge: true,
          },
        }),

      createNode: (input) => {
        const { nodes, edges } = get();
        const categoryCount = nodes.filter((n) => n.category === input.category).length;
        const position = calculateCelestialPosition(input.category, categoryCount, categoryCount + 2);

        let detectedSource = input.sourceType;
        if (!input.fileMetadata && input.sourceUri) {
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
          wikiLinks: input.wikiLinks,
          sourceType: detectedSource,
          sourceUri: input.sourceUri?.trim() || undefined,
          fileMetadata: input.fileMetadata,
          position,
          targetPosition: position,
          velocity: { x: 0, y: 0, z: 0 },
          radius: 0.95,
          tier: 'core',
          colorHex: CATEGORY_COLORS[input.category],
          embedding: computeLocalEmbedding(
            buildNodeEmbeddingText({
              title: input.title.trim(),
              summary: input.summary.trim() || input.rawContent.slice(0, 120),
              rawContent: input.rawContent.trim(),
              tags: input.tags,
              category: input.category,
            })
          ),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const newEdges = findSemanticConnections(newNode, nodes);
        const allEdges = [...edges, ...newEdges];
        const updatedNodes = applyImportanceTiers([...nodes, newNode], allEdges);
        const createdWithTier = updatedNodes.find((n) => n.id === newNode.id) || newNode;

        set({
          nodes: updatedNodes,
          edges: allEdges,
        });

        return createdWithTier;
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
              sourceUri:
                input.sourceUri !== undefined ? input.sourceUri.trim() || undefined : node.sourceUri,
              updatedAt: Date.now(),
            };
          });

          const updatedNode = updatedNodes.find((n) => n.id === input.id);
          let filteredEdges = state.edges.filter(
            (e) => e.sourceId !== input.id && e.targetId !== input.id
          );

          if (updatedNode) {
            const freshEdges = findSemanticConnections(updatedNode, updatedNodes);
            filteredEdges = [...filteredEdges, ...freshEdges];
          }

          return {
            nodes: applyImportanceTiers(updatedNodes, filteredEdges),
            edges: filteredEdges,
          };
        });
      },

      deleteNode: (id) => {
        set((state) => {
          const remainingNodes = state.nodes.filter((n) => n.id !== id);
          const remainingEdges = state.edges.filter((e) => e.sourceId !== id && e.targetId !== id);
          return {
            nodes: applyImportanceTiers(remainingNodes, remainingEdges),
            edges: remainingEdges,
          };
        });
      },

      resetToSampleData: () => {
        set({
          nodes: INITIAL_NODES,
          edges: INITIAL_EDGES,
        });
      },
    }),
    {
      name: 'mnemos-knowledge-store-v3',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
      }),
    }
  )
);

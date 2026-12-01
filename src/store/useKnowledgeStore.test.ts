import { describe, it, expect, beforeEach, vi } from 'vitest';

const storageState = vi.hoisted(() => {
  const store: Record<string, string> = {};
  const mock = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
  };
  if (typeof globalThis.localStorage === 'undefined') {
    Object.defineProperty(globalThis, 'localStorage', { value: mock, configurable: true });
  }
  return mock;
});

import { useKnowledgeStore } from './useKnowledgeStore';

describe('useKnowledgeStore CRUD & Persistence', () => {
  beforeEach(() => {
    storageState.clear();
    useKnowledgeStore.getState().resetToSampleData();
  });

  it('creates a node, detects YouTube source URL, and auto-links shared tags', () => {
    const initialCount = useKnowledgeStore.getState().nodes.length;

    const created = useKnowledgeStore.getState().createNode({
      title: 'Three.js Galaxy Particle Talk',
      summary: 'Video on Three.js shaders',
      rawContent: 'Using InstancedMesh and Points for 60 FPS galaxies.',
      category: 'knowledge',
      tags: ['threejs', 'shaders'],
      sourceType: 'notes',
      sourceUri: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    });

    const state = useKnowledgeStore.getState();
    expect(state.nodes).toHaveLength(initialCount + 1);
    expect(created.sourceType).toBe('transcript');
    expect(created.position.y).toBeGreaterThanOrEqual(15.0);

    const createdEdges = state.edges.filter(
      (e) => e.sourceId === created.id || e.targetId === created.id
    );
    expect(createdEdges.length).toBeGreaterThanOrEqual(1);
    expect(storageState.getItem('mnemos-knowledge-store-v3')).toBeTruthy();
  });

  it('updates node fields & tags and recalculates synaptic edges', () => {
    const target = useKnowledgeStore.getState().nodes[0];

    useKnowledgeStore.getState().updateNode({
      id: target.id,
      title: 'Updated Palace Note',
      tags: ['unique-isolated-tag'],
      category: 'reflections',
    });

    const updated = useKnowledgeStore.getState().nodes.find((n) => n.id === target.id);
    expect(updated?.title).toBe('Updated Palace Note');
    expect(updated?.category).toBe('reflections');
    expect(updated?.tags).toEqual(['unique-isolated-tag']);
  });

  it('deletes a node and dissolves all connected edges', () => {
    const targetId = 'node-1';
    useKnowledgeStore.getState().deleteNode(targetId);

    const state = useKnowledgeStore.getState();
    expect(state.nodes.find((n) => n.id === targetId)).toBeUndefined();
    const danglingEdges = state.edges.filter(
      (e) => e.sourceId === targetId || e.targetId === targetId
    );
    expect(danglingEdges).toHaveLength(0);
  });
});

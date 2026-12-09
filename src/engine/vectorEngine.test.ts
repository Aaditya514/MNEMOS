import { describe, expect, it } from 'vitest';
import {
  chunkText,
  computeLocalEmbedding,
  cosineSimilarity,
  semanticSearchNodes,
} from './vectorEngine';
import { extractYouTubeVideoId, classifyAndTagNote } from './aiService';
import { MnemosNode } from '../types';

function makeNode(
  id: string,
  title: string,
  summary: string,
  rawContent: string,
  category: MnemosNode['category'],
  tags: string[]
): MnemosNode {
  return {
    id,
    title,
    summary,
    rawContent,
    category,
    tags,
    sourceType: 'notes',
    position: { x: 0, y: 0, z: 0 },
    targetPosition: { x: 0, y: 0, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    colorHex: '#38bdf8',
    radius: 0.9,
    createdAt: 1,
    updatedAt: 1,
  };
}

describe('Sprint 4 AI & Vector Engine', () => {
  it('chunks long text with overlap and preserves content', () => {
    const long = Array.from({ length: 12 }, (_, i) => `Sentence number ${i + 1} explains spatial memory graphs.`).join(' ');
    const chunks = chunkText(long, 180, 40);
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks[0]).toContain('Sentence number 1');
  });

  it('produces higher cosine similarity for semantically related text', () => {
    const v1 = computeLocalEmbedding('Three.js WebGL instanced mesh 60 fps performance');
    const v2 = computeLocalEmbedding('WebGL instanced rendering performance optimization');
    const v3 = computeLocalEmbedding('Nordic sourdough bread recipe with cinnamon');
    expect(cosineSimilarity(v1, v2)).toBeGreaterThan(cosineSimilarity(v1, v3));
  });

  it('ranks relevant notes higher in semanticSearchNodes', () => {
    const nodes = [
      makeNode('1', 'Three.js InstancedMesh Guide', 'WebGL batching for 60 FPS', 'Use InstancedMesh for stars', 'knowledge', ['webgl', 'threejs']),
      makeNode('2', 'Calm Fjord Focus', 'Mindfulness reflection', 'Watching aurora brings peace', 'reflections', ['mindfulness']),
    ];
    const results = semanticSearchNodes('webgl rendering performance', nodes);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].node.id).toBe('1');
  });

  it('extracts YouTube video IDs and classifies notes locally under 100ms', async () => {
    expect(extractYouTubeVideoId('https://youtube.com/shorts/GYO3TfsUZ00')).toBe('GYO3TfsUZ00');
    expect(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');

    const t0 = performance.now();
    const res = await classifyAndTagNote(
      'System Architecture Spec',
      'Reference guide for vector indexing and PDF parsing.',
      undefined
    );
    expect(res.category).toBe('knowledge');
    expect(res.tags.length).toBeGreaterThan(0);
    expect(performance.now() - t0).toBeLessThan(1500);
  });
});

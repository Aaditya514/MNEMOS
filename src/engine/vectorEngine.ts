import { MnemosNode } from '../types';

export interface SemanticSearchResult {
  node: MnemosNode;
  score: number;
  matchedChunk: string;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'your', 'have', 'more',
  'will', 'about', 'what', 'when', 'where', 'which', 'their', 'there', 'into',
  'than', 'them', 'then', 'also', 'been', 'were', 'they', 'some', 'such', 'only',
  'over', 'each', 'other', 'using', 'used', 'make', 'like', 'most', 'very', 'just',
  'a', 'an', 'in', 'on', 'of', 'to', 'is', 'are', 'was', 'be', 'by', 'as', 'at', 'it',
]);

/**
 * Splits long text into overlapping semantic chunks along sentence/paragraph boundaries.
 */
export function chunkText(text: string, maxChars = 420, overlap = 70): string[] {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?\n])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence.trim()) continue;
    if (current.length + sentence.length + 1 <= maxChars) {
      current = current ? `${current} ${sentence}` : sentence;
    } else {
      if (current) chunks.push(current.trim());
      if (sentence.length > maxChars) {
        // Hard-slice very long sentences
        for (let i = 0; i < sentence.length; i += maxChars - overlap) {
          chunks.push(sentence.slice(i, i + maxChars).trim());
        }
        current = '';
      } else {
        const tail = current.slice(Math.max(0, current.length - overlap));
        current = tail ? `${tail} ${sentence}` : sentence;
      }
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

function hashString(str: string, seed = 2166136261): number {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]{2,}/g) || []).filter(
    (w) => !STOP_WORDS.has(w)
  );
}

/**
 * Computes a deterministic, L2-normalized local semantic embedding vector
 * using hashed unigrams, bigrams, and character trigrams.
 */
export function computeLocalEmbedding(text: string, dims = 128): number[] {
  const vec = new Float32Array(dims);
  const tokens = tokenize(text);

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    // Unigram (weight 1.0)
    const h1 = hashString(tok, 2166136261);
    vec[h1 % dims] += (h1 & 1 ? 1 : -1) * 1.0;

    // Bigram (weight 0.7)
    if (i + 1 < tokens.length) {
      const bi = `${tok}_${tokens[i + 1]}`;
      const h2 = hashString(bi, 314159265);
      vec[h2 % dims] += (h2 & 1 ? 1 : -1) * 0.7;
    }

    // Character trigrams for morphological / fuzzy similarity (weight 0.35)
    if (tok.length >= 4) {
      for (let c = 0; c <= tok.length - 3; c++) {
        const tri = tok.slice(c, c + 3);
        const h3 = hashString(tri, 271828182);
        vec[h3 % dims] += (h3 & 1 ? 1 : -1) * 0.35;
      }
    }
  }

  let normSq = 0;
  for (let i = 0; i < dims; i++) normSq += vec[i] * vec[i];
  const norm = Math.sqrt(normSq);
  if (norm > 1e-6) {
    for (let i = 0; i < dims; i++) vec[i] /= norm;
  }

  return Array.from(vec);
}

/**
 * Computes cosine similarity between two equal-length vectors.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 1e-8 ? dot / denom : 0;
}

export function buildNodeEmbeddingText(node: Pick<MnemosNode, 'title' | 'summary' | 'rawContent' | 'tags' | 'category'>): string {
  return `${node.title}\n${node.category}\n${node.tags.join(' ')}\n${node.summary}\n${node.rawContent}`;
}

/**
 * Ranks nodes against a query using hybrid local vector cosine similarity + keyword boost.
 */
export function semanticSearchNodes(
  query: string,
  nodes: MnemosNode[],
  limit = 6
): SemanticSearchResult[] {
  const q = query.trim();
  if (!q) return [];

  const qLower = q.toLowerCase();
  const qTokens = tokenize(q);
  const qVec = computeLocalEmbedding(q);

  const scored: SemanticSearchResult[] = nodes.map((node) => {
    const nodeVec =
      node.embedding && node.embedding.length === qVec.length
        ? node.embedding
        : computeLocalEmbedding(buildNodeEmbeddingText(node));

    const vecSim = Math.max(0, cosineSimilarity(qVec, nodeVec));

    // Exact & token keyword boost
    let kwScore = 0;
    if (node.title.toLowerCase().includes(qLower)) kwScore += 0.55;
    if (node.summary.toLowerCase().includes(qLower)) kwScore += 0.3;
    if (node.tags.some((t) => t.toLowerCase().includes(qLower))) kwScore += 0.35;
    if (node.fileMetadata?.fileName.toLowerCase().includes(qLower)) kwScore += 0.4;

    const hay = `${node.title} ${node.summary} ${node.rawContent} ${node.tags.join(' ')}`.toLowerCase();
    if (qTokens.length > 0) {
      let matchedTokens = 0;
      for (const tok of qTokens) {
        if (hay.includes(tok)) matchedTokens++;
      }
      kwScore += (matchedTokens / qTokens.length) * 0.35;
    }

    const score = Math.min(1, vecSim * 0.65 + Math.min(1, kwScore) * 0.55);

    const chunks = chunkText(node.rawContent || node.summary);
    let bestChunk = node.summary || node.rawContent;
    let bestChunkSim = -1;
    for (const chunk of chunks) {
      const sim = cosineSimilarity(qVec, computeLocalEmbedding(chunk));
      if (sim > bestChunkSim) {
        bestChunkSim = sim;
        bestChunk = chunk;
      }
    }

    return { node, score, matchedChunk: bestChunk };
  });

  return scored
    .filter((item) => item.score >= 0.14)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function findTopRelevantChunks(
  question: string,
  node: MnemosNode,
  maxChunks = 3
): string[] {
  const chunks = chunkText(`${node.summary}\n\n${node.rawContent}`);
  if (chunks.length <= maxChunks) return chunks;
  const qVec = computeLocalEmbedding(question);
  return chunks
    .map((chunk) => ({ chunk, sim: cosineSimilarity(qVec, computeLocalEmbedding(chunk)) }))
    .sort((a, b) => b.sim - a.sim)
    .slice(0, maxChunks)
    .map((item) => item.chunk);
}

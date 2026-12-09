import { CategoryType, MnemosNode, SourceType } from '../types';
import {
  chunkText,
  computeLocalEmbedding,
  findTopRelevantChunks,
} from './vectorEngine';

const API_KEY_STORAGE = 'mnemos_gemini_api_key';

export function getGeminiApiKey(): string {
  const envKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY;
  if (envKey && envKey.trim()) return envKey.trim();
  try {
    return localStorage.getItem(API_KEY_STORAGE)?.trim() || '';
  } catch {
    return '';
  }
}

export function setGeminiApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(API_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export interface AutoClassificationResult {
  category: CategoryType;
  tags: string[];
  summary: string;
  usedGemini: boolean;
}

export interface ParsedLinkResult {
  title: string;
  summary: string;
  rawContent: string;
  category: CategoryType;
  tags: string[];
  sourceType: SourceType;
}

function localClassifyCategory(text: string, sourceUri?: string): CategoryType {
  const lower = `${text} ${sourceUri ?? ''}`.toLowerCase();
  if (
    lower.includes('youtube.com') ||
    lower.includes('youtu.be') ||
    lower.includes('transcript') ||
    lower.includes('podcast') ||
    lower.includes('interview') ||
    lower.includes('meeting')
  ) {
    return 'conversations';
  }
  if (
    lower.includes('reflect') ||
    lower.includes('journal') ||
    lower.includes('mindful') ||
    lower.includes('feeling') ||
    lower.includes('gratitude') ||
    lower.includes('meditat')
  ) {
    return 'reflections';
  }
  if (
    lower.includes('spec') ||
    lower.includes('architecture') ||
    lower.includes('docs') ||
    lower.includes('guide') ||
    lower.includes('paper') ||
    lower.includes('reference') ||
    lower.includes('pdf')
  ) {
    return 'knowledge';
  }
  return 'ideas';
}

function localExtractTags(text: string, category: CategoryType): string[] {
  const stop = new Set([
    'this', 'that', 'with', 'from', 'have', 'will', 'about', 'what', 'when',
    'where', 'which', 'their', 'there', 'into', 'than', 'them', 'then', 'also',
    'been', 'were', 'they', 'some', 'such', 'only', 'over', 'each', 'other',
    'using', 'used', 'make', 'like', 'most', 'very', 'just', 'http', 'https',
  ]);
  const freq = new Map<string, number>();
  const words = text.toLowerCase().match(/\b[a-z][a-z0-9-]{3,16}\b/g) || [];
  for (const w of words) {
    if (stop.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  const top = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([w]) => w);
  return top.length > 0 ? top : [category];
}

function localSummarize(text: string): string {
  const chunks = chunkText(text, 160, 0);
  const first = chunks[0] || text.trim();
  return first.length > 140 ? `${first.slice(0, 137)}...` : first;
}

/**
 * Classifies a note into one of the 4 village buildings, generates a 1-sentence summary,
 * and extracts tags using Gemini Flash when an API key is available, or instant local NLP otherwise.
 */
export async function classifyAndTagNote(
  title: string,
  content: string,
  sourceUri?: string
): Promise<AutoClassificationResult> {
  const combined = `${title}\n${content}`.trim();
  const apiKey = getGeminiApiKey();

  if (apiKey && combined.length > 0) {
    try {
      const prompt = `Classify this personal knowledge note into exactly one category: "ideas", "reflections", "conversations", or "knowledge".
Return ONLY valid JSON with keys: {"category": "...", "tags": ["..."], "summary": "..."}.
Title: ${title}
Source URL: ${sourceUri || 'none'}
Content: ${content.slice(0, 2000)}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText) as {
            category?: CategoryType;
            tags?: string[];
            summary?: string;
          };
          const validCats: CategoryType[] = ['ideas', 'reflections', 'conversations', 'knowledge'];
          const cat = validCats.includes(parsed.category as CategoryType)
            ? (parsed.category as CategoryType)
            : localClassifyCategory(combined, sourceUri);
          return {
            category: cat,
            tags: Array.isArray(parsed.tags) && parsed.tags.length > 0
              ? parsed.tags.slice(0, 5).map((t) => String(t).toLowerCase().trim())
              : localExtractTags(combined, cat),
            summary: parsed.summary?.trim() || localSummarize(combined),
            usedGemini: true,
          };
        }
      }
    } catch {
      // Fall through cleanly to local-first classifier
    }
  }

  const category = localClassifyCategory(combined, sourceUri);
  return {
    category,
    tags: localExtractTags(combined, category),
    summary: localSummarize(combined || title),
    usedGemini: false,
  };
}

export function extractYouTubeVideoId(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes('youtu.be')) {
      return u.pathname.replace('/', '').split('/')[0] || null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/shorts/')) {
        return u.pathname.split('/shorts/')[1]?.split('/')[0] || null;
      }
      return u.searchParams.get('v');
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Parses a YouTube URL or web link into structured note fields (<1.5s latency).
 */
export async function parseSourceUrl(url: string): Promise<ParsedLinkResult> {
  const trimmed = url.trim();
  const ytId = extractYouTubeVideoId(trimmed);

  if (ytId) {
    let videoTitle = `YouTube Video (${ytId})`;
    let author = '';
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1100);
      const res = await fetch(
        `https://noembed.com/embed?url=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const meta = (await res.json()) as { title?: string; author_name?: string };
        if (meta.title) videoTitle = meta.title;
        if (meta.author_name) author = meta.author_name;
      }
    } catch {
      // Keep instant fallback title if offline/blocked
    }

    const rawContent = author
      ? `YouTube Video by ${author}\nURL: ${trimmed}\n\nKey takeaways and transcript notes:`
      : `YouTube Video (${ytId})\nURL: ${trimmed}\n\nKey takeaways and transcript notes:`;

    return {
      title: videoTitle,
      summary: `YouTube conversation/video${author ? ` by ${author}` : ''}.`,
      rawContent,
      category: 'conversations',
      tags: ['youtube', 'video', 'transcript'],
      sourceType: 'transcript',
    };
  }

  let domain = 'web-link';
  try {
    domain = new URL(trimmed).hostname.replace(/^www\./, '');
  } catch {
    // keep default
  }

  return {
    title: `Bookmark: ${domain}`,
    summary: `Saved web reference from ${domain}.`,
    rawContent: `Source URL: ${trimmed}\n\nNotes:`,
    category: 'knowledge',
    tags: ['bookmark', domain.split('.')[0] || 'web'],
    sourceType: 'bookmark',
  };
}

/**
 * Answers a user question about a specific star/note using Gemini Flash when configured,
 * or grounded semantic chunk retrieval when offline.
 */
export async function askAboutStar(
  question: string,
  node: MnemosNode,
  connectedNodes: MnemosNode[]
): Promise<{ answer: string; usedGemini: boolean }> {
  const topChunks = findTopRelevantChunks(question, node, 3);
  const apiKey = getGeminiApiKey();

  if (apiKey) {
    try {
      const context = [
        `Title: ${node.title}`,
        `Category: ${node.category}`,
        `Tags: ${node.tags.join(', ')}`,
        `Summary: ${node.summary}`,
        `Relevant Excerpts:\n${topChunks.join('\n---\n')}`,
        connectedNodes.length > 0
          ? `Connected Stars: ${connectedNodes.map((n) => n.title).join(', ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are MNEMOS, a concise Nordic second-brain assistant. Answer the user's question grounded strictly in this note context.\n\n${context}\n\nQuestion: ${question}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return { answer: text, usedGemini: true };
        }
      }
    } catch {
      // Fallback to local grounded response
    }
  }

  const bestExcerpt = topChunks[0] || node.summary || node.rawContent;
  const linksLine =
    connectedNodes.length > 0
      ? ` Related stars: ${connectedNodes.map((n) => n.title).join(', ')}.`
      : '';
  return {
    answer: `Based on "${node.title}" (${node.category}): ${bestExcerpt}${linksLine}`,
    usedGemini: false,
  };
}

export { computeLocalEmbedding };

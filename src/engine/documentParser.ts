import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { CategoryType, FileMetadata, SourceType } from '../types';

// Configure local Vite-bundled worker for offline PDF parsing
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ParsedDocument {
  title: string;
  summary: string;
  rawContent: string;
  category: CategoryType;
  tags: string[];
  wikiLinks: string[];
  sourceType: SourceType;
  fileMetadata: FileMetadata;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'your', 'have', 'more',
  'will', 'about', 'what', 'when', 'where', 'which', 'their', 'there', 'into',
  'than', 'them', 'then', 'also', 'been', 'were', 'they', 'some', 'such', 'only',
  'over', 'each', 'other', 'using', 'used', 'make', 'like', 'most', 'very', 'just',
  'page', 'document', 'section', 'chapter', 'figure', 'table', 'notes'
]);

/**
 * Extracts top meaningful keywords as tags from text
 */
function extractAutoTags(text: string, maxTags = 5): string[] {
  const freq = new Map<string, number>();
  const words = text.toLowerCase().match(/\b[a-z][a-z0-9-]{3,18}\b/g) || [];
  for (const w of words) {
    if (STOP_WORDS.has(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxTags)
    .map(([word]) => word);
}

/**
 * Extracts [[WikiLinks]] and #hashtags from Markdown / text
 */
function extractLinksAndHashtags(text: string): { wikiLinks: string[]; hashtags: string[] } {
  const wikiLinks: string[] = [];
  const wikiRegex = /\[\[([^\]]+)\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = wikiRegex.exec(text)) !== null) {
    const target = match[1].split('|')[0].trim();
    if (target && !wikiLinks.includes(target)) {
      wikiLinks.push(target);
    }
  }

  const hashtags: string[] = [];
  const hashRegex = /(?:^|\s)#([a-zA-Z][a-zA-Z0-9_-]{1,24})/g;
  while ((match = hashRegex.exec(text)) !== null) {
    const tag = match[1].toLowerCase();
    if (!hashtags.includes(tag)) {
      hashtags.push(tag);
    }
  }

  return { wikiLinks, hashtags };
}

/**
 * Guesses best celestial galaxy category based on content signals
 */
function inferCategory(title: string, text: string, sourceType: SourceType): CategoryType {
  const combined = `${title} ${text.slice(0, 1200)}`.toLowerCase();
  if (/(transcript|meeting|interview|podcast|speaker|zoom|granola|call)/.test(combined)) {
    return 'conversations';
  }
  if (/(reflection|journal|gratitude|feeling|mindful|retrospective|diary)/.test(combined)) {
    return 'reflections';
  }
  if (/(brainstorm|idea|pitch|concept|prototype|hypothesis|startup|vision)/.test(combined)) {
    return 'ideas';
  }
  if (sourceType === 'pdf' || sourceType === 'markdown') {
    return 'knowledge';
  }
  return 'knowledge';
}

function cleanFileTitle(fileName: string): string {
  return fileName
    .replace(/\.(pdf|md|markdown|txt|json|csv|rst)$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();
}

/**
 * Parses an uploaded PDF using pdfjs-dist in the browser
 */
async function parsePdfFile(file: File): Promise<ParsedDocument> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageCount = pdf.numPages;
  const maxPagesToExtract = Math.min(pageCount, 40); // Guard against 500-page books freezing UI
  const pageTexts: string[] = [];

  for (let i = 1; i <= maxPagesToExtract; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const strings = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    if (strings.length > 0) {
      pageTexts.push(`--- Page ${i} ---\n${strings.join(' ')}`);
    }
  }

  if (pageCount > maxPagesToExtract) {
    pageTexts.push(`\n[...Truncated after ${maxPagesToExtract} of ${pageCount} pages for local performance...]`);
  }

  const rawContent = pageTexts.join('\n\n').trim() || `[PDF Document: ${file.name} (${pageCount} pages) — Scanned/Image PDF with no selectable text layer]`;
  const title = cleanFileTitle(file.name);
  const firstParagraph = rawContent
    .replace(/--- Page \d+ ---/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);

  const autoTags = extractAutoTags(rawContent, 5);
  const tags = Array.from(new Set(['pdf', ...autoTags]));

  return {
    title,
    summary: firstParagraph ? `${firstParagraph}${firstParagraph.length >= 180 ? '...' : ''}` : `PDF documentation (${pageCount} pages)`,
    rawContent,
    category: inferCategory(title, rawContent, 'pdf'),
    tags,
    wikiLinks: [],
    sourceType: 'pdf',
    fileMetadata: {
      fileName: file.name,
      fileSize: file.size,
      pageCount,
      mimeType: file.type || 'application/pdf',
    },
  };
}

/**
 * Parses Markdown, Plain Text, JSON, or Documentation files
 */
async function parseTextOrMarkdownFile(file: File): Promise<ParsedDocument> {
  const rawText = await file.text();
  const isMarkdown = /\.(md|markdown)$/i.test(file.name);
  let body = rawText.trim();
  let frontmatterTags: string[] = [];
  let title = cleanFileTitle(file.name);

  // Parse optional YAML frontmatter
  const fmMatch = body.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n([\s\S]*)$/);
  if (fmMatch) {
    const fmBlock = fmMatch[1];
    body = fmMatch[2].trim();

    const titleMatch = fmBlock.match(/^title:\s*["']?(.+?)["']?\s*$/m);
    if (titleMatch) title = titleMatch[1].trim();

    const tagsMatch = fmBlock.match(/^tags:\s*\[([^\]]+)\]/m);
    if (tagsMatch) {
      frontmatterTags = tagsMatch[1]
        .split(',')
        .map((t) => t.trim().replace(/^["']|["']$/g, '').toLowerCase())
        .filter(Boolean);
    }
  } else {
    // Check first Markdown H1 heading as title
    const h1Match = body.match(/^#\s+(.+)$/m);
    if (h1Match) {
      title = h1Match[1].trim();
    }
  }

  const { wikiLinks, hashtags } = extractLinksAndHashtags(body);
  const autoTags = extractAutoTags(body, 4);
  const tags = Array.from(new Set([...frontmatterTags, ...hashtags, ...autoTags, isMarkdown ? 'markdown' : 'doc'])).slice(0, 7);

  const plainSnippet = body
    .replace(/^#+\s+/gm, '')
    .replace(/[*_`>\[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);

  const sourceType: SourceType = isMarkdown ? 'markdown' : 'notes';

  return {
    title,
    summary: plainSnippet ? `${plainSnippet}${plainSnippet.length >= 180 ? '...' : ''}` : `Documentation file: ${file.name}`,
    rawContent: body || rawText,
    category: inferCategory(title, body, sourceType),
    tags,
    wikiLinks,
    sourceType,
    fileMetadata: {
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || (isMarkdown ? 'text/markdown' : 'text/plain'),
    },
  };
}

/**
 * Main entrypoint to parse any supported documentation or PDF file
 */
export async function parseUploadedDocument(file: File): Promise<ParsedDocument> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    return parsePdfFile(file);
  }
  return parseTextOrMarkdownFile(file);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

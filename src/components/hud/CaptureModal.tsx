import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Plus,
  Sparkles,
  Lightbulb,
  Compass,
  MessageSquare,
  BookOpen,
  Tag,
  Link as LinkIcon,
  UploadCloud,
  FileText,
  Loader2,
} from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType, FileMetadata, SourceType } from '../../types';
import { formatBytes, parseUploadedDocument } from '../../engine/documentParser';
import { classifyAndTagNote, parseSourceUrl } from '../../engine/aiService';

const CATEGORY_OPTIONS: {
  id: CategoryType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}[] = [
  { id: 'ideas', label: 'Ideas', icon: Lightbulb, color: 'border-cyan-500/60 text-cyan-400 bg-cyan-500/10' },
  { id: 'reflections', label: 'Reflections', icon: Compass, color: 'border-amber-500/60 text-amber-400 bg-amber-500/10' },
  { id: 'conversations', label: 'Conversations', icon: MessageSquare, color: 'border-fuchsia-500/60 text-fuchsia-400 bg-fuchsia-500/10' },
  { id: 'knowledge', label: 'Knowledge', icon: BookOpen, color: 'border-emerald-500/60 text-emerald-400 bg-emerald-500/10' },
];

export const CaptureModal: React.FC = () => {
  const {
    isCaptureModalOpen,
    closeCaptureModal,
    flyToNode,
    pendingDroppedFile,
    clearPendingDroppedFile,
  } = useSpatialStore();
  const { createNode } = useKnowledgeStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryType>('ideas');
  const [content, setContent] = useState('');
  const [sourceUri, setSourceUri] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [wikiLinks, setWikiLinks] = useState<string[]>([]);
  const [sourceType, setSourceType] = useState<SourceType>('notes');
  const [fileMetadata, setFileMetadata] = useState<FileMetadata | undefined>(undefined);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleAutoClassify = async () => {
    if (!title.trim() && !content.trim() && !sourceUri.trim()) return;
    setIsClassifying(true);
    try {
      const res = await classifyAndTagNote(title, content, sourceUri);
      setCategory(res.category);
      setTags((prev) => Array.from(new Set([...prev, ...res.tags])).slice(0, 6));
    } finally {
      setIsClassifying(false);
    }
  };

  const handleIngestUrl = async () => {
    if (!sourceUri.trim()) return;
    setIsClassifying(true);
    try {
      const parsed = await parseSourceUrl(sourceUri);
      if (!title.trim()) setTitle(parsed.title);
      if (!content.trim()) setContent(parsed.rawContent);
      setCategory(parsed.category);
      setSourceType(parsed.sourceType);
      setTags((prev) => Array.from(new Set([...prev, ...parsed.tags])).slice(0, 6));
    } finally {
      setIsClassifying(false);
    }
  };

  const processFile = async (file: File) => {
    setIsParsingFile(true);
    setParseError(null);
    try {
      const parsed = await parseUploadedDocument(file);
      setTitle(parsed.title);
      setCategory(parsed.category);
      setContent(parsed.rawContent);
      setTags(parsed.tags);
      setWikiLinks(parsed.wikiLinks);
      setSourceType(parsed.sourceType);
      setFileMetadata(parsed.fileMetadata);
    } catch (err) {
      setParseError(
        err instanceof Error ? `Could not parse file: ${err.message}` : 'Failed to parse document.'
      );
    } finally {
      setIsParsingFile(false);
    }
  };

  // Auto-process if user dropped a file onto the 3D canvas
  useEffect(() => {
    if (isCaptureModalOpen && pendingDroppedFile) {
      void processFile(pendingDroppedFile);
      clearPendingDroppedFile();
    }
  }, [isCaptureModalOpen, pendingDroppedFile, clearPendingDroppedFile]);

  // Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCaptureModalOpen) {
        closeCaptureModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCaptureModalOpen, closeCaptureModal]);

  const handleAddTag = () => {
    const trimmed = tagInput.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setSourceUri('');
    setTags([]);
    setWikiLinks([]);
    setTagInput('');
    setSourceType('notes');
    setFileMetadata(undefined);
    setParseError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newNode = createNode({
      title,
      summary: content.replace(/\s+/g, ' ').slice(0, 140) + (content.length > 140 ? '...' : ''),
      rawContent: content,
      category,
      tags: tags.length > 0 ? tags : [category],
      wikiLinks,
      sourceType,
      sourceUri: sourceUri.trim() || undefined,
      fileMetadata,
    });

    resetForm();
    closeCaptureModal();
    flyToNode(newNode.id, newNode.position);
  };

  if (!isCaptureModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-xl bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl shadow-sky-950/40 p-6 overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Glow accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-emerald-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Capture Thought or Upload Docs</h2>
              <p className="text-xs text-slate-400">
                Drop a PDF/Markdown doc, paste a link, or jot a quick note
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              resetForm();
              closeCaptureModal();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* PDF & Documentation Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void processFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border border-dashed p-3.5 transition-all flex items-center justify-between gap-3 ${
              isDraggingOver
                ? 'border-cyan-400 bg-cyan-500/10'
                : fileMetadata
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-slate-700/80 bg-slate-950/50 hover:border-sky-500/60 hover:bg-slate-950/80'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.md,.markdown,.txt,.json,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processFile(file);
              }}
            />
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  fileMetadata ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-800 text-sky-400'
                }`}
              >
                {isParsingFile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : fileMetadata ? (
                  <FileText className="w-4 h-4" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                {isParsingFile ? (
                  <div className="text-xs font-medium text-sky-300">
                    Extracting text & metadata from document...
                  </div>
                ) : fileMetadata ? (
                  <>
                    <div className="text-xs font-semibold text-emerald-300 truncate">
                      {fileMetadata.fileName}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {formatBytes(fileMetadata.fileSize)}
                      {fileMetadata.pageCount ? ` • ${fileMetadata.pageCount} pages extracted` : ''}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-medium text-slate-200">
                      Click or drag & drop PDF / Markdown / Text Documentation
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Supports .pdf, .md, .txt, .json — parsed 100% locally in browser
                    </div>
                  </>
                )}
              </div>
            </div>

            {fileMetadata && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFileMetadata(undefined);
                  setSourceType('notes');
                }}
                className="text-[11px] px-2 py-1 rounded-md bg-slate-800 text-slate-400 hover:text-slate-200 shrink-0"
              >
                Clear
              </button>
            )}
          </div>

          {parseError && (
            <div className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/50 rounded-lg px-3 py-2">
              {parseError}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Star Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., System Architecture RFC, Research Paper, Startup Idea..."
              className="w-full px-3.5 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30"
            />
          </div>

          {/* Category Picker */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Target Building
              </label>
              <button
                type="button"
                onClick={() => void handleAutoClassify()}
                disabled={isClassifying || (!title.trim() && !content.trim() && !sourceUri.trim())}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-[11px] font-medium transition disabled:opacity-40 cursor-pointer"
              >
                {isClassifying ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                <span>AI Auto-Classify & Tag</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? cat.color
                        : 'border-slate-800 bg-slate-950/40 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Source URL / Link */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Source Link / URL{' '}
              <span className="text-slate-500 font-normal lowercase">(Optional: YouTube, Blog, Docs)</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 flex items-center">
                <LinkIcon className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 pointer-events-none" />
                <input
                  type="url"
                  value={sourceUri}
                  onChange={(e) => setSourceUri(e.target.value)}
                  placeholder="https://youtube.com/watch?v=... or https://docs..."
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30 font-mono"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleIngestUrl()}
                disabled={isClassifying || !sourceUri.trim()}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-sky-300 border border-slate-700 transition disabled:opacity-40 cursor-pointer shrink-0"
              >
                Ingest Link
              </button>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Topic Tags (Synaptic Auto-Linking)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type tag and press Enter..."
                className="flex-1 px-3.5 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/60"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700/60"
                  >
                    <Tag className="w-2.5 h-2.5 text-slate-500" />
                    {t}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="hover:text-red-400 ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Extracted Text / Notes
            </label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your thought, paste [[WikiLinks]], or upload a PDF/Markdown doc above..."
              className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30 resize-y"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                resetForm();
                closeCaptureModal();
              }}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isParsingFile}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-sky-400 to-cyan-300 hover:from-sky-300 hover:to-cyan-200 shadow-lg shadow-sky-500/20 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Spawn Star</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

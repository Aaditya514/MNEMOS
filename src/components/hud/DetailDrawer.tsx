import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Tag,
  Calendar,
  Edit3,
  Trash2,
  Check,
  ArrowRight,
  Link2,
  ExternalLink,
  Globe,
  Video,
  FileText,
  Download,
  Send,
  KeyRound,
  Loader2,
} from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType } from '../../types';
import { formatBytes } from '../../engine/documentParser';
import { askAboutStar, getGeminiApiKey, setGeminiApiKey } from '../../engine/aiService';

export const DetailDrawer: React.FC = () => {
  const { selectedNodeId, isDetailDrawerOpen, closeDetailDrawer, flyToNode } = useSpatialStore();
  const { nodes, edges, updateNode, deleteNode } = useKnowledgeStore();

  const activeNode = nodes.find((n) => n.id === selectedNodeId);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<CategoryType>('ideas');
  const [editSourceUri, setEditSourceUri] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editTagInput, setEditTagInput] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatAnswer, setChatAnswer] = useState<{ text: string; usedGemini: boolean } | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(() => getGeminiApiKey());

  useEffect(() => {
    if (activeNode) {
      setEditTitle(activeNode.title);
      setEditSummary(activeNode.summary);
      setEditContent(activeNode.rawContent);
      setEditCategory(activeNode.category);
      setEditSourceUri(activeNode.sourceUri || '');
      setEditTags(activeNode.tags || []);
      setEditTagInput('');
      setIsEditing(false);
      setConfirmDelete(false);
      setChatQuestion('');
      setChatAnswer(null);
    }
  }, [activeNode]);

  if (!isDetailDrawerOpen || !activeNode) return null;

  const connectedNeighbors = edges
    .filter((e) => e.sourceId === activeNode.id || e.targetId === activeNode.id)
    .map((e) => {
      const neighborId = e.sourceId === activeNode.id ? e.targetId : e.sourceId;
      const neighborNode = nodes.find((n) => n.id === neighborId);
      return { edge: e, neighborNode };
    })
    .filter(
      (item): item is { edge: typeof item.edge; neighborNode: typeof activeNode } =>
        !!item.neighborNode
    );

  const handleAddEditTag = () => {
    const cleaned = editTagInput.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (cleaned && !editTags.includes(cleaned)) {
      setEditTags([...editTags, cleaned]);
      setEditTagInput('');
    }
  };

  const handleSaveEdit = () => {
    if (!editTitle.trim()) return;
    updateNode({
      id: activeNode.id,
      title: editTitle,
      summary: editSummary,
      rawContent: editContent,
      category: editCategory,
      tags: editTags.length > 0 ? editTags : [editCategory],
      sourceUri: editSourceUri.trim() || undefined,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteNode(activeNode.id);
    closeDetailDrawer();
  };

  const handleExportMarkdown = () => {
    const md = `# ${activeNode.title}\nCategory: ${activeNode.category}\nTags: ${activeNode.tags.join(', ')}\n${activeNode.sourceUri ? `Source: ${activeNode.sourceUri}\n` : ''}\n---\n\n${activeNode.rawContent}`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNode.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isYouTube =
    activeNode.sourceUri &&
    (activeNode.sourceUri.includes('youtube.com') || activeNode.sourceUri.includes('youtu.be'));

  return (
    <div className="absolute top-0 right-0 z-30 h-full w-full max-w-md bg-slate-900/95 backdrop-blur-2xl border-l border-slate-800 shadow-2xl flex flex-col transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: activeNode.colorHex }}
          />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {activeNode.category}
          </span>
          {activeNode.tier && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/60 capitalize">
              {activeNode.tier} Star
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!isEditing ? (
            <>
              <button
                onClick={handleExportMarkdown}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                title="Export as Markdown"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition text-xs flex items-center gap-1"
                title="Edit Thought"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              {confirmDelete ? (
                <div className="flex items-center gap-1 bg-red-950/80 px-2 py-1 rounded-lg border border-red-800/50">
                  <span className="text-[10px] text-red-300 font-semibold">Delete?</span>
                  <button
                    onClick={handleDelete}
                    className="p-0.5 text-red-400 hover:text-red-200 font-bold text-xs"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="p-0.5 text-slate-400 hover:text-slate-200 text-xs ml-1"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition"
                  title="Delete Thought"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : (
            <button
              onClick={handleSaveEdit}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/40 text-xs font-medium hover:bg-sky-500/30 transition"
            >
              <Check className="w-3.5 h-3.5" />
              Save
            </button>
          )}

          <button
            onClick={closeDetailDrawer}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Title
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-lg text-sm text-slate-100 outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Summary
              </label>
              <input
                type="text"
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-lg text-xs text-slate-300 outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Source URL (YouTube / Blog / Docs)
              </label>
              <input
                type="url"
                value={editSourceUri}
                onChange={(e) => setEditSourceUri(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-lg text-xs font-mono text-slate-300 outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Galaxy Category
              </label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as CategoryType)}
                className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-lg text-xs text-slate-200 outline-none focus:border-sky-500"
              >
                <option value="ideas">Ideas</option>
                <option value="reflections">Reflections</option>
                <option value="conversations">Conversations</option>
                <option value="knowledge">Knowledge Base</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Tags
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editTagInput}
                  onChange={(e) => setEditTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddEditTag();
                    }
                  }}
                  placeholder="Add tag and press Enter..."
                  className="flex-1 px-3 py-1.5 bg-slate-950/80 border border-slate-700 rounded-lg text-xs text-slate-200 outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={handleAddEditTag}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700"
                >
                  Add
                </button>
              </div>
              {editTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {editTags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] bg-slate-800 text-slate-300 border border-slate-700"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => setEditTags(editTags.filter((item) => item !== t))}
                        className="hover:text-red-400 ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Content
              </label>
              <textarea
                rows={7}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-lg text-xs font-mono text-slate-200 outline-none focus:border-sky-500 resize-y"
              />
            </div>
          </div>
        ) : (
          <>
            <div>
              <h2 className="text-xl font-bold text-slate-100 tracking-tight leading-snug">
                {activeNode.title}
              </h2>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{activeNode.summary}</p>
            </div>

            {/* Uploaded PDF / Documentation Metadata Card */}
            {activeNode.fileMetadata && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-rose-950/25 border border-rose-500/30 text-rose-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {activeNode.fileMetadata.fileName}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {formatBytes(activeNode.fileMetadata.fileSize)}
                      {activeNode.fileMetadata.pageCount
                        ? ` • ${activeNode.fileMetadata.pageCount} pages`
                        : ''}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                  {activeNode.sourceType}
                </span>
              </div>
            )}

            {/* Clickable External Source Link */}
            {activeNode.sourceUri && (
              <a
                href={activeNode.sourceUri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-sky-950/40 to-slate-900/60 border border-sky-800/40 hover:border-sky-500/80 text-sky-300 hover:text-sky-200 transition group shadow-lg"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isYouTube ? (
                    <div className="p-1.5 rounded-lg bg-red-500/20 text-red-400">
                      <Video className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400">
                      <Globe className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {isYouTube ? 'Watch Video / YouTube Source' : 'Open External Article / Docs'}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      {activeNode.sourceUri}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0 ml-2" />
              </a>
            )}

            {/* Note / Extracted Document Content */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 max-h-72 overflow-y-auto">
              <div className="text-xs font-semibold uppercase text-slate-500 mb-2">
                {activeNode.fileMetadata ? 'Extracted Document Text' : 'Ingested Content & Notes'}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap">
                {activeNode.rawContent}
              </p>
            </div>

            {/* Metadata & Tags */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
                <span>{new Date(activeNode.createdAt).toLocaleDateString()}</span>
                <span className="text-slate-600">•</span>
                <span className="capitalize">{activeNode.sourceType}</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeNode.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700/50"
                  >
                    <Tag className="w-2.5 h-2.5 text-slate-500" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Connected Synaptic Neighbors */}
            <div className="pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                <Link2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Connected Stars ({connectedNeighbors.length})</span>
              </div>

              {connectedNeighbors.length === 0 ? (
                <p className="text-xs text-slate-500 italic">
                  No connected stars yet. Add shared tags or [[WikiLinks]] to form neural arcs.
                </p>
              ) : (
                <div className="space-y-2">
                  {connectedNeighbors.map(({ edge, neighborNode }) => (
                    <button
                      key={edge.id}
                      onClick={() => flyToNode(neighborNode.id, neighborNode.position)}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950/40 hover:bg-slate-800/60 border border-slate-800/60 hover:border-sky-500/40 text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: neighborNode.colorHex }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-200 truncate group-hover:text-sky-300 transition">
                            {neighborNode.title}
                          </div>
                          {edge.reason && (
                            <div className="text-[10px] text-slate-500 truncate">{edge.reason}</div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <span className="text-[10px] text-slate-500 font-mono">
                          {Math.round(edge.similarityWeight * 100)}%
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-500 group-hover:translate-x-0.5 group-hover:text-sky-400 transition" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* AI Contextual Chat Bar */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 space-y-2.5">
        {chatAnswer && (
          <div className="p-3 rounded-xl bg-slate-900/90 border border-sky-500/30 text-xs text-slate-200 leading-relaxed max-h-36 overflow-y-auto">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                {chatAnswer.usedGemini ? 'Gemini Flash' : 'Local Semantic Retrieval'}
              </span>
              <button
                onClick={() => setChatAnswer(null)}
                className="text-[10px] text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                Clear
              </button>
            </div>
            {chatAnswer.text}
          </div>
        )}

        {showKeyInput && (
          <div className="flex items-center gap-2">
            <input
              type="password"
              value={apiKeyDraft}
              onChange={(e) => setApiKeyDraft(e.target.value)}
              placeholder="Optional Gemini API Key (saved locally)..."
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-200 placeholder-slate-500 outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={() => {
                setGeminiApiKey(apiKeyDraft);
                setShowKeyInput(false);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[11px] font-medium cursor-pointer"
            >
              Save
            </button>
          </div>
        )}

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!chatQuestion.trim() || isAsking) return;
            setIsAsking(true);
            try {
              const neighborNodes = connectedNeighbors.map((n) => n.neighborNode);
              const res = await askAboutStar(chatQuestion.trim(), activeNode, neighborNodes);
              setChatAnswer({ text: res.answer, usedGemini: res.usedGemini });
              setChatQuestion('');
            } finally {
              setIsAsking(false);
            }
          }}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700/80 focus-within:border-sky-500/70"
        >
          <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
          <input
            type="text"
            value={chatQuestion}
            onChange={(e) => setChatQuestion(e.target.value)}
            placeholder="Ask MNEMOS / Gemini about this star..."
            className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 outline-none"
          />
          <button
            type="button"
            onClick={() => setShowKeyInput((v) => !v)}
            title="Configure optional Gemini API Key"
            className="p-1 text-slate-500 hover:text-sky-300 transition cursor-pointer shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5" />
          </button>
          <button
            type="submit"
            disabled={isAsking || !chatQuestion.trim()}
            className="p-1 text-sky-400 hover:text-sky-300 disabled:opacity-40 transition cursor-pointer shrink-0"
          >
            {isAsking ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

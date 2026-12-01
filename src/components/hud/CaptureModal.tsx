import React, { useState, useEffect } from 'react';
import { X, Plus, Sparkles, Lightbulb, Compass, MessageSquare, BookOpen, Tag, Link as LinkIcon } from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType, SourceType } from '../../types';

const CATEGORY_OPTIONS: { id: CategoryType; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { id: 'ideas', label: 'Idea', icon: Lightbulb, color: 'border-cyan-500/60 text-cyan-400 bg-cyan-500/10' },
  { id: 'reflections', label: 'Reflection', icon: Compass, color: 'border-amber-500/60 text-amber-400 bg-amber-500/10' },
  { id: 'conversations', label: 'Conversation', icon: MessageSquare, color: 'border-fuchsia-500/60 text-fuchsia-400 bg-fuchsia-500/10' },
  { id: 'knowledge', label: 'Knowledge', icon: BookOpen, color: 'border-emerald-500/60 text-emerald-400 bg-emerald-500/10' },
];

export const CaptureModal: React.FC = () => {
  const { isCaptureModalOpen, closeCaptureModal, flyToNode } = useSpatialStore();
  const { createNode } = useKnowledgeStore();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryType>('ideas');
  const [content, setContent] = useState('');
  const [sourceUri, setSourceUri] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [sourceType] = useState<SourceType>('notes');

  // Keyboard shortcut: Press Escape to close modal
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newNode = createNode({
      title,
      summary: content.slice(0, 120) + (content.length > 120 ? '...' : ''),
      rawContent: content,
      category,
      tags: tags.length > 0 ? tags : [category],
      sourceType,
      sourceUri: sourceUri.trim() || undefined,
    });

    // Reset fields & close
    setTitle('');
    setContent('');
    setSourceUri('');
    setTags([]);
    setTagInput('');
    closeCaptureModal();

    // Fly camera directly to newly spawned node in 3D space!
    flyToNode(newNode.id, newNode.position);
  };

  if (!isCaptureModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl shadow-sky-950/40 p-6 overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Glow accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-emerald-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Capture New Thought</h2>
              <p className="text-xs text-slate-400">Spawn a new star in your visual constellation</p>
            </div>
          </div>
          <button
            onClick={closeCaptureModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Thought Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Quantum Computing Notes, Studio Lighting Setup..."
              className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30"
            />
          </div>

          {/* Category Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Celestial Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-medium transition-all ${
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

          {/* Source URL / Link (YouTube, Blog, Web) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Source Link / URL <span className="text-slate-500 font-normal lowercase">(Optional: YouTube, Blog, Docs)</span>
            </label>
            <div className="relative flex items-center">
              <LinkIcon className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 pointer-events-none" />
              <input
                type="url"
                value={sourceUri}
                onChange={(e) => setSourceUri(e.target.value)}
                placeholder="https://youtube.com/watch?v=... or https://blog..."
                className="w-full pl-9 pr-3.5 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30 font-mono"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Topic Tags (for Synaptic Auto-linking)
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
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
                  placeholder="Type tag and press enter..."
                  className="w-full px-3.5 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/60"
                />
              </div>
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
              Note Content & Key Takeaways
            </label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Dump your thoughts, key points from the video/article, or reflection..."
              className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs font-mono text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30 resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={closeCaptureModal}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-gradient-to-r from-sky-400 to-cyan-300 hover:from-sky-300 hover:to-cyan-200 shadow-lg shadow-sky-500/20 transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Spawn Node</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

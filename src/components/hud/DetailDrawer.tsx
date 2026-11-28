import React from 'react';
import { X, Sparkles, Tag, Calendar } from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';

export const DetailDrawer: React.FC = () => {
  const { selectedNodeId, isDetailDrawerOpen, closeDetailDrawer } = useSpatialStore();
  const { nodes } = useKnowledgeStore();

  const activeNode = nodes.find((n) => n.id === selectedNodeId);

  if (!isDetailDrawerOpen || !activeNode) return null;

  return (
    <div className="absolute top-0 right-0 z-30 h-full w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border-l border-slate-800 shadow-2xl flex flex-col transition-all duration-300">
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
        </div>
        <button
          onClick={closeDetailDrawer}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight leading-snug">
            {activeNode.title}
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            {activeNode.summary}
          </p>
        </div>

        {/* Note Content */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="text-xs font-semibold uppercase text-slate-500 mb-2">
            Ingested Note Content
          </div>
          <p className="text-sm text-slate-300 leading-relaxed font-mono">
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
      </div>

      {/* AI Contextual Chat Bar */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700/80">
          <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
          <input
            type="text"
            placeholder="Ask Gemini about this thought..."
            className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 outline-none"
          />
        </div>
      </div>
    </div>
  );
};

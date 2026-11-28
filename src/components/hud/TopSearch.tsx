import React from 'react';
import { Search, Command } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';

export const TopSearch: React.FC = () => {
  const { searchQuery, setSearchQuery, nodes } = useKnowledgeStore();
  const { flyToNode } = useSpatialStore();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const match = nodes.find(
        (n) =>
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      if (match) {
        flyToNode(match.id, match.position);
      }
    }
  };

  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 w-full max-w-lg px-4">
      <div className="relative flex items-center bg-slate-900/70 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl shadow-sky-950/20 px-4 py-2.5 transition-all focus-within:border-sky-500/80 focus-within:ring-2 focus-within:ring-sky-500/20">
        <Search className="w-4 h-4 text-slate-400 mr-3 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search any thought, note, or transcript node..."
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 outline-none font-medium"
        />
        <div className="flex items-center gap-1.5 ml-2 shrink-0">
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800/80 border border-slate-700 rounded-md">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
        </div>
      </div>
    </div>
  );
};

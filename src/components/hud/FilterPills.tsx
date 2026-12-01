import React from 'react';
import { Lightbulb, MessageSquare, Compass, BookOpen, Navigation } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { useSpatialStore } from '../../store/useSpatialStore';
import { CategoryType } from '../../types';

interface FilterItem {
  id: CategoryType;
  label: string;
  dotColor: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CATEGORIES: FilterItem[] = [
  {
    id: 'ideas',
    label: 'Ideas',
    dotColor: 'bg-cyan-400',
    icon: Lightbulb,
  },
  {
    id: 'conversations',
    label: 'Conversations',
    dotColor: 'bg-fuchsia-400',
    icon: MessageSquare,
  },
  {
    id: 'reflections',
    label: 'Reflections',
    dotColor: 'bg-amber-400',
    icon: Compass,
  },
  {
    id: 'knowledge',
    label: 'Knowledge Base',
    dotColor: 'bg-emerald-400',
    icon: BookOpen,
  },
];

export const FilterPills: React.FC = () => {
  const { activeCategories, toggleCategory, nodes } = useKnowledgeStore();
  const { openBlueprint } = useSpatialStore();

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-2xl shadow-black/60 max-w-[95vw] overflow-x-auto">
      {/* Category Pills */}
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategories[cat.id];
        const count = nodes.filter((n) => n.category === cat.id).length;

        return (
          <button
            key={cat.id}
            onClick={() => toggleCategory(cat.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
              isActive
                ? 'bg-slate-900/90 text-slate-100 border border-slate-700/60 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 border border-transparent opacity-60'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full transition-all ${cat.dotColor} ${
                isActive ? 'shadow-sm shadow-current' : 'opacity-40'
              }`}
            />
            <Icon className="w-3.5 h-3.5 opacity-80 hidden sm:inline" />
            <span className="tracking-tight">{cat.label}</span>
            <span className="text-[11px] font-mono text-slate-400 ml-0.5">{count}</span>
          </button>
        );
      })}

      {/* Vertical Divider */}
      <div className="w-[1px] h-4 bg-slate-800 mx-1 shrink-0" />

      {/* Brain Blueprint Modal Button (From Magan Chin's Substack UI) */}
      <button
        onClick={openBlueprint}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-700/70 text-xs font-medium text-sky-300 transition shrink-0 cursor-pointer"
        title="Open Brain Blueprint & Lifecycle Guide"
      >
        <Navigation className="w-3.5 h-3.5 text-sky-400" />
        <span className="hidden md:inline">Brain Blueprint</span>
      </button>

      {/* WASD Indicator */}
      <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/50 border border-slate-800/80 text-[10px] font-mono font-semibold tracking-wider text-slate-400 shrink-0">
        <span>WASD</span>
      </div>
    </div>
  );
};

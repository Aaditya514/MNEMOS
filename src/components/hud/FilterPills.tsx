import React from 'react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType } from '../../types';

interface FilterItem {
  id: CategoryType;
  label: string;
  dotColor: string;
}

const CATEGORIES: FilterItem[] = [
  {
    id: 'ideas',
    label: 'Ideas',
    dotColor: 'bg-emerald-400', // In video: green dot for Ideas
  },
  {
    id: 'conversations',
    label: 'Conversations',
    dotColor: 'bg-fuchsia-400', // In video: purple/magenta dot
  },
  {
    id: 'reflections',
    label: 'Reflections',
    dotColor: 'bg-amber-400', // In video: orange/amber dot
  },
  {
    id: 'knowledge',
    label: 'Knowledge Base',
    dotColor: 'bg-sky-400', // In video: blue dot
  },
];

export const FilterPills: React.FC = () => {
  const { activeCategories, toggleCategory, nodes } = useKnowledgeStore();

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-2xl shadow-black/60">
      {/* Category Pills */}
      {CATEGORIES.map((cat) => {
        const isActive = activeCategories[cat.id];
        const count = nodes.filter((n) => n.category === cat.id).length;

        return (
          <button
            key={cat.id}
            onClick={() => toggleCategory(cat.id)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              isActive
                ? 'bg-slate-900/90 text-slate-100 border border-slate-700/60 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 border border-transparent opacity-60'
            }`}
          >
            {/* Category colored indicator circle */}
            <span
              className={`w-2 h-2 rounded-full transition-all ${cat.dotColor} ${
                isActive ? 'shadow-sm shadow-current' : 'opacity-40'
              }`}
            />
            <span className="tracking-tight">{cat.label}</span>
            <span className="text-[11px] font-mono text-slate-400 ml-0.5">{count}</span>
          </button>
        );
      })}

      {/* Vertical Divider */}
      <div className="w-[1px] h-4 bg-slate-800 mx-1" />

      {/* WASD Indicator (Matching Video Far-Right Anchor) */}
      <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/50 border border-slate-800/80 text-[10px] font-mono font-semibold tracking-wider text-slate-400">
        <span>WASD</span>
      </div>
    </div>
  );
};

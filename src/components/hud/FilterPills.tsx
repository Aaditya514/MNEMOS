import React from 'react';
import { Lightbulb, Compass, MessageSquare, BookOpen } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType } from '../../types';

interface FilterItem {
  id: CategoryType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  activeBg: string;
  activeBorder: string;
}

const CATEGORIES: FilterItem[] = [
  {
    id: 'ideas',
    label: 'Ideas',
    icon: Lightbulb,
    color: 'text-cyan-400',
    activeBg: 'bg-cyan-500/20',
    activeBorder: 'border-cyan-500/60',
  },
  {
    id: 'reflections',
    label: 'Reflections',
    icon: Compass,
    color: 'text-amber-400',
    activeBg: 'bg-amber-500/20',
    activeBorder: 'border-amber-500/60',
  },
  {
    id: 'conversations',
    label: 'Conversations',
    icon: MessageSquare,
    color: 'text-fuchsia-400',
    activeBg: 'bg-fuchsia-500/20',
    activeBorder: 'border-fuchsia-500/60',
  },
  {
    id: 'knowledge',
    label: 'Knowledge Base',
    icon: BookOpen,
    color: 'text-emerald-400',
    activeBg: 'bg-emerald-500/20',
    activeBorder: 'border-emerald-500/60',
  },
];

export const FilterPills: React.FC = () => {
  const { activeCategories, toggleCategory, nodes } = useKnowledgeStore();

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-2 bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-2xl">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategories[cat.id];
        const count = nodes.filter((n) => n.category === cat.id).length;

        return (
          <button
            key={cat.id}
            onClick={() => toggleCategory(cat.id)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              isActive
                ? `${cat.activeBg} ${cat.activeBorder} ${cat.color} border shadow-lg`
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{cat.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                isActive ? 'bg-slate-900/60 text-slate-200' : 'bg-slate-800 text-slate-500'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
};

import React, { useEffect } from 'react';
import {
  Home,
  Lightbulb,
  MessageSquare,
  BookOpen,
  Compass,
  Anchor,
  ArrowRight,
  Plus,
  X,
  FileText,
} from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType, VillageZoneId } from '../../types';

const ZONE_META: Record<
  VillageZoneId,
  {
    title: string;
    subtitle: string;
    category?: CategoryType;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  stave: {
    title: 'Grand Stave Hall',
    subtitle: 'Home Command Hub • Recent Thoughts & Capture',
    accent: 'border-amber-500/50 text-amber-300',
    icon: Home,
  },
  ideas: {
    title: "Builder's Forge",
    subtitle: 'Ideas Workshop • Creative Sparks & Projects',
    category: 'ideas',
    accent: 'border-cyan-500/50 text-cyan-300',
    icon: Lightbulb,
  },
  conversations: {
    title: 'Mead Hall & Hearth',
    subtitle: 'Conversations • Transcripts, Videos & Talks',
    category: 'conversations',
    accent: 'border-fuchsia-500/50 text-fuchsia-300',
    icon: MessageSquare,
  },
  knowledge: {
    title: "Elder's Archive",
    subtitle: 'Knowledge Base • PDFs, Docs & References',
    category: 'knowledge',
    accent: 'border-emerald-500/50 text-emerald-300',
    icon: BookOpen,
  },
  reflections: {
    title: 'Cliffside Runestones',
    subtitle: 'Reflections Shrine • Journals & Daily Notes',
    category: 'reflections',
    accent: 'border-yellow-500/50 text-yellow-300',
    icon: Compass,
  },
  dock: {
    title: 'Fjord Longship Dock',
    subtitle: 'Incoming Voyage • External Links & PDF Imports',
    accent: 'border-sky-500/50 text-sky-300',
    icon: Anchor,
  },
};

export const HouseEntryHUD: React.FC = () => {
  const {
    enteredZone,
    clearEnteredZone,
    flyToNode,
    openCaptureModal,
    isCaptureModalOpen,
  } = useSpatialStore();
  const { nodes } = useKnowledgeStore();

  // Press 'E' at any doorway to open Capture/Upload right into that zone
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key.toLowerCase() === 'e' && enteredZone && !isCaptureModalOpen) {
        e.preventDefault();
        openCaptureModal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enteredZone, isCaptureModalOpen, openCaptureModal]);

  if (!enteredZone) return null;

  const meta = ZONE_META[enteredZone];
  const Icon = meta.icon;

  const houseNodes = meta.category
    ? nodes.filter((n) => n.category === meta.category)
    : [...nodes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4);

  return (
    <aside
      className={`fixed bottom-24 left-5 z-20 w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl bg-slate-950/90 backdrop-blur-2xl border ${meta.accent} shadow-2xl shadow-black/70 overflow-hidden transition-all`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 p-3.5 border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-slate-900 border border-slate-700/70 shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-100 truncate">
              Inside {meta.title}
            </div>
            <div className="text-[10px] text-slate-400 truncate">{meta.subtitle}</div>
          </div>
        </div>

        <button
          onClick={clearEnteredZone}
          className="p-1 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Inside House Contents */}
      <div className="p-3 space-y-1.5 max-h-52 overflow-y-auto">
        {houseNodes.length === 0 ? (
          <div className="text-[11px] text-slate-500 py-3 text-center">
            No thoughts stored in this house yet.
          </div>
        ) : (
          houseNodes.map((node) => (
            <button
              key={node.id}
              onClick={() => flyToNode(node.id, node.position)}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-900/70 hover:bg-slate-800/90 border border-slate-800/80 hover:border-slate-600 text-left transition group cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                {node.sourceType === 'pdf' ? (
                  <FileText className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                ) : (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: node.colorHex }}
                  />
                )}
                <span className="text-xs font-medium text-slate-200 truncate group-hover:text-white">
                  {node.title}
                </span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 transition shrink-0" />
            </button>
          ))
        )}
      </div>

      {/* Footer Quick Action */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-t border-slate-800/80 bg-slate-900/40">
        <span className="text-[10px] text-slate-400 font-mono">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200">E</kbd> to store here
        </span>
        <button
          onClick={() => openCaptureModal()}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-400/90 hover:bg-emerald-300 text-slate-950 text-[11px] font-semibold transition cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          Add / PDF
        </button>
      </div>
    </aside>
  );
};

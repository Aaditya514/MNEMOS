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
  DoorOpen,
} from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CategoryType, VillageZoneId } from '../../types';
import { sceneTransitionManager } from '../../game/controllers/SceneTransitionManager';
import { isEnterableBuilding } from '../../game/data/interiorsRegistry';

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
    title: "Traveler's Home",
    subtitle: 'Personal Cabin • 3D Interior, Desk, Chest & Hearth',
    accent: 'border-amber-500/50 text-amber-300',
    icon: Home,
  },
  ideas: {
    title: "Blacksmith's Forge",
    subtitle: 'Ideas Workshop • Creative Sparks & Projects',
    category: 'ideas',
    accent: 'border-cyan-500/50 text-cyan-300',
    icon: Lightbulb,
  },
  conversations: {
    title: 'Mead Longhouse',
    subtitle: 'Conversations • Transcripts, Videos & Talks',
    category: 'conversations',
    accent: 'border-fuchsia-500/50 text-fuchsia-300',
    icon: MessageSquare,
  },
  knowledge: {
    title: "Elder's Library",
    subtitle: 'Knowledge Base • PDFs, Docs & References',
    category: 'knowledge',
    accent: 'border-emerald-500/50 text-emerald-300',
    icon: BookOpen,
  },
  reflections: {
    title: 'Runestone Sanctuary',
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
    isBlueprintOpen,
    isIndoor,
    isOnBoat,
    nearBoat,
    setOnBoat,
    cameraPreset,
    setCameraPreset,
  } = useSpatialStore();
  const { nodes } = useKnowledgeStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (isIndoor || isCaptureModalOpen || isBlueprintOpen) return;
      if (e.key.toLowerCase() === 'e') {
        if (isOnBoat) {
          e.preventDefault();
          setOnBoat(false);
          return;
        }
        if (nearBoat || enteredZone === 'dock') {
          e.preventDefault();
          if (cameraPreset !== 'walk') {
            setCameraPreset('walk');
          }
          setOnBoat(true);
          return;
        }
        if (!enteredZone) return;
        e.preventDefault();
        if (isEnterableBuilding(enteredZone)) {
          sceneTransitionManager.enterInterior(enteredZone);
        } else {
          openCaptureModal();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    enteredZone,
    isCaptureModalOpen,
    isBlueprintOpen,
    isIndoor,
    isOnBoat,
    nearBoat,
    setOnBoat,
    cameraPreset,
    setCameraPreset,
    openCaptureModal,
  ]);

  if (isIndoor) return null;

  if (isOnBoat) {
    return (
      <aside className="fixed bottom-24 left-5 z-20 rounded-2xl bg-slate-950/90 backdrop-blur-2xl border border-sky-400/50 text-sky-200 shadow-2xl shadow-black/70 px-4 py-3 flex items-center gap-4">
        <div className="p-2 rounded-xl bg-slate-900 border border-sky-500/40 shrink-0">
          <Anchor className="w-4 h-4 text-sky-300" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-100">Sailing Viking Longship</div>
          <div className="text-[10px] text-slate-400 font-mono">
            W/S Move • A/D Steer • Shift Boost
          </div>
        </div>
        <button
          onClick={() => setOnBoat(false)}
          className="px-3 py-1.5 rounded-lg bg-sky-400/95 hover:bg-sky-300 text-slate-950 text-[11px] font-semibold transition cursor-pointer shrink-0"
        >
          Disembark [E]
        </button>
      </aside>
    );
  }

  if (!enteredZone) {
    if (!nearBoat) return null;
    return (
      <aside className="fixed bottom-24 left-5 z-20 rounded-2xl bg-slate-950/90 backdrop-blur-2xl border border-sky-400/50 text-sky-200 shadow-2xl shadow-black/70 px-4 py-3 flex items-center gap-3">
        <div className="p-2 rounded-xl bg-slate-900 border border-sky-500/40 shrink-0">
          <Anchor className="w-4 h-4 text-sky-300" />
        </div>
        <div className="text-xs font-semibold text-slate-100">Viking Longship</div>
        <button
          onClick={() => {
            if (cameraPreset !== 'walk') setCameraPreset('walk');
            setOnBoat(true);
          }}
          className="px-3 py-1.5 rounded-lg bg-sky-400/95 hover:bg-sky-300 text-slate-950 text-[11px] font-semibold transition cursor-pointer shrink-0"
        >
          Board Boat [E]
        </button>
      </aside>
    );
  }

  const meta = ZONE_META[enteredZone];
  const Icon = meta.icon;

  const houseNodes = meta.category
    ? nodes.filter((n) => n.category === meta.category)
    : [...nodes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4);

  return (
    <aside
      className={`fixed bottom-24 left-5 z-20 w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl bg-slate-950/90 backdrop-blur-2xl border ${meta.accent} shadow-2xl shadow-black/70 overflow-hidden transition-all`}
    >
      <div className="flex items-start justify-between gap-2 p-3.5 border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-slate-900 border border-slate-700/70 shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-100 truncate">
              At {meta.title}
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

      <div className="p-3 space-y-1.5 max-h-52 overflow-y-auto">
        {houseNodes.length === 0 ? (
          <div className="text-[11px] text-slate-500 py-3 text-center">
            No thoughts stored in this building yet.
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

      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-t border-slate-800/80 bg-slate-900/40">
        {isEnterableBuilding(enteredZone) ? (
          <>
            <button
              onClick={() => sceneTransitionManager.enterInterior(enteredZone)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400/95 hover:bg-amber-300 text-slate-950 text-[11px] font-semibold transition cursor-pointer"
            >
              <DoorOpen className="w-3.5 h-3.5" />
              Enter Interior [E]
            </button>
            <button
              onClick={() => openCaptureModal()}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add Note
            </button>
          </>
        ) : enteredZone === 'dock' ? (
          <>
            <button
              onClick={() => {
                if (cameraPreset !== 'walk') setCameraPreset('walk');
                setOnBoat(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-400/95 hover:bg-sky-300 text-slate-950 text-[11px] font-semibold transition cursor-pointer"
            >
              <Anchor className="w-3.5 h-3.5" />
              Board Boat [E]
            </button>
            <button
              onClick={() => openCaptureModal()}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add / PDF
            </button>
          </>
        ) : (
          <>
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
          </>
        )}
      </div>
    </aside>
  );
};

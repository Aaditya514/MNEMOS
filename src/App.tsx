import React, { useEffect } from 'react';
import { Plus, RotateCcw, Sparkles } from 'lucide-react';
import { Scene } from './components/3d/Scene';
import { TopSearch } from './components/hud/TopSearch';
import { FilterPills } from './components/hud/FilterPills';
import { DetailDrawer } from './components/hud/DetailDrawer';
import { CaptureModal } from './components/hud/CaptureModal';
import { useSpatialStore } from './store/useSpatialStore';
import { useKnowledgeStore } from './store/useKnowledgeStore';

export const App: React.FC = () => {
  const { openCaptureModal, isCaptureModalOpen } = useSpatialStore();
  const { nodes, resetToSampleData } = useKnowledgeStore();

  // Global hotkey 'N' or 'C' to quickly capture thought
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isInputFocused = activeTag === 'input' || activeTag === 'textarea';

      if ((e.key.toLowerCase() === 'n' || e.key.toLowerCase() === 'c') && !isInputFocused && !isCaptureModalOpen) {
        e.preventDefault();
        openCaptureModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCaptureModal, isCaptureModalOpen]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* 2D Glassmorphic HUD Layers */}
      <TopSearch />
      <FilterPills />
      <DetailDrawer />
      <CaptureModal />

      {/* Floating Brand Badge (Top-Left) */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-2.5 px-3.5 py-2 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-xl pointer-events-none">
        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
        <h1 className="text-xs font-bold tracking-wider uppercase text-slate-200">
          MNEMOS <span className="text-slate-500 font-normal">v0.2.0</span>
        </h1>
      </div>

      {/* Quick Action: Capture Thought Button (Top-Right) */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-2">
        <button
          onClick={openCaptureModal}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-500/80 to-cyan-500/80 hover:from-sky-400 hover:to-cyan-400 text-slate-950 font-semibold text-xs rounded-2xl shadow-lg shadow-sky-500/25 backdrop-blur-xl border border-sky-400/30 transition active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Capture Thought</span>
          <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[9px] font-mono bg-slate-950/30 rounded border border-slate-900/30">
            N
          </kbd>
        </button>
      </div>

      {/* Empty Sky State Banner */}
      {nodes.length === 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-full max-w-sm p-6 rounded-2xl bg-slate-900/85 backdrop-blur-xl border border-slate-800 text-center shadow-2xl">
          <div className="mx-auto w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-3">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-100">Your Sky Constellation Is Empty</h2>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Capture a new thought or restore the starter constellation nodes.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={openCaptureModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Capture Thought
            </button>
            <button
              onClick={resetToSampleData}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Sample
            </button>
          </div>
        </div>
      )}

      {/* 3D WebGL Spatial Canvas */}
      <Scene />
    </main>
  );
};

export default App;

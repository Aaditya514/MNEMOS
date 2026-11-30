import React, { useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Scene } from './components/3d/Scene';
import { TopSearch } from './components/hud/TopSearch';
import { FilterPills } from './components/hud/FilterPills';
import { DetailDrawer } from './components/hud/DetailDrawer';
import { CaptureModal } from './components/hud/CaptureModal';
import { useSpatialStore } from './store/useSpatialStore';

export const App: React.FC = () => {
  const { openCaptureModal, isCaptureModalOpen } = useSpatialStore();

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
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans">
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
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-sky-500/80 to-cyan-500/80 hover:from-sky-400 hover:to-cyan-400 text-slate-950 font-semibold text-xs rounded-2xl shadow-lg shadow-sky-500/25 backdrop-blur-xl border border-sky-400/30 transition active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Capture Thought</span>
          <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[9px] font-mono bg-slate-950/30 rounded border border-slate-900/30">
            N
          </kbd>
        </button>
      </div>

      {/* Instructions HUD Pill (Bottom-Left) */}
      <div className="absolute bottom-6 left-6 z-20 hidden md:flex items-center gap-3 px-3 py-1.5 bg-slate-900/50 backdrop-blur-md border border-slate-800/50 rounded-xl text-[11px] text-slate-400">
        <span><strong className="text-slate-300">Drag</strong> to Orbit</span>
        <span>•</span>
        <span><strong className="text-slate-300">Click Node</strong> to Inspect</span>
        <span>•</span>
        <span><strong className="text-slate-300">N</strong> to Capture</span>
        <span>•</span>
        <span><strong className="text-slate-300">Ctrl+K</strong> to Search</span>
      </div>

      {/* 3D WebGL Spatial Canvas */}
      <Scene />
    </main>
  );
};

export default App;

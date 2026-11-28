import React from 'react';
import { Scene } from './components/3d/Scene';
import { TopSearch } from './components/hud/TopSearch';
import { FilterPills } from './components/hud/FilterPills';
import { DetailDrawer } from './components/hud/DetailDrawer';

export const App: React.FC = () => {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans">
      {/* 2D Glassmorphic HUD Layers */}
      <TopSearch />
      <FilterPills />
      <DetailDrawer />

      {/* Floating Brand Badge */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-2.5 px-3.5 py-2 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl pointer-events-none">
        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
        <h1 className="text-xs font-bold tracking-wider uppercase text-slate-200">
          MNEMOS <span className="text-slate-500 font-normal">v0.1.0</span>
        </h1>
      </div>

      {/* Instructions HUD Pill */}
      <div className="absolute bottom-6 left-6 z-20 hidden md:flex items-center gap-3 px-3 py-1.5 bg-slate-900/50 backdrop-blur-md border border-slate-800/50 rounded-xl text-[11px] text-slate-400">
        <span><strong className="text-slate-300">Left Click + Drag</strong> to Orbit</span>
        <span>•</span>
        <span><strong className="text-slate-300">Click Node</strong> to Inspect</span>
        <span>•</span>
        <span><strong className="text-slate-300">Scroll</strong> to Zoom</span>
      </div>

      {/* 3D WebGL Spatial Canvas */}
      <Scene />
    </main>
  );
};

export default App;

import React, { useEffect, useState } from 'react';
import { Plus, Home, Sparkles, Tag, UploadCloud } from 'lucide-react';
import { Scene } from './components/3d/Scene';
import { TopSearch } from './components/hud/TopSearch';
import { FilterPills } from './components/hud/FilterPills';
import { DetailDrawer } from './components/hud/DetailDrawer';
import { CaptureModal } from './components/hud/CaptureModal';
import { BrainBlueprintModal } from './components/hud/BrainBlueprintModal';
import { useSpatialStore } from './store/useSpatialStore';
import { useKnowledgeStore } from './store/useKnowledgeStore';

export const App: React.FC = () => {
  const {
    openCaptureModal,
    isCaptureModalOpen,
    cameraPreset,
    setCameraPreset,
    showAllLabels,
    toggleShowAllLabels,
  } = useSpatialStore();
  const { nodes } = useKnowledgeStore();

  const [isDraggingFileOverCanvas, setIsDraggingFileOverCanvas] = useState(false);

  const docCount = nodes.filter(
    (n) => n.sourceType === 'pdf' || n.sourceType === 'markdown' || !!n.fileMetadata
  ).length;

  // Global hotkey 'N' or 'C' to quickly capture/upload
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isInputFocused =
        activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      if (
        (e.key.toLowerCase() === 'n' || e.key.toLowerCase() === 'c') &&
        !isInputFocused &&
        !isCaptureModalOpen
      ) {
        e.preventDefault();
        openCaptureModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCaptureModal, isCaptureModalOpen]);

  return (
    <main
      className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setIsDraggingFileOverCanvas(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) {
          setIsDraggingFileOverCanvas(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFileOverCanvas(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
          openCaptureModal(file);
        }
      }}
    >
      {/* Global Drag & Drop PDF / Docs Overlay */}
      {isDraggingFileOverCanvas && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-md border-2 border-dashed border-cyan-400/80 m-4 rounded-3xl pointer-events-none">
          <div className="p-4 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 mb-3">
            <UploadCloud className="w-10 h-10 animate-bounce" />
          </div>
          <h2 className="text-xl font-bold text-slate-100">
            Drop PDF or Documentation File
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Extracts text & tags locally and spawns a new Star in your Brain Galaxy
          </p>
        </div>
      )}

      {/* Top Cyber-Luxury HUD Bar */}
      <header className="absolute top-5 left-5 right-5 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Left: Brand & Local Vault Status Badge */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2.5 px-3.5 py-2 bg-slate-900/75 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-xl">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h1 className="text-xs font-bold tracking-wider uppercase text-slate-200">
              MNEMOS
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 pl-2 ml-1 border-l border-slate-800 text-[11px] font-mono text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {nodes.length} Stars • {docCount} Docs
            </span>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 flex justify-center min-w-[240px]">
          <TopSearch />
        </div>

        {/* Right: Camera Presets + Labels Toggle + Capture/Upload Button */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Camera Preset Switcher (Studio View vs Galaxy Orbit) */}
          <div className="hidden lg:flex items-center p-1 bg-slate-900/80 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-xl">
            <button
              onClick={() => setCameraPreset('studio')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'studio'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Studio</span>
            </button>
            <button
              onClick={() => setCameraPreset('galaxy')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'galaxy' || cameraPreset === 'focused'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Galaxy</span>
            </button>
          </div>

          {/* Anti-Clutter Label Mode Toggle */}
          <button
            onClick={toggleShowAllLabels}
            className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-medium backdrop-blur-xl border transition cursor-pointer ${
              showAllLabels
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : 'bg-slate-900/75 text-slate-400 hover:text-slate-200 border-slate-800/90'
            }`}
            title="Toggle between On-Demand Anti-Clutter Labels and Show All Labels"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{showAllLabels ? 'Labels: All' : 'Labels: Auto'}</span>
          </button>

          {/* Capture / Upload PDF Action */}
          <button
            onClick={() => openCaptureModal()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-400 to-cyan-300 hover:from-sky-300 hover:to-cyan-200 text-slate-950 font-semibold text-xs rounded-2xl shadow-lg shadow-sky-500/25 transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Capture / PDF</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-slate-950/20 rounded border border-slate-950/20">
              N
            </kbd>
          </button>
        </div>
      </header>

      {/* Other Glassmorphic Modals & Drawers */}
      <FilterPills />
      <DetailDrawer />
      <CaptureModal />
      <BrainBlueprintModal />

      {/* 3D WebGL Spatial Canvas */}
      <Scene />
    </main>
  );
};

export default App;

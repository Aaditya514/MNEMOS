import React, { useEffect, useState } from 'react';
import { Plus, Home, Sparkles, Tag, UploadCloud, RotateCcw, Footprints } from 'lucide-react';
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
  const { nodes, resetToSampleData } = useKnowledgeStore();

  const [isDraggingFileOverCanvas, setIsDraggingFileOverCanvas] = useState(false);

  const docCount = nodes.filter(
    (n) => n.sourceType === 'pdf' || n.sourceType === 'markdown' || !!n.fileMetadata
  ).length;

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
      if (e.key === 'Tab' && !isInputFocused && !isCaptureModalOpen) {
        e.preventDefault();
        setCameraPreset(cameraPreset === 'village' ? 'sky' : 'village');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCaptureModal, isCaptureModalOpen, cameraPreset, setCameraPreset]);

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
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-md border-2 border-dashed border-emerald-400/80 m-4 rounded-3xl pointer-events-none">
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 mb-3">
            <UploadCloud className="w-10 h-10 animate-bounce" />
          </div>
          <h2 className="text-xl font-bold text-slate-100">
            Drop PDF or Documentation File
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Extracts text & tags locally and sends a Lantern to your Vinland Memory Village
          </p>
        </div>
      )}

      {/* Top Cyber-Luxury HUD Bar */}
      <header className="absolute top-5 left-5 right-5 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Left: Brand & Local Village Status Badge */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2.5 px-3.5 py-2 bg-slate-950/75 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-xl">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-xs font-bold tracking-wider uppercase text-slate-200">
              MNEMOS <span className="text-slate-500 font-normal">v0.3.0</span>
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 pl-2 ml-1 border-l border-slate-800 text-[11px] font-mono text-emerald-400">
              {nodes.length} Lanterns • {docCount} Docs
            </span>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 flex justify-center min-w-[240px]">
          <TopSearch />
        </div>

        {/* Right: Camera Presets + Labels Toggle + Capture/Upload Button */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Camera Preset Switcher (Village / Walk / Sky) */}
          <div className="hidden lg:flex items-center p-1 bg-slate-950/80 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-xl">
            <button
              onClick={() => setCameraPreset('village')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'village'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Village</span>
            </button>
            <button
              onClick={() => setCameraPreset('walk')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'walk'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              <span>Walk</span>
            </button>
            <button
              onClick={() => setCameraPreset('sky')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'sky' || cameraPreset === 'focused'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Aurora Sky</span>
            </button>
          </div>

          {/* Anti-Clutter Label Mode Toggle */}
          <button
            onClick={toggleShowAllLabels}
            className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-medium backdrop-blur-xl border transition cursor-pointer ${
              showAllLabels
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : 'bg-slate-950/75 text-slate-400 hover:text-slate-200 border-slate-800/90'
            }`}
            title="Toggle between On-Demand Anti-Clutter Labels and Show All Labels"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{showAllLabels ? 'Labels: All' : 'Labels: Auto'}</span>
          </button>

          {/* Capture / Upload PDF Action */}
          <button
            onClick={() => openCaptureModal()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-400 to-cyan-300 hover:from-emerald-300 hover:to-cyan-200 text-slate-950 font-semibold text-xs rounded-2xl shadow-lg shadow-emerald-500/20 transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Capture / PDF</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-slate-950/20 rounded border border-slate-950/20">
              N
            </kbd>
          </button>
        </div>
      </header>

      {/* Empty Sky State Banner */}
      {nodes.length === 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-full max-w-sm p-6 rounded-2xl bg-slate-900/85 backdrop-blur-xl border border-slate-800 text-center shadow-2xl">
          <div className="mx-auto w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-100">Your Village Sky Is Quiet</h2>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Capture a new thought, drop a PDF, or restore the starter village notes.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => openCaptureModal()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Capture / PDF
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

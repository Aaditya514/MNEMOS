import React, { useEffect, useState } from 'react';
import {
  Plus,
  Home,
  Sparkles,
  Tag,
  UploadCloud,
  RotateCcw,
  Footprints,
  Sun,
  Moon,
} from 'lucide-react';
import { Scene } from './components/3d/Scene';
import { TopSearch } from './components/hud/TopSearch';
import { FilterPills } from './components/hud/FilterPills';
import { DetailDrawer } from './components/hud/DetailDrawer';
import { CaptureModal } from './components/hud/CaptureModal';
import { BrainBlueprintModal } from './components/hud/BrainBlueprintModal';
import { HouseEntryHUD } from './components/hud/HouseEntryHUD';
import { ExplorationHUD } from './components/hud/ExplorationHUD';
import { useSpatialStore } from './store/useSpatialStore';
import { useKnowledgeStore } from './store/useKnowledgeStore';
import { sceneTransitionManager } from './game/controllers/SceneTransitionManager';

const TransitionFadeOverlay: React.FC = () => {
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    return sceneTransitionManager.subscribe((nextOpacity) => {
      setOpacity(nextOpacity);
    });
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950 pointer-events-none transition-opacity duration-300"
      style={{ opacity }}
    />
  );
};

export const App: React.FC = () => {
  const {
    openCaptureModal,
    isCaptureModalOpen,
    cameraPreset,
    setCameraPreset,
    toggleCameraPerspective,
    showAllLabels,
    toggleShowAllLabels,
    timeOfDay,
    toggleTimeOfDay,
  } = useSpatialStore();
  const { nodes, resetToSampleData } = useKnowledgeStore();

  const [isDraggingFileOverCanvas, setIsDraggingFileOverCanvas] = useState(false);

  const isMorning = timeOfDay === 'morning';
  const docCount = nodes.filter(
    (n) => n.sourceType === 'pdf' || n.sourceType === 'markdown' || !!n.fileMetadata
  ).length;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isInputFocused =
        activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      if (isInputFocused || isCaptureModalOpen) return;

      const key = e.key.toLowerCase();
      if (key === 'n' || key === 'c') {
        e.preventDefault();
        openCaptureModal();
      } else if (key === 'm') {
        e.preventDefault();
        toggleTimeOfDay();
      } else if (key === 'v') {
        e.preventDefault();
        if (cameraPreset !== 'walk') {
          setCameraPreset('walk');
        } else {
          toggleCameraPerspective();
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        setCameraPreset(cameraPreset === 'village' ? 'sky' : 'village');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    openCaptureModal,
    isCaptureModalOpen,
    cameraPreset,
    setCameraPreset,
    toggleCameraPerspective,
    toggleTimeOfDay,
  ]);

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
            Extracts text &amp; tags locally and spawns a Lantern in your Vinland Memory Village
          </p>
        </div>
      )}

      {/* Top Nordic-Cyber Glass HUD Bar */}
      <header className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2.5 pointer-events-none">
        {/* Left: Brand & Live Village Status Pill */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2.5 px-3.5 py-2 bg-slate-950/75 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl">
            <span
              className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                isMorning ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
            <h1 className="text-xs font-bold tracking-wider uppercase text-slate-100">
              MNEMOS <span className="text-slate-400 font-normal">v1.0.0</span>
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 pl-2.5 ml-0.5 border-l border-white/10 text-[11px] font-mono text-emerald-300">
              {nodes.length} Lanterns • {docCount} Docs
            </span>
          </div>
        </div>

        {/* Center: Glass Search Bar */}
        <div className="flex-1 flex justify-center min-w-[230px]">
          <TopSearch />
        </div>

        {/* Right: Morning/Night + Camera Presets + Labels + Capture/PDF */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Morning / Aurora Night Switcher */}
          <button
            onClick={(e) => {
              e.currentTarget.blur();
              toggleTimeOfDay();
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-medium backdrop-blur-2xl border shadow-xl transition cursor-pointer ${
              isMorning
                ? 'bg-amber-400/20 text-amber-200 border-amber-300/50 hover:bg-amber-400/30'
                : 'bg-slate-950/75 text-indigo-200 border-white/10 hover:border-indigo-400/50'
            }`}
            title="Switch between Morning Sun and Aurora Night (Hotkey: M)"
          >
            {isMorning ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">Morning</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-300" />
                <span className="hidden sm:inline">Night</span>
              </>
            )}
          </button>

          {/* Camera Preset Switcher (Village / Walk / Sky) */}
          <div className="hidden lg:flex items-center p-1 bg-slate-950/75 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-xl">
            <button
              onClick={(e) => {
                e.currentTarget.blur();
                setCameraPreset('village');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'village'
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Village</span>
            </button>
            <button
              onClick={(e) => {
                e.currentTarget.blur();
                setCameraPreset('walk');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'walk'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              <span>Walk</span>
            </button>
            <button
              onClick={(e) => {
                e.currentTarget.blur();
                setCameraPreset('sky');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                cameraPreset === 'sky' || cameraPreset === 'focused'
                  ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sky</span>
            </button>
          </div>

          {/* Anti-Clutter Label Toggle */}
          <button
            onClick={(e) => {
              e.currentTarget.blur();
              toggleShowAllLabels();
            }}
            className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-medium backdrop-blur-2xl border shadow-xl transition cursor-pointer ${
              showAllLabels
                ? 'bg-sky-500/25 text-sky-200 border-sky-400/50'
                : 'bg-slate-950/75 text-slate-300 hover:text-white border-white/10'
            }`}
            title="Toggle between On-Demand Anti-Clutter Labels and Show All Labels"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{showAllLabels ? 'Labels: All' : 'Labels: Auto'}</span>
          </button>

          {/* Capture / Upload PDF Action */}
          <button
            onClick={() => openCaptureModal()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-400 to-cyan-300 hover:from-emerald-300 hover:to-cyan-200 text-slate-950 font-semibold text-xs rounded-2xl shadow-lg shadow-emerald-500/25 transition active:scale-95 cursor-pointer"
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
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-full max-w-sm p-6 rounded-2xl bg-slate-950/90 backdrop-blur-2xl border border-white/10 text-center shadow-2xl">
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

      {/* Contextual House Entry Panel + Glassmorphic HUD Overlays */}
      <HouseEntryHUD />
      <ExplorationHUD />
      <FilterPills />
      <DetailDrawer />
      <CaptureModal />
      <BrainBlueprintModal />

      {/* 3D WebGL Spatial Canvas */}
      <Scene />
      <TransitionFadeOverlay />
    </main>
  );
};

export default App;

import React, { useEffect } from 'react';
import { X, Compass, Sparkles, UploadCloud, GitBranch, Layers, RotateCcw } from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';

export const BrainBlueprintModal: React.FC = () => {
  const { isBlueprintOpen, closeBlueprint } = useSpatialStore();
  const { nodes, edges, resetToSampleData } = useKnowledgeStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isBlueprintOpen) closeBlueprint();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isBlueprintOpen, closeBlueprint]);

  if (!isBlueprintOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl shadow-cyan-950/40 p-6 overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-emerald-400" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">MNEMOS — Brain Blueprint</h2>
              <p className="text-xs text-slate-400">
                Spatial Memory Palace × Living Knowledge Universe
              </p>
            </div>
          </div>
          <button
            onClick={closeBlueprint}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-xs text-slate-300 leading-relaxed">
          {/* 4-Stage Knowledge Lifecycle */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              4-Stage Knowledge Lifecycle
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { step: '1. Capture', desc: 'Notes, PDFs, Docs & YouTube links', color: 'border-cyan-500/40 text-cyan-300' },
                { step: '2. Synthesize', desc: 'Auto-tags & [[WikiLinks]] cluster thoughts', color: 'border-amber-500/40 text-amber-300' },
                { step: '3. Spark', desc: 'Curved neural arcs reveal cross-galaxy ideas', color: 'border-fuchsia-500/40 text-fuchsia-300' },
                { step: '4. Ship', desc: 'Recall & synthesize faster from 3D space', color: 'border-emerald-500/40 text-emerald-300' },
              ].map((s) => (
                <div key={s.step} className={`p-3 rounded-xl bg-slate-950/60 border ${s.color}`}>
                  <div className="font-bold mb-1">{s.step}</div>
                  <div className="text-[11px] text-slate-400">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Tier Star Hierarchy & Galaxies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>3-Tier Star Hierarchy</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-400">
                <li>• <strong className="text-slate-200">Landmark Stars</strong> (3+ links): Large planetary ring + always-visible pill</li>
                <li>• <strong className="text-slate-200">Core Stars</strong> (1–2 links): Medium luminosity, pop-up label on hover/select</li>
                <li>• <strong className="text-slate-200">Satellites</strong> (0 links): Quiet outer-arm stars waiting for connections</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-2">
                <UploadCloud className="w-4 h-4 text-emerald-400" />
                <span>PDF & Documentation Ingestion</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-400">
                <li>• Drag & drop any <code className="text-slate-200">.pdf</code>, <code className="text-slate-200">.md</code>, or <code className="text-slate-200">.txt</code> onto the universe</li>
                <li>• Client-side PDF text extraction & keyword tag detection</li>
                <li>• Supports <code className="text-slate-200">[[WikiLinks]]</code> & external YouTube/blog links</li>
              </ul>
            </div>
          </div>

          {/* Navigation Controls & Live Stats */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-950/80 border border-slate-800/80">
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                <strong className="text-slate-100">{nodes.length}</strong> Stars
              </span>
              <span className="flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-fuchsia-400" />
                <strong className="text-slate-100">{edges.length}</strong> Neural Arcs
              </span>
              <span className="text-slate-500 hidden sm:inline">
                WASD to Fly • Drag to Orbit • Ctrl+K to Search • N to Capture
              </span>
            </div>

            <button
              onClick={() => {
                resetToSampleData();
                closeBlueprint();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Sample Galaxy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect } from 'react';
import { X, Compass, UploadCloud, GitBranch, Layers, RotateCcw, Footprints } from 'lucide-react';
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
      <div className="relative w-full max-w-2xl bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl shadow-emerald-950/40 p-6 overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-400" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                MNEMOS — Vinland Memory Village Blueprint
              </h2>
              <p className="text-xs text-slate-400">
                Nordic Coastal Settlement × Living Knowledge Constellation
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
          {/* Village Landmarks */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Village Districts &amp; Memory Anchors
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { name: 'Grand Stave Hall', desc: 'Center Home Hub — Click to Capture or Upload PDF', color: 'border-amber-500/40 text-amber-300' },
                { name: "Builder's Forge", desc: 'Ideas District — Cyan sky lanterns overhead', color: 'border-cyan-500/40 text-cyan-300' },
                { name: "Elder's Archive", desc: 'Knowledge Base — Uploaded PDFs & Markdown docs', color: 'border-emerald-500/40 text-emerald-300' },
                { name: 'Mead Hall & Hearth', desc: 'Conversations — Meeting notes & YouTube talks', color: 'border-fuchsia-500/40 text-fuchsia-300' },
                { name: 'Cliffside Runestones', desc: 'Reflections — Journals & quiet thoughts', color: 'border-yellow-500/40 text-yellow-300' },
                { name: 'Longship & Dock', desc: 'Incoming Voyage — External URLs & web imports', color: 'border-sky-500/40 text-sky-300' },
              ].map((s) => (
                <div key={s.name} className={`p-3 rounded-xl bg-slate-950/60 border ${s.color}`}>
                  <div className="font-bold mb-1">{s.name}</div>
                  <div className="text-[11px] text-slate-400">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Villager Messengers + PDF Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-2">
                <Footprints className="w-4 h-4 text-amber-400" />
                <span>Villager Messengers (Live Links)</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-400">
                <li>• Connected notes spawn <strong className="text-slate-200">villagers carrying lanterns</strong> walking out of one house and into the connected house</li>
                <li>• Selecting any sky lantern highlights its active messengers on the ground paths below</li>
                <li>• Walk your own avatar around the settlement with <strong className="text-slate-200">WASD</strong></li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2 font-semibold text-slate-200 mb-2">
                <UploadCloud className="w-4 h-4 text-emerald-400" />
                <span>PDF, Markdown &amp; Link Ingestion</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-400">
                <li>• Drag &amp; drop any <code className="text-slate-200">.pdf</code>, <code className="text-slate-200">.md</code>, or <code className="text-slate-200">.txt</code> anywhere onto the village</li>
                <li>• Browser PDF extraction pulls text, pages &amp; tags with zero server upload</li>
                <li>• Supports <code className="text-slate-200">[[WikiLinks]]</code>, YouTube URLs, and Markdown export</li>
              </ul>
            </div>
          </div>

          {/* Live Stats & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-950/80 border border-slate-800/80">
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <strong className="text-slate-100">{nodes.length}</strong> Sky Lanterns
              </span>
              <span className="flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-amber-400" />
                <strong className="text-slate-100">{edges.length}</strong> Villager Routes
              </span>
              <span className="text-slate-500 hidden sm:inline">
                WASD Walk • Tab Sky/Village • Ctrl+K Search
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
              Reset Sample Village
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

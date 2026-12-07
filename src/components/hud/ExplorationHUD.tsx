import React, { useEffect, useMemo } from 'react';
import { Compass, Eye, Lock, Unlock, User } from 'lucide-react';
import { useSpatialStore } from '../../store/useSpatialStore';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { CharacterInteractionController } from '../../game/controllers/CharacterInteractionController';
import { InteractiveObjectManager } from '../../game/controllers/InteractiveObjectManager';
import { sceneTransitionManager } from '../../game/controllers/SceneTransitionManager';
import { INTERIORS_REGISTRY, isEnterableBuilding } from '../../game/data/interiorsRegistry';
import { VillageZoneId } from '../../types';

const AREA_LABELS: Record<VillageZoneId, string> = {
  stave: "Traveler's Home",
  ideas: "Blacksmith's Forge",
  conversations: 'Mead Longhouse',
  knowledge: "Elder's Library",
  reflections: 'Runestone Sanctuary',
  dock: 'Fjord Longship Dock',
};

export const ExplorationHUD: React.FC = () => {
  const {
    cameraPreset,
    cameraPerspective,
    toggleCameraPerspective,
    avatarLocomotion,
    isPointerLocked,
    avatarPosition,
    enteredZone,
    isIndoor,
    activeInteriorId,
    isCaptureModalOpen,
    isBlueprintOpen,
    isDetailDrawerOpen,
    openCaptureModal,
    openBlueprint,
    toggleTimeOfDay,
    setCameraPreset,
  } = useSpatialStore();
  const { isolateCategory } = useKnowledgeStore();

  const interactionCtrl = useMemo(() => new CharacterInteractionController(), []);
  const interiorObjMgr = useMemo(() => new InteractiveObjectManager(), []);

  const nearbyInterior = isIndoor
    ? interiorObjMgr.getNearestInteractable(
        avatarPosition.x,
        avatarPosition.z,
        activeInteriorId
      )
    : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (cameraPreset !== 'walk' || !isIndoor) return;
      if (isCaptureModalOpen || isBlueprintOpen || isDetailDrawerOpen) return;

      if (e.key.toLowerCase() === 'e' && nearbyInterior) {
        e.preventDefault();
        switch (nearbyInterior.action) {
          case 'capture':
            openCaptureModal();
            break;
          case 'blueprint':
            openBlueprint();
            break;
          case 'filter_category': {
            if (isEnterableBuilding(activeInteriorId)) {
              const cat = INTERIORS_REGISTRY[activeInteriorId].category;
              if (cat) isolateCategory(cat);
            }
            openBlueprint();
            break;
          }
          case 'sky':
            sceneTransitionManager.exitInterior();
            setCameraPreset('sky');
            break;
          case 'toggle_time':
            toggleTimeOfDay();
            break;
          case 'exit':
            sceneTransitionManager.exitInterior();
            break;
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    cameraPreset,
    isIndoor,
    activeInteriorId,
    isCaptureModalOpen,
    isBlueprintOpen,
    isDetailDrawerOpen,
    nearbyInterior,
    openCaptureModal,
    openBlueprint,
    isolateCategory,
    toggleTimeOfDay,
    setCameraPreset,
  ]);

  if (cameraPreset !== 'walk') return null;
  if (isCaptureModalOpen || isBlueprintOpen || isDetailDrawerOpen) return null;

  const isFirstPerson = cameraPerspective === 'first_person';
  const activeLabel =
    isIndoor && isEnterableBuilding(activeInteriorId)
      ? `${INTERIORS_REGISTRY[activeInteriorId].title} (Interior)`
      : enteredZone
        ? AREA_LABELS[enteredZone]
        : 'Vinland Memory Village';
  const motionLabels = {
    idle: 'Idle',
    walk: 'Walking',
    run: 'Running',
    jump: 'Jumping',
    fall: 'Falling',
  } as const;
  const motionStatus = motionLabels[avatarLocomotion];

  const nearbyInteraction = isIndoor
    ? nearbyInterior
      ? { actionLabel: nearbyInterior.promptLabel }
      : null
    : interactionCtrl.getNearbyPrompt(
        avatarPosition.x,
        avatarPosition.z,
        enteredZone
      );

  return (
    <>
      {(isPointerLocked || isFirstPerson) && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-300/85 ring-4 ring-slate-950/35" />
        </div>
      )}

      {nearbyInteraction && (
        <div className="pointer-events-none fixed bottom-28 left-1/2 -translate-x-1/2 z-20">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-slate-950/85 backdrop-blur-2xl border border-amber-400/55 shadow-2xl text-xs font-medium text-amber-100">
            <kbd className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/50 text-amber-200 font-mono text-[11px] font-bold">
              E
            </kbd>
            <span>{nearbyInteraction.actionLabel}</span>
          </div>
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-20 flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <div className="pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-xl border border-white/10 shadow-xl text-xs">
            <Compass className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-semibold text-slate-100">{activeLabel}</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
              {motionStatus}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.currentTarget.blur();
              toggleCameraPerspective();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 backdrop-blur-xl border border-amber-400/35 hover:border-amber-300/60 shadow-xl text-xs font-medium text-amber-200 transition cursor-pointer"
            title="Switch Camera Perspective (Hotkey: V)"
          >
            {isFirstPerson ? (
              <Eye className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <User className="w-3.5 h-3.5 text-amber-300" />
            )}
            <span>{isFirstPerson ? '1st Person' : '3rd Person'}</span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-200 font-mono text-[10px]">
              V
            </kbd>
          </button>
        </div>

        <div className="pointer-events-none px-4 py-2.5 rounded-2xl bg-slate-950/75 backdrop-blur-xl border border-white/10 shadow-xl text-[11px] text-slate-300 space-y-1.5">
          <div className="grid grid-cols-2 gap-x-5 gap-y-1 text-center">
            <div className="flex items-center justify-between gap-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-100 font-mono text-[10px] font-semibold">
                WASD
              </kbd>
              <span className="text-slate-300">Movement</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-100 font-mono text-[10px] font-semibold">
                SHIFT
              </kbd>
              <span className="text-slate-300">Run</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-100 font-mono text-[10px] font-semibold">
                E
              </kbd>
              <span className={nearbyInteraction ? 'text-amber-300 font-medium' : 'text-slate-400'}>
                {isIndoor ? 'Interact / Exit' : 'Interact / Enter'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-100 font-mono text-[10px] font-semibold">
                V
              </kbd>
              <span className="text-slate-300">Change camera</span>
            </div>
          </div>

          <div className="pt-1 border-t border-white/10 flex items-center justify-end gap-1.5 text-[10px] text-slate-400">
            {isPointerLocked ? (
              <>
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>Mouse: Look around • Scroll: Zoom • Esc: Release cursor</span>
              </>
            ) : (
              <>
                <Unlock className="w-3 h-3 text-sky-400" />
                <span>Click scene or drag: Look around • Scroll: Zoom • Space: Jump</span>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

import * as THREE from 'three';
import { LocomotionState } from './PlayerController';

export type CharacterClipKey =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'fall'
  | 'turn'
  | 'interact'
  | 'doorOpen';

/**
 * Model-independent skeletal animation state controller built on Three.js AnimationMixer.
 * Smoothly cross-fades Idle, Walk, Run, Jump, Fall, Turn, Interact, and DoorOpen states.
 */
export class CharacterAnimationController {
  private readonly mixer: THREE.AnimationMixer;
  private readonly actions = new Map<CharacterClipKey, THREE.AnimationAction>();
  private currentKey: CharacterClipKey | null = null;
  private oneShotTimer = 0;

  constructor(root: THREE.Object3D, clips: THREE.AnimationClip[]) {
    this.mixer = new THREE.AnimationMixer(root);

    const findClip = (candidates: string[]): THREE.AnimationClip | undefined => {
      const normalized = clips.map((c) => ({ clip: c, name: c.name.toLowerCase() }));
      for (const key of candidates) {
        const match = normalized.find((item) => item.name === key || item.name.includes(key));
        if (match) return match.clip;
      }
      return undefined;
    };

    const mapping: Record<CharacterClipKey, string[]> = {
      idle: ['idle', 'stand', 'breath'],
      walk: ['walk', 'stride'],
      run: ['run', 'sprint', 'jog'],
      jump: ['jump', 'hop', 'leap'],
      fall: ['fall', 'jump'],
      turn: ['turn', 'pivot'],
      interact: ['interact', 'reach'],
      doorOpen: ['dooropen', 'door', 'interact'],
    };

    (Object.keys(mapping) as CharacterClipKey[]).forEach((key) => {
      const clip = findClip(mapping[key]);
      if (clip) {
        const action = this.mixer.clipAction(clip);
        if (key === 'jump' || key === 'interact' || key === 'doorOpen') {
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
        } else {
          action.setLoop(THREE.LoopRepeat, Infinity);
        }
        this.actions.set(key, action);
      }
    });

    if (this.actions.has('idle')) {
      this.playState('idle', 0);
    } else if (clips.length > 0) {
      const fallback = this.mixer.clipAction(clips[0]);
      fallback.play();
      this.actions.set('idle', fallback);
      this.currentKey = 'idle';
    }
  }

  public update(
    delta: number,
    locomotion: LocomotionState,
    horizontalSpeed: number
  ): void {
    const dt = Math.min(delta, 0.05);

    if (this.oneShotTimer > 0) {
      this.oneShotTimer -= dt;
      this.mixer.update(dt);
      return;
    }

    let targetKey: CharacterClipKey = locomotion;
    // Strict guard: never continue walk/run animation when stationary!
    if (horizontalSpeed < 0.25 && (targetKey === 'walk' || targetKey === 'run')) {
      targetKey = 'idle';
    }

    if (!this.actions.has(targetKey)) {
      if (targetKey === 'run' && this.actions.has('walk')) {
        targetKey = 'walk';
      } else if (targetKey === 'fall' && this.actions.has('jump')) {
        targetKey = 'jump';
      } else {
        targetKey = 'idle';
      }
    }

    if (targetKey !== this.currentKey) {
      const fadeDuration =
        targetKey === 'jump' || targetKey === 'fall'
          ? 0.1
          : targetKey === 'idle'
          ? 0.22
          : 0.16;
      this.playState(targetKey, fadeDuration);
    }

    const activeAction = this.currentKey ? this.actions.get(this.currentKey) : undefined;
    if (activeAction) {
      if (this.currentKey === 'walk') {
        activeAction.timeScale = THREE.MathUtils.clamp(horizontalSpeed / 4.2, 0.75, 1.45);
      } else if (this.currentKey === 'run') {
        activeAction.timeScale = THREE.MathUtils.clamp(horizontalSpeed / 8.2, 0.85, 1.45);
      } else if (this.currentKey === 'fall') {
        activeAction.timeScale = 0.45;
      } else {
        activeAction.timeScale = 1.0;
      }
    }

    this.mixer.update(dt);
  }

  public triggerInteract(): void {
    const action = this.actions.get('interact');
    if (!action) return;
    this.playState('interact', 0.12);
    this.oneShotTimer = action.getClip().duration || 0.75;
  }

  public triggerDoorOpen(): void {
    const action = this.actions.get('doorOpen') ?? this.actions.get('interact');
    if (!action) return;
    this.playState(this.actions.has('doorOpen') ? 'doorOpen' : 'interact', 0.1);
    this.oneShotTimer = action.getClip().duration || 0.85;
  }

  public dispose(): void {
    this.mixer.stopAllAction();
  }

  private playState(nextKey: CharacterClipKey, fadeDuration: number): void {
    const nextAction = this.actions.get(nextKey);
    if (!nextAction) return;

    const prevAction = this.currentKey ? this.actions.get(this.currentKey) : undefined;

    nextAction.reset();
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (prevAction && prevAction !== nextAction) {
      prevAction.crossFadeTo(nextAction, fadeDuration, true);
    }

    this.currentKey = nextKey;
  }
}

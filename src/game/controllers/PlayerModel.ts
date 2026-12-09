import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

/**
 * Decouples visual character GLB instantiation, shadow configuration,
 * and first-person visibility culling from gameplay locomotion logic.
 */
export class PlayerModel {
  public readonly root: THREE.Object3D;
  private readonly headNodes: THREE.Object3D[] = [];
  private readonly bodyNodes: THREE.Object3D[] = [];

  constructor(sourceScene: THREE.Object3D) {
    this.root = cloneSkinned(sourceScene);

    this.root.traverse((child) => {
      const nameLower = child.name.toLowerCase();
      if (
        nameLower.includes('headandhood') ||
        nameLower.includes('head') ||
        nameLower.includes('hood')
      ) {
        this.headNodes.push(child);
      } else if (nameLower.includes('body')) {
        this.bodyNodes.push(child);
      }

      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;
      }
    });
  }

  /**
   * Configures first-person character visibility so neither the hood, hollow neck,
   * fur shoulder mantle, nor forward-leaning sprint torso ever obstruct first-person view,
   * while restoring the full character model in third-person perspective.
   */
  public setFirstPersonVisibility(isFirstPerson: boolean): void {
    this.root.visible = !isFirstPerson;

    for (const node of this.headNodes) {
      node.visible = !isFirstPerson;
    }
    for (const node of this.bodyNodes) {
      node.visible = !isFirstPerson;
    }
  }
}

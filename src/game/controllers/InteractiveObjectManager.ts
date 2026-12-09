import { VillageZoneId } from '../../types';
import {
  INTERIORS_REGISTRY,
  InteriorInteractable,
  isEnterableBuilding,
} from '../data/interiorsRegistry';

export type { InteriorInteractable };
export const TRAVELER_HOME_INTERACTABLES = INTERIORS_REGISTRY.stave.interactables;

export class InteractiveObjectManager {
  public getNearestInteractable(
    x: number,
    z: number,
    interiorId: VillageZoneId | null = 'stave'
  ): InteriorInteractable | null {
    const id = isEnterableBuilding(interiorId) ? interiorId : 'stave';
    const items = INTERIORS_REGISTRY[id].interactables;

    let best: InteriorInteractable | null = null;
    let bestDist = Infinity;

    for (const item of items) {
      const dist = Math.hypot(x - item.x, z - item.z);
      if (dist <= item.radius && dist < bestDist) {
        best = item;
        bestDist = dist;
      }
    }

    return best;
  }
}

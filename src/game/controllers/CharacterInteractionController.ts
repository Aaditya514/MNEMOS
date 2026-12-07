import { BUILDING_COLLIDERS, getBuildingDoorWorldPos } from '../../engine/coordinates';
import { VillageZoneId } from '../../types';

export interface InteractionTarget {
  zoneId: VillageZoneId;
  prompt: string;
  actionLabel: string;
}

const ZONE_PROMPTS: Record<VillageZoneId, InteractionTarget> = {
  stave: {
    zoneId: 'stave',
    prompt: "E — Enter Traveler's Home",
    actionLabel: "Enter Traveler's Home",
  },
  ideas: {
    zoneId: 'ideas',
    prompt: "E — Enter Blacksmith's Forge",
    actionLabel: "Enter Blacksmith's Forge",
  },
  conversations: {
    zoneId: 'conversations',
    prompt: 'E — Enter Mead Longhouse',
    actionLabel: 'Enter Mead Longhouse',
  },
  knowledge: {
    zoneId: 'knowledge',
    prompt: "E — Enter Elder's Library",
    actionLabel: "Enter Elder's Library",
  },
  reflections: {
    zoneId: 'reflections',
    prompt: 'E — Enter Runestone Sanctuary',
    actionLabel: 'Enter Runestone Sanctuary',
  },
  dock: {
    zoneId: 'dock',
    prompt: 'E — Inspect Fjord Longship Dock',
    actionLabel: 'Inspect Fjord Dock',
  },
};

/**
 * Evaluates player proximity to building entrances, dock, and interactive objects
 * to surface clean contextual prompts without triggering accidental distant interaction.
 */
export class CharacterInteractionController {
  public getNearbyPrompt(
    x: number,
    z: number,
    enteredZone: VillageZoneId | null
  ): InteractionTarget | null {
    if (enteredZone && ZONE_PROMPTS[enteredZone]) {
      return ZONE_PROMPTS[enteredZone];
    }

    for (const b of BUILDING_COLLIDERS) {
      const door = getBuildingDoorWorldPos(b);
      if (Math.hypot(x - door.x, z - door.z) <= b.doorRadius) {
        return ZONE_PROMPTS[b.id];
      }
    }

    return null;
  }
}

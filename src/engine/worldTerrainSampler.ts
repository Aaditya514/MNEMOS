import gridRaw from './worldHeightGrid.json';

interface WorldHeightGrid {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  cols: number;
  rows: number;
  heights: number[];
  water: number[];
}

const grid = gridRaw as WorldHeightGrid;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function isBridgeDeck(x: number, z: number): boolean {
  return x >= 0.65 && x <= 3.35 && z >= 2.1 && z <= 10.9;
}

export function isPierDeck(x: number, z: number): boolean {
  return x >= -21.0 && x <= -18.0 && z >= 11.8 && z <= 22.6;
}

/**
 * Bilinearly samples the baked Blender terrain + bridge arch + pier walkable elevation
 * at Three.js world coordinates (x, z).
 */
export function sampleWorldHeight(x: number, z: number): number {
  if (isBridgeDeck(x, z)) {
    const t = clamp((z - 2.1) / (10.9 - 2.1), 0, 1);
    // Smooth bridge camber matching ENV_Bridge_Village arch (~0.55m center rise)
    return 0.04 + Math.sin(t * Math.PI) * 0.52;
  }
  if (isPierDeck(x, z)) {
    return 0.1;
  }

  const gx = clamp(x - grid.minX, 0, grid.cols - 1);
  const gz = clamp(z - grid.minZ, 0, grid.rows - 1);

  const x0 = Math.floor(gx);
  const z0 = Math.floor(gz);
  const x1 = Math.min(grid.cols - 1, x0 + 1);
  const z1 = Math.min(grid.rows - 1, z0 + 1);

  const tx = gx - x0;
  const tz = gz - z0;

  const h00 = grid.heights[z0 * grid.cols + x0];
  const h10 = grid.heights[z0 * grid.cols + x1];
  const h01 = grid.heights[z1 * grid.cols + x0];
  const h11 = grid.heights[z1 * grid.cols + x1];

  const h0 = h00 + (h10 - h00) * tx;
  const h1 = h01 + (h11 - h01) * tx;
  return h0 + (h1 - h0) * tz;
}

/**
 * Returns true if (x, z) falls in the unwalkable fjord or river stream
 * (always dry on walkable bridge & pier decks).
 */
export function isWaterAt(x: number, z: number): boolean {
  if (isBridgeDeck(x, z) || isPierDeck(x, z)) {
    return false;
  }
  const ix = clamp(Math.round(x - grid.minX), 0, grid.cols - 1);
  const iz = clamp(Math.round(z - grid.minZ), 0, grid.rows - 1);
  return grid.water[iz * grid.cols + ix] === 1;
}

/**
 * Hard world bounds matching the playable Blender valley floor before mountain cliffs.
 */
export const WORLD_PLAY_BOUNDS = {
  minX: -52,
  maxX: 52,
  minZ: -44,
  maxZ: 24,
} as const;

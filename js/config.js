/**
 * Static configuration: GA hyper-parameters, the colour palette and sizing tables.
 * Nothing in this file changes at runtime.
 */

// ---------- Genetic algorithm ----------

/** Number of individuals ("species") in the population. */
export const POPULATION_SIZE = 200;

/** Best individuals copied unchanged into the next generation (elitism). */
export const ELITE_COUNT = 2;

/** Contestants drawn for each tournament-selection round. */
export const TOURNAMENT_SIZE = 3;

/** Expected number of mutated genes per offspring (rate = this / genome length). */
export const EXPECTED_MUTATIONS = 1.5;

/** Upper bound on the per-gene mutation rate (only reached by very short text phrases). */
export const MAX_TEXT_MUTATION_RATE = 0.15;

/** In sparse (3D) mode, the chance that a randomly drawn gene is "empty" (palette index 0). */
export const SPARSE_EMPTY_PROBABILITY = 0.7;

// ---------- Rendering ----------

/** RGB colours; a gene in image modes is an index into this array (0 = background / empty). */
export const PALETTE = [[20, 24, 50], [239, 71, 111], [255, 209, 102], [6, 214, 160], [17, 138, 178], [245, 245, 250], [255, 140, 50], [122, 76, 44], [140, 90, 200], [255, 150, 200]];

/** Model size selector value -> voxels per edge in 3D mode (8^3 ... 20^3). */
export const VOXEL_DIM_BY_SIZE = { 16: 8, 24: 12, 32: 16, 48: 20 };

/** Canvas resolution (px) used for the two WebGL views. */
export const VOXEL_CANVAS_SIZE = 440;

// ---------- Main loop ----------

/** Most generations simulated in a single animation frame. */
export const MAX_STEPS_PER_FRAME = 100;

/** Time budget (ms) for simulation in one frame, so the page stays responsive. */
export const STEP_TIME_BUDGET_MS = 12;

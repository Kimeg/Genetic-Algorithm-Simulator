/**
 * The single shared, mutable application state.
 *
 * Everything that changes while the app runs lives here, so any module can
 * see what the simulation is doing by reading one object. Modules mutate
 * fields directly; there is no event system.
 *
 * Terminology
 *   genome  - one individual: `genomeLength` genes stored back to back in `population`.
 *   gene    - a palette index (image modes) or an alphabet index (text mode).
 */

import { PALETTE, POPULATION_SIZE } from './config.js';

export const state = {
    // ---- Problem definition (rebuilt by setup() whenever model / size / phrase changes) ----
    /** 'text' | '2d' | '3d' */
    mode: '2d',
    /** Pixels per edge of the 2D image. */
    gridSize: 24,
    /** Voxels per edge of the 3D model. */
    voxelDim: 12,
    /** Genes per genome. */
    genomeLength: 24 * 24,
    /** Number of distinct gene values (palette size, or alphabet size in text mode). */
    alphabetSize: PALETTE.length,
    /** Chance that any single gene mutates when an offspring is created. */
    mutationRate: 1.5 / (24 * 24),
    /** 3D mode: random genomes start mostly empty so the GA "sculpts" a shape. */
    sparse: false,
    /** Text mode only: characters, indexed by gene value. */
    alphabet: [],
    /** The genome the population is trying to match. */
    target: null,

    // ---- Population (double-buffered flat typed arrays, POPULATION_SIZE * genomeLength) ----
    population: null,
    nextPopulation: null,
    /** Fitness (number of correct genes) of each individual in `population`. */
    fitness: new Int32Array(POPULATION_SIZE),

    // ---- Progress ----
    generation: 0,
    bestIndex: 0,
    bestFitness: 0,
    meanFitness: 0,
    solved: false,
    running: true,
    /** Per-generation history, used by the chart. */
    historyBest: [],
    historyMean: [],
};

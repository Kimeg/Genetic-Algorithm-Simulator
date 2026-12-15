/**
 * The genetic algorithm itself. This module only touches `state` and the RNG;
 * it knows nothing about the DOM or rendering.
 *
 * One generation:
 *   1. Elitism    - copy the ELITE_COUNT fittest individuals unchanged.
 *   2. Selection  - pick two parents by tournament (fittest of TOURNAMENT_SIZE random individuals).
 *   3. Crossover  - uniform: each gene comes from either parent with equal probability.
 *   4. Mutation   - each gene is replaced by a random one with probability `mutationRate`.
 *   5. Evaluation - fitness = number of genes equal to the target's.
 */

import {
    ELITE_COUNT,
    POPULATION_SIZE,
    SPARSE_EMPTY_PROBABILITY,
    TOURNAMENT_SIZE,
} from '../config.js';
import { random, randomInt } from '../random.js';
import { state } from '../state.js';

/** A random gene value. In sparse (3D) mode most genes are empty (0). */
export function randomGene() {
    if (state.sparse && random() < SPARSE_EMPTY_PROBABILITY) return 0;
    return randomInt(state.alphabetSize);
}

/** Score every individual and update best / mean fitness. */
export function evaluate() {
    const { population, target, fitness, genomeLength } = state;
    let best = -1, bestIndex = 0, sum = 0;

    for (let p = 0, offset = 0; p < POPULATION_SIZE; p++, offset += genomeLength) {
        let score = 0;
        for (let i = 0; i < genomeLength; i++) {
            if (population[offset + i] === target[i]) score++;
        }
        fitness[p] = score;
        sum += score;
        if (score > best) {
            best = score;
            bestIndex = p;
        }
    }

    state.bestFitness = best;
    state.bestIndex = bestIndex;
    state.meanFitness = sum / POPULATION_SIZE;
}

/** Tournament selection: returns the index of the fittest of a few random individuals. */
function selectParent() {
    const { fitness } = state;
    let winner = randomInt(POPULATION_SIZE);
    for (let k = 1; k < TOURNAMENT_SIZE; k++) {
        const challenger = randomInt(POPULATION_SIZE);
        if (fitness[challenger] > fitness[winner]) winner = challenger;
    }
    return winner;
}

/** Copy the ELITE_COUNT fittest individuals to the start of the next population. */
function copyElite() {
    const { population, nextPopulation, fitness, genomeLength } = state;
    const used = new Set();
    for (let e = 0; e < ELITE_COUNT; e++) {
        let best = -1;
        for (let p = 0; p < POPULATION_SIZE; p++) {
            if (!used.has(p) && (best < 0 || fitness[p] > fitness[best])) best = p;
        }
        used.add(best);
        nextPopulation.set(population.subarray(best * genomeLength, (best + 1) * genomeLength), e * genomeLength);
    }
}

/** Append the current best / mean fitness to the history used by the chart. */
function recordHistory() {
    state.historyBest.push(state.bestFitness);
    state.historyMean.push(state.meanFitness);
}

/**
 * Advance the simulation by one generation.
 * Sets `solved` and stops `running` when a perfect match appears; the caller
 * is responsible for refreshing the UI (e.g. the Stop / Solved button).
 */
export function step() {
    const { population, nextPopulation, genomeLength, mutationRate } = state;

    copyElite();

    for (let child = ELITE_COUNT; child < POPULATION_SIZE; child++) {
        const parentA = selectParent() * genomeLength;
        const parentB = selectParent() * genomeLength;
        const out = child * genomeLength;
        for (let i = 0; i < genomeLength; i++) {
            let gene = random() < .5 ? population[parentA + i] : population[parentB + i];
            if (random() < mutationRate) gene = randomGene();
            nextPopulation[out + i] = gene;
        }
    }

    // Swap the double buffers.
    state.population = nextPopulation;
    state.nextPopulation = population;

    state.generation++;
    evaluate();
    recordHistory();

    if (state.bestFitness === genomeLength) {
        state.solved = true;
        state.running = false;
    }
}

/**
 * Start over with a fresh random population (state.population / nextPopulation
 * must already be allocated for the current problem).
 */
export function resetEvolution() {
    const { population } = state;
    for (let i = 0; i < population.length; i++) population[i] = randomGene();

    state.generation = 0;
    state.solved = false;
    state.running = true;
    state.historyBest = [];
    state.historyMean = [];

    evaluate();
    recordHistory();
}

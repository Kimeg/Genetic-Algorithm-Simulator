/** Small read-outs: the stat cards, the Stop / Resume / Solved button and the speed label. */

import { $ } from '../dom.js';
import { state } from '../state.js';

/** Update the four stat cards (generation, best, match %, mean). */
export function updateStats() {
    const { generation, bestFitness, genomeLength, meanFitness, solved } = state;
    $('sGen').textContent = generation.toLocaleString();
    $('sBest').textContent = bestFitness + ' / ' + genomeLength;
    $('sPct').textContent = (bestFitness / genomeLength * 100).toFixed(1) + '%';
    $('sMean').textContent = meanFitness.toFixed(1);
    $('matchCard').classList.toggle('done', solved);
}

/** Make the main button reflect the run state. */
export function syncButton() {
    const button = $('toggle');
    button.textContent = state.solved ? 'Solved ✓' : state.running ? 'Stop' : 'Resume';
    button.disabled = state.solved;
}

/** Slider position (1-100) -> generations per second on a logarithmic scale (about 1 to 1000). */
export const gpsOf = sliderValue => Math.round(Math.pow(10, sliderValue / 100 * 3));

/** Generations per second currently selected with the speed slider. */
export const generationsPerSecond = () => gpsOf(+$('speed').value);

/** Update the "NN gen/s" label next to the slider. */
export function syncSpeed() {
    $('gps').textContent = generationsPerSecond() + ' gen/s';
}

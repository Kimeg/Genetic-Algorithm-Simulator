/**
 * Text mode rendering: the best species' phrase is shown with correct
 * characters in green and wrong ones highlighted.
 */

import { $ } from '../dom.js';
import { state } from '../state.js';

let lastHtml = '';

/** Forget the cached markup (call when the target phrase changes). */
export function resetTextCache() {
    lastHtml = '';
}

/** Re-render #bTxt from the best individual, touching the DOM only if the markup changed. */
export function renderBestText() {
    const { population, bestIndex, genomeLength, target, alphabet } = state;
    const offset = bestIndex * genomeLength;

    // Merge consecutive characters of the same kind (ok / bad) into one <span>.
    let html = '', currentClass = '', run = '';
    for (let i = 0; i < genomeLength; i++) {
        const gene = population[offset + i];
        const cls = gene === target[i] ? 'ok' : 'bad';
        if (cls !== currentClass) {
            if (run) html += `<span class="${currentClass}">${run}</span>`;
            currentClass = cls;
            run = '';
        }
        run += alphabet[gene];
    }
    html += `<span class="${currentClass}">${run}</span>`;

    if (html !== lastHtml) {
        $('bTxt').innerHTML = html;
        lastHtml = html;
    }
}

/**
 * Shrink the font until both text boxes fit. The boxes have a fixed height,
 * so the page never overflows the screen.
 */
export function fitText() {
    if (state.mode !== 'text') return;
    const targetBox = $('tTxt'), bestBox = $('bTxt');

    let size = 40;
    for (; size > 9; size--) {
        targetBox.style.fontSize = bestBox.style.fontSize = size + 'px';
        const fits = targetBox.scrollHeight <= targetBox.clientHeight
            && bestBox.scrollHeight <= bestBox.clientHeight;
        if (fits) break;
    }
    targetBox.style.fontSize = bestBox.style.fontSize = Math.max(9, Math.floor(size * .92)) + 'px';
}

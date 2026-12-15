/** Renders 2D pixel-art genomes onto a canvas, one canvas pixel per gene. */

import { PALETTE } from '../config.js';
import { state } from '../state.js';

let imageData = null;

/** Allocate the pixel buffer for a size x size grid. Call whenever the grid size changes. */
export function initGridBuffer(ctx, size) {
    imageData = ctx.createImageData(size, size);
}

/**
 * Draw a genome.
 * @param {CanvasRenderingContext2D} ctx
 * @param {(geneIndex: number) => number} paletteIndexAt  returns the palette index of a gene
 */
export function drawGrid(ctx, paletteIndexAt) {
    const pixels = imageData.data;
    for (let i = 0; i < state.genomeLength; i++) {
        const [r, g, b] = PALETTE[paletteIndexAt(i)];
        const j = i * 4;
        pixels[j] = r;
        pixels[j + 1] = g;
        pixels[j + 2] = b;
        pixels[j + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);
}

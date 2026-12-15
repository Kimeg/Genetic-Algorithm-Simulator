/** Draws the "Best species" view (and, in 3D, the target too) for the current mode. */

import { state } from '../state.js';
import { camera } from './camera.js';
import { views } from './canvases.js';
import { drawGrid } from './grid-renderer.js';
import { renderBestText } from './text-renderer.js';
import { renderVoxels } from './webgl/gl-renderer.js';

export function drawViews() {
    camera.dirty = false;

    if (state.mode === 'text') {
        renderBestText();
        return;
    }

    const { population, bestIndex, genomeLength } = state;
    const offset = bestIndex * genomeLength;

    if (state.mode === '2d') {
        drawGrid(views.bestCtx, i => population[offset + i]);
        return;
    }

    // 3D: both views share the camera, so both are redrawn together.
    renderVoxels(views.gl.target, state.target);
    renderVoxels(views.gl.best, population.subarray(offset, offset + genomeLength));
}

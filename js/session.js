/**
 * Session setup: turns the current control-bar selection into a fresh problem
 * (target, canvases, population) and starts evolving it.
 */

import {
    EXPECTED_MUTATIONS,
    MAX_TEXT_MUTATION_RATE,
    PALETTE,
    POPULATION_SIZE,
    VOXEL_CANVAS_SIZE,
    VOXEL_DIM_BY_SIZE,
} from './config.js';
import { $ } from './dom.js';
import { resetEvolution } from './ga/engine.js';
import { buildPixelTarget } from './models/pixel-models.js';
import { buildTextTarget } from './models/text-model.js';
import { buildVoxelTarget } from './models/voxel-models.js';
import { resetCamera } from './render/camera.js';
import { VIEW_IDS, setCanvasMode, views } from './render/canvases.js';
import { drawGrid, initGridBuffer } from './render/grid-renderer.js';
import { render } from './render/render.js';
import { fitText, resetTextCache } from './render/text-renderer.js';
import { state } from './state.js';
import { attachCanvasInteractions } from './ui/canvas-interactions.js';
import { syncButton } from './ui/hud.js';

/** Allocate both population buffers for the current genome length and gene type. */
function allocatePopulation(ArrayType) {
    state.population = new ArrayType(POPULATION_SIZE * state.genomeLength);
    state.nextPopulation = new ArrayType(POPULATION_SIZE * state.genomeLength);
}

/** Text mode: one gene per character of the chosen phrase. */
function configureText() {
    const lang = $('lang').value;
    const { phrase, alphabet, target } = buildTextTarget(lang, +$('phrase').value);

    state.alphabet = alphabet;
    state.alphabetSize = alphabet.length;
    state.genomeLength = target.length;
    state.mutationRate = Math.min(MAX_TEXT_MUTATION_RATE, EXPECTED_MUTATIONS / state.genomeLength);
    state.target = target;
    allocatePopulation(Uint16Array);

    $('tTxt').textContent = phrase;
    $('tTxt').dir = $('bTxt').dir = lang === 'ar' ? 'rtl' : 'ltr';
}

/** 2D pixel-art or 3D voxel mode: one gene per pixel / voxel. */
function configureImage(model) {
    const { sparse } = state;

    state.gridSize = +$('size').value;
    state.voxelDim = VOXEL_DIM_BY_SIZE[state.gridSize];
    state.genomeLength = sparse ? state.voxelDim ** 3 : state.gridSize ** 2;
    state.mutationRate = EXPECTED_MUTATIONS / state.genomeLength;

    const canvasPixels = sparse ? VOXEL_CANVAS_SIZE : state.gridSize;
    for (const id of VIEW_IDS) {
        const canvas = $(id);
        canvas.width = canvas.height = canvasPixels;
        canvas.classList.toggle('smooth', sparse);
    }
    if (!sparse) initGridBuffer(views.bestCtx, state.gridSize);

    allocatePopulation(Uint8Array);

    if (sparse) {
        state.target = buildVoxelTarget(model.slice('3d:'.length), state.voxelDim);
        resetCamera();
    } else {
        state.target = buildPixelTarget(model, state.gridSize);
        drawGrid(views.targetCtx, i => state.target[i]);
    }
}

/** Build a new problem from the control bar (called on model / size / language / phrase change). */
export function setup() {
    const model = $('model').value;
    const isText = model === 'text';
    state.mode = isText ? 'text' : model.startsWith('3d:') ? '3d' : '2d';
    state.sparse = state.mode === '3d';
    state.alphabetSize = PALETTE.length;
    resetTextCache();

    // Show / hide the controls and panels that belong to this mode.
    $('textOpts').hidden = !isText;
    $('help3d').hidden = state.mode !== '3d';
    $('size').disabled = isText;
    $('target').hidden = $('best').hidden = isText;
    $('tTxt').hidden = $('bTxt').hidden = !isText;

    setCanvasMode(state.mode === '3d');
    attachCanvasInteractions();

    if (isText) configureText();
    else configureImage(model);

    restart();
    fitText();
}

/** Restart evolution on the current problem with a new random population. */
export function restart() {
    resetEvolution();
    syncButton();
    render();
}

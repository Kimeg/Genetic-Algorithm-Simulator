/**
 * The animation loop. Each frame it moves the 3D camera and, while running,
 * simulates as many generations as the speed slider asks for (within a time budget).
 */

import { MAX_STEPS_PER_FRAME, STEP_TIME_BUDGET_MS } from './config.js';
import { step } from './ga/engine.js';
import { camera, updateCamera } from './render/camera.js';
import { render } from './render/render.js';
import { drawViews } from './render/views.js';
import { state } from './state.js';
import { generationsPerSecond, syncButton } from './ui/hud.js';

let lastFrameTime = performance.now();
/** Fractional generations carried over between frames (e.g. 0.4 gen/frame at low speed). */
let pendingGenerations = 0;

/**
 * Re-baseline the frame timer (call after pausing / resuming / resetting so
 * the pause isn't counted as elapsed simulation time).
 */
export function resetClock({ clearAccumulator = false } = {}) {
    lastFrameTime = performance.now();
    if (clearAccumulator) pendingGenerations = 0;
}

function runGenerations(now) {
    pendingGenerations += (now - lastFrameTime) / 1000 * generationsPerSecond();
    lastFrameTime = now;

    let steps = Math.min(Math.floor(pendingGenerations), MAX_STEPS_PER_FRAME);
    pendingGenerations -= Math.floor(pendingGenerations);
    if (steps === MAX_STEPS_PER_FRAME) pendingGenerations = 0; // we're behind; don't build up a backlog

    const started = performance.now();
    while (steps-- > 0 && state.running) {
        step();
        if (performance.now() - started > STEP_TIME_BUDGET_MS) break;
    }
    if (state.solved) syncButton();
    render();
}

function frame(now) {
    updateCamera(now);

    if (state.running) {
        runGenerations(now);
    } else {
        lastFrameTime = now;
        // Paused: keep the 3D views live so the camera can still be moved.
        if (camera.dirty && state.mode === '3d') drawViews();
    }

    requestAnimationFrame(frame);
}

export function startLoop() {
    requestAnimationFrame(frame);
}

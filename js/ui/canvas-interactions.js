/**
 * Mouse look for the 3D views: drag on either canvas to rotate the shared camera,
 * or double-click for pointer-lock "mouse look".
 */

import { $ } from '../dom.js';
import { lookBy } from '../render/camera.js';
import { VIEW_IDS } from '../render/canvases.js';
import { state } from '../state.js';

let pointerLockListenerInstalled = false;

function look(event, dragging) {
    if (state.mode !== '3d' || !(dragging || document.pointerLockElement)) return;
    lookBy(event.movementX, event.movementY);
}

/**
 * Attach listeners to the current view canvases.
 * Must be called after every setCanvasMode(), because the canvases are replaced.
 */
export function attachCanvasInteractions() {
    for (const id of VIEW_IDS) {
        const canvas = $(id);
        let dragging = false;

        canvas.addEventListener('pointerdown', e => { dragging = true; canvas.setPointerCapture(e.pointerId); });
        canvas.addEventListener('pointerup', () => { dragging = false; });
        canvas.addEventListener('pointercancel', () => { dragging = false; });
        canvas.addEventListener('pointermove', e => look(e, dragging));
        canvas.addEventListener('dblclick', () => {
            try { if (state.mode === '3d') canvas.requestPointerLock(); } catch (_) { /* unsupported */ }
        });
    }

    // Document-level listener: installed once, since the canvases (but not the document) get replaced.
    if (!pointerLockListenerInstalled) {
        pointerLockListenerInstalled = true;
        document.addEventListener('mousemove', e => {
            const locked = document.pointerLockElement;
            if (locked && VIEW_IDS.includes(locked.id)) look(e, false);
        });
    }
}

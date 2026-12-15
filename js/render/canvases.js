/**
 * Owns the two "view" canvases (#target and #best) and what is drawing on them.
 *
 * A canvas can only ever have one kind of context (2D or WebGL), so when the
 * mode changes the elements are replaced with fresh clones.
 */

import { $ } from '../dom.js';
import { createGLRenderer } from './webgl/gl-renderer.js';

export const VIEW_IDS = ['target', 'best'];

/** Current drawing surfaces. Only the ones relevant to the active mode are non-null. */
export const views = {
    targetCtx: null, // 2D context of #target (2D / text modes)
    bestCtx: null,   // 2D context of #best
    gl: { target: null, best: null }, // WebGL renderers (3D mode)
};

/**
 * Replace both view canvases and give them a 2D or WebGL context.
 * Interaction listeners must be re-attached afterwards (see ui/canvas-interactions.js).
 */
export function setCanvasMode(useWebGL) {
    for (const id of VIEW_IDS) {
        const old = $(id);
        const fresh = old.cloneNode(false);
        fresh.width = old.width;
        fresh.height = old.height;
        old.replaceWith(fresh);

        views.gl[id] = null;
        if (useWebGL) views.gl[id] = createGLRenderer(fresh);
        else if (id === 'target') views.targetCtx = fresh.getContext('2d');
        else views.bestCtx = fresh.getContext('2d');
    }
}

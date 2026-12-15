/** Keyboard input for the 3D camera: W A S D to move, Space / Shift for up / down. */

import { pressedKeys } from '../render/camera.js';
import { state } from '../state.js';

export function bindKeyboard() {
    addEventListener('keydown', e => {
        if (state.mode !== '3d' || e.target.tagName === 'SELECT') return;
        const key = e.key.toLowerCase();
        const isCameraKey = ('wasd '.includes(key) && key.length === 1) || key === 'shift';
        if (isCameraKey) {
            pressedKeys.add(key);
            if (key !== 'shift') e.preventDefault(); // stop Space from scrolling the page
        }
    });
    addEventListener('keyup', e => pressedKeys.delete(e.key.toLowerCase()));
    addEventListener('blur', () => pressedKeys.clear());
}

/** Wires the control bar (buttons, drop-downs, slider) to the application. */

import { $ } from '../dom.js';
import { resetClock } from '../loop.js';
import { fitText } from '../render/text-renderer.js';
import { restart, setup } from '../session.js';
import { state } from '../state.js';
import { bindKeyboard } from './keyboard.js';
import { syncButton, syncSpeed } from './hud.js';
import { fillPhrases } from './phrase-picker.js';

export function bindControls() {
    $('toggle').onclick = () => {
        if (state.solved) return;
        state.running = !state.running;
        resetClock();
        syncButton();
    };

    $('reset').onclick = () => {
        resetClock({ clearAccumulator: true });
        restart();
    };

    // Anything that changes the problem definition rebuilds the whole session.
    $('model').onchange = setup;
    $('size').onchange = setup;
    $('phrase').onchange = setup;
    $('lang').onchange = () => { fillPhrases(); setup(); };

    $('speed').oninput = syncSpeed;

    addEventListener('resize', () => fitText());
    bindKeyboard();
}

/** Fills the language and phrase drop-downs used in text mode. */

import { $ } from '../dom.js';
import { LANGS, TEXTS } from '../models/text-data.js';

const PREVIEW_LENGTH = 22;

/** Populate the language list once, then (re)populate the phrase list for the chosen language. */
export function fillPhrases() {
    const language = $('lang');
    if (!language.options.length) {
        language.innerHTML = LANGS.map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
    }

    $('phrase').innerHTML = TEXTS[language.value].map((phrase, i) => {
        const chars = Array.from(phrase); // Array.from keeps multi-unit characters intact
        const preview = chars.slice(0, PREVIEW_LENGTH).join('') + (chars.length > PREVIEW_LENGTH ? '…' : '');
        return `<option value="${i}">${i + 1}. ${preview}</option>`;
    }).join('');
}

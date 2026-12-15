/**
 * Text-mode target construction.
 *
 * In text mode a genome is an array of alphabet indices (one gene per character);
 * there is no pixel rendering. The alphabet is language specific.
 */

import { TEXTS } from './text-data.js';

/** All characters from code point `from` to `to` (inclusive) as one string. */
const charRange = (from, to) => {
    let chars = '';
    for (let code = from; code <= to; code++) chars += String.fromCharCode(code);
    return chars;
};

/** A-Z and a-z. */
const LAT = charRange(65, 90) + charRange(97, 122);

/** Letters available to the GA per language (the phrase's own characters are added on top). */
const EXTRA = { en: LAT, de: LAT + 'ÄÖÜäöüß', es: LAT + 'áéíóúñüÁÉÍÓÚÑ¿¡', fr: LAT + 'àâçéèêëîïôùûüœÀÉÈÊÇ',
    ru: charRange(0x410, 0x44F) + 'Ёё',
    ko: '가나다라마바사아자차카타파하', ja: charRange(0x3041, 0x3093) + charRange(0x30A1, 0x30F6),
    zh: '我你他的是不了人有这中大为上个国们来到时要就出会可对生能而子那得于着下自之年过发后作里',
    ar: charRange(0x621, 0x64A), th: charRange(0x0E01, 0x0E2E) + charRange(0x0E30, 0x0E3A) + charRange(0x0E40, 0x0E4E) };

/**
 * Build the alphabet for a language: its base letters, common punctuation and
 * every character that occurs in that language's phrases (so each phrase is reachable).
 * @param {string} lang  language code
 * @returns {string[]}
 */
export function makeAlphabet(lang) {
    return [...new Set(Array.from(EXTRA[lang] + ' ,!.?' + TEXTS[lang].join('')))];
}

/**
 * Convert a phrase into its genome representation.
 * @param {string} lang         language code
 * @param {number} phraseIndex  index into TEXTS[lang]
 * @returns {{phrase: string, alphabet: string[], target: Uint16Array}}
 */
export function buildTextTarget(lang, phraseIndex) {
    const phrase = TEXTS[lang][phraseIndex];
    const alphabet = makeAlphabet(lang);
    const indexOf = new Map(alphabet.map((ch, i) => [ch, i]));
    const target = Uint16Array.from(Array.from(phrase), ch => indexOf.get(ch));
    return { phrase, alphabet, target };
}

/** Tiny DOM helpers shared by the UI and rendering modules. */

/** Shorthand for document.getElementById. */
export const $ = id => document.getElementById(id);

/** Read a CSS custom property (e.g. '--acc') from the document root. */
export const cssVar = name =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();

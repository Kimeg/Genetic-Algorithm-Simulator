/**
 * Entry point: wires the modules together and starts the app.
 *
 *   config / state / random     shared constants, state and RNG
 *   models/                     what the GA is trying to reproduce (pixel, voxel, text)
 *   ga/engine                   selection, crossover, mutation, fitness
 *   render/                     canvas, WebGL, text and chart drawing
 *   ui/                         controls, HUD, mouse and keyboard input
 *   session / loop              building a problem, and the animation loop
 */

import { startLoop } from './loop.js';
import { setup } from './session.js';
import { bindControls } from './ui/controls.js';
import { syncSpeed } from './ui/hud.js';
import { fillPhrases } from './ui/phrase-picker.js';

fillPhrases();
syncSpeed();
bindControls();
setup();
startLoop();

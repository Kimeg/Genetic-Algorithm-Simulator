# Genetic Algorithm Visualizer

An in-browser demo of a genetic algorithm (GA). A population of 200 random "species" evolves
through selection, crossover and mutation until one of them perfectly matches a target
**model**. The target can be:

- **Pixel art** – 2D images (heart, smiley, tree, …) at 16², 24², 32² or 48² pixels
- **Text** – phrases in 10 languages, evolved character by character
- **3D voxel models** – sphere, pyramid, torus, castle, DNA helix, … rendered with WebGL 2 and
  explorable with a free-fly camera

No dependencies and no build step needed for development – plain HTML, CSS and ES modules.

![alt](./assets/gif/text.gif)

![alt text](./assets/images/korean.png)

![alt text](./assets/images/japanese.png)

![alt text](./assets/images/french.png)

![alt text](./assets/images/russian.png)

![alt](./assets/gif/2d.gif)

![alt](./assets/gif/3d.gif)

## Running it

**Quickest:** double-click `index.html`. Browsers block ES modules on `file://`, so in that case
the page automatically loads `dist/app.js`, a prebuilt single-file bundle of everything in `js/`.

**While developing:** serve the folder over HTTP so the page runs the real, readable modules in
`js/` directly (no rebuild needed after each edit):

```bash
python3 -m http.server 8000      # or: npx serve .   or: npm start
```

then open <http://localhost:8000>.

**Rebuilding the bundle:** after editing anything in `js/`, run `node build.mjs` (or `npm run build`)
so the double-click version stays in sync. `build.mjs` has no dependencies; it needs only Node 18+.

A browser with **WebGL 2** is needed for the 3D models.

## Controls

| Control | What it does |
| --- | --- |
| Stop / Resume | Pause or continue evolution (shows *Solved ✓* once a perfect match is found) |
| Reset | Restart with a fresh random population on the same model |
| Size | Pixel grid size (maps to 8³ / 12³ / 16³ / 20³ voxels in 3D mode) |
| Model | Pixel art, text, or 3D voxel model |
| Language / Phrase | Text mode only |
| Speed | 1 – 1000 generations per second (logarithmic slider) |

**3D mode:** `W A S D` move, `Space` / `Shift` up / down, drag on a view to look around,
double-click a view for pointer-lock mouse-look.

## How the algorithm works

A *genome* is a flat array of *genes*: palette indices for pixels / voxels, or alphabet
indices for text. Fitness is the number of genes that equal the target's. Each generation
(`js/ga/engine.js`):

1. **Elitism** – the 2 fittest individuals are copied unchanged.
2. **Selection** – each parent is the fittest of 3 randomly drawn individuals (tournament).
3. **Crossover** – uniform: every gene is taken from either parent with equal probability.
4. **Mutation** – every gene is replaced by a random one with probability
   `1.5 / genomeLength` (so ~1.5 mutations per child; capped at 0.15 for text).
5. **Evaluation** – score the new population, record history, stop at a perfect match.

In 3D mode random genes are 70 % empty ("sparse"), so the GA sculpts a shape out of nothing
rather than starting from a solid block of colour. The population lives in two flat typed
arrays (`population`, `nextPopulation`) that are swapped every generation.

## Project structure

```
index.html            page markup; loads js/main.js (HTTP) or dist/app.js (file://)
build.mjs             dependency-free bundler: js/ -> dist/app.js
dist/app.js           GENERATED single-file bundle - do not edit by hand
package.json          npm scripts only (start, build); no dependencies
styles.css            all styling (light / dark theme via CSS variables)
js/
├── main.js           entry point – wires everything together
├── config.js         constants: GA parameters, colour palette, size tables
├── state.js          the one shared, mutable state object
├── random.js         fast seeded RNG (xorshift32)
├── dom.js            $() and cssVar() helpers
├── session.js        setup() builds a problem from the controls; restart() re-runs it
├── loop.js           requestAnimationFrame loop and generation pacing
├── ga/
│   └── engine.js     fitness, selection, crossover, mutation (no DOM access)
├── models/           what the GA tries to reproduce (pure data + functions)
│   ├── pixel-models.js   2D images as functions of (u, v)
│   ├── voxel-models.js   3D shapes as functions of (x, y, z)
│   ├── text-data.js      languages and the 20 phrases for each
│   └── text-model.js     per-language alphabets, phrase -> genome
├── render/           everything that draws
│   ├── render.js         full redraw: views + stats + chart
│   ├── views.js          picks the right drawing for the current mode
│   ├── canvases.js       owns the #target / #best canvases (2D vs WebGL context)
│   ├── grid-renderer.js  2D pixel grids
│   ├── text-renderer.js  text mode (green = correct, red = wrong) and font fitting
│   ├── chart.js          fitness-over-time chart
│   ├── camera.js         free-fly 3D camera state and movement
│   └── webgl/
│       ├── gl-renderer.js    voxel mesh building + WebGL 2 draw call
│       ├── cube-geometry.js  unit-cube faces and winding
│       └── shaders.js        GLSL vertex / fragment shaders
└── ui/               user input and small read-outs
    ├── controls.js           binds buttons, selects and slider
    ├── hud.js                stat cards, Stop/Resume button, speed label
    ├── phrase-picker.js      language / phrase drop-downs
    ├── keyboard.js           WASD camera keys
    └── canvas-interactions.js  mouse drag and pointer-lock look
```

### Design notes

- **Layers.** `models` and `ga` are pure logic and know nothing about the page. `render` draws
  from `state`. `ui` reads input and updates the page. `session` and `loop` glue them together.
  Imports only point "downwards", so there are no circular dependencies.
- **Shared state.** All mutable data is in `state` (`js/state.js`) with documented fields.
  Modules read and write it directly; there is no event bus or framework.
- **The GA never touches the UI.** `step()` only updates `state`; the loop decides when to
  redraw and when to refresh the Stop / Solved button.
- **Resolution-independent models.** Pixel and voxel models take normalised coordinates, so
  every size selector option reuses the same definition.

## Common changes

**Tune the algorithm** – edit `js/config.js` (`POPULATION_SIZE`, `ELITE_COUNT`,
`TOURNAMENT_SIZE`, `EXPECTED_MUTATIONS`, …).

**Add a pixel-art model**
1. Add a function `(u, v, x, y) => paletteIndex` to `PIXEL_MODELS` in `js/models/pixel-models.js`.
2. Add `<option value="yourKey">…</option>` to the *Pixel art* group in `index.html`.

**Add a 3D model**
1. Add `(x, y, z) => paletteIndex` (coordinates in [-1, 1], `0` = empty) to `VOXEL_MODELS`
   in `js/models/voxel-models.js`.
2. Add `<option value="3d:yourKey">…</option>` to the *3D voxel models* group in `index.html`.

**Add a colour** – append `[r, g, b]` to `PALETTE` in `js/config.js`; models refer to colours by index.

**Add a language**
1. Add `[code, 'Display name']` to `LANGS` and 20 phrases to `TEXTS` in `js/models/text-data.js`.
2. Add its base letters to `EXTRA` in `js/models/text-model.js`.
3. For right-to-left scripts, extend the `lang === 'ar'` check in `js/session.js`.

**Change the 3D look** – lighting and fog are in `js/render/webgl/shaders.js`; camera speed and
sensitivity are in `js/render/camera.js`.

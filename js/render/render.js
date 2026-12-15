/** Full redraw of everything that depends on simulation state: views, stats and chart. */

import { updateStats } from '../ui/hud.js';
import { drawChart } from './chart.js';
import { drawViews } from './views.js';

export function render() {
    drawViews();
    updateStats();
    drawChart();
}

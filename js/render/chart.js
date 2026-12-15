/** Fitness-over-generations line chart, drawn on the #chart canvas. */

import { $, cssVar } from '../dom.js';
import { state } from '../state.js';

const MEAN_COLOR = '#ff8c32';
const PAD = { left: 44, bottom: 24, top: 34, right: 12 };

let ctx = null;

export function drawChart() {
    const canvas = $('chart');
    ctx = ctx || canvas.getContext('2d');

    const { historyBest, historyMean, genomeLength: N, generation } = state;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const mute = cssVar('--mute'), line = cssVar('--line'), acc = cssVar('--acc');
    const ok = cssVar('--ok'), ink = cssVar('--ink');
    ctx.font = '12px system-ui,sans-serif';

    // Y axis runs from just below the starting mean fitness up to a perfect score.
    const firstOrLastMean = Math.min(...historyMean.slice(0, 1), historyMean[historyMean.length - 1]);
    const lo = Math.max(0, Math.floor(firstOrLastMean / 10) * 10 - 10), hi = N;
    const n = historyBest.length;
    const X = i => PAD.left + (i / Math.max(1, n - 1)) * (w - PAD.left - PAD.right);
    const Y = v => PAD.top + (1 - (v - lo) / (hi - lo)) * (h - PAD.top - PAD.bottom);

    // Grid lines and Y labels
    ctx.lineWidth = 1;
    ctx.strokeStyle = line;
    ctx.fillStyle = mute;
    for (let k = 0; k <= 4; k++) {
        const v = lo + (hi - lo) * k / 4, y = Y(v);
        ctx.beginPath();
        ctx.moveTo(PAD.left, y);
        ctx.lineTo(w - PAD.right, y);
        ctx.stroke();
        ctx.fillText(Math.round(v), 4, y + 4);
    }
    ctx.fillText('generation 0 → ' + generation, PAD.left, h - 6);

    // Dashed "perfect match" line
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = ok;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD.left, Y(N));
    ctx.lineTo(w - PAD.right, Y(N));
    ctx.stroke();
    ctx.setLineDash([]);

    // Data series (long histories are down-sampled to about one point per pixel)
    const stride = Math.max(1, Math.floor(n / (w - PAD.left - PAD.right)));
    const plot = (series, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < n; i += stride) {
            const x = X(i), y = Y(series[i]);
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.lineTo(X(n - 1), Y(series[n - 1]));
        ctx.stroke();
    };
    plot(historyMean, MEAN_COLOR);
    plot(historyBest, acc);

    // Legend
    const items = [[acc, 'Best fitness', false], [MEAN_COLOR, 'Mean fitness', false], [ok, 'Perfect match (' + N + ')', true]];
    let x = PAD.left;
    ctx.fillStyle = ink;
    for (const [color, label, dashed] of items) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.setLineDash(dashed ? [5, 3] : []);
        ctx.beginPath();
        ctx.moveTo(x, 14);
        ctx.lineTo(x + 22, 14);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillText(label, x + 28, 18);
        x += 28 + ctx.measureText(label).width + 22;
    }
}

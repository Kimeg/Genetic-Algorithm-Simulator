/**
 * 2D pixel-art target images.
 *
 * Every model is a function (u, v, x, y) -> palette index, where u and v are the
 * pixel centre in the open interval (0, 1) and x, y are the integer pixel coordinates.
 * Because models are resolution independent they scale to any grid size.
 */

const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0);

/** Name -> model function. The keys match the <option> values in index.html. */
export const PIXEL_MODELS = {
    heart: (u, v) => {
        const nx = (u - .5) * 2.1, ny = -(v - .52) * 2.1;
        const f = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
        if (f > 0)
            return 0;
        if (nx < -.35 && nx > -.7 && ny > .3)
            return 5;
        return f > -.12 ? 3 : 1;
    },
    smiley: (u, v) => {
        const dx = u - .5, dy = v - .5, d = Math.hypot(dx, dy);
        if (d > .44)
            return 0;
        if (d > .375)
            return 6;
        if (Math.hypot(u - .34, v - .38) < .07 || Math.hypot(u - .66, v - .38) < .07)
            return 7;
        if (dy > .08 && d > .23 && d < .3)
            return 1;
        return 2;
    },
    tree: (u, v) => {
        if (v > .8 && v < .96 && Math.abs(u - .5) < .08)
            return 7;
        for (let i = 0; i < 3; i++) {
            const top = .06 + i * .25;
            if (v >= top && v < top + .32 && Math.abs(u - .5) <= (v - top) * .55 + .03)
                return ((Math.floor(u * 40) * 7 + Math.floor(v * 40) * 3) % 11 === 0) ? 1 : 3;
        }
        return v > .96 ? 5 : 0;
    },
    invader: (u, v) => {
        const R = ["..#.....#..", "...#...#...", "..#######..", ".##.###.##.", "###########", "#.#######.#", "#.#.....#.#", "...##.##..."];
        const gx = Math.floor((u - .05) / .9 * 11), gy = Math.floor((v - .2) / .6 * 8);
        if (u < .05 || u >= .95 || v < .2 || v >= .8 || R[gy][gx] !== '#')
            return 0;
        return gy >= 6 ? 2 : (gy === 3 && (gx === 3 || gx === 7)) ? 1 : 3;
    },
    sunset: (u, v) => {
        const h = .66 + .1 * Math.sin(u * 9) + .06 * Math.sin(u * 23 + 1);
        if (v > .9)
            return 0;
        if (v > h)
            return 4;
        if (Math.hypot(u - .5, v - .58) < .14)
            return 2;
        return v < .2 ? 8 : v < .38 ? 9 : v < .52 ? 6 : 2;
    },
    planet: (u, v, x, y) => {
        const dx = u - .5, dy = v - .5, d = Math.hypot(dx, dy);
        const ring = Math.abs(Math.hypot(dx, dy * 3.2) - .42) < .05;
        if (d < .27) {
            if (ring && dy > 0)
                return 8;
            const b = Math.floor((v - .2) * 16) % 4;
            return [6, 2, 7, 6][(b + 4) % 4];
        }
        if (ring)
            return 8;
        return hash(x, y) % 29 === 0 ? 5 : 0;
    },
    mushroom: (u, v) => {
        const dx = u - .5;
        if (v > .88)
            return 3;
        if (v > .5 && v < .88 && Math.abs(dx) < .1 + .04 * (v - .5))
            return 5;
        const cy = (v - .52) / .38;
        if (v <= .52 && dx * dx / .2 + cy * cy < 1.0 && v > .12) {
            if (Math.hypot(u - .36, v - .32) < .07 || Math.hypot(u - .62, v - .26) < .06 || Math.hypot(u - .5, v - .44) < .05)
                return 5;
            return 1;
        }
        return 4;
    },
    flower: (u, v) => {
        const dx = u - .5, dy = v - .42, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
        if (r < .1)
            return 2;
        if (r < .36 * (.62 + .38 * Math.cos(5 * th)))
            return r < .2 ? 9 : 1;
        if (v > .58 && Math.abs(dx - .03 * Math.sin(v * 9)) < .025)
            return 3;
        if (v > .72 && v < .82 && dx > 0 && dx < .2 + (.82 - v) * 0)
            return 3;
        return v > .92 ? 7 : 4;
    },
    rainbow: (u, v) => {
        const d = Math.hypot(u - .5, v - .95);
        if (v > .88 && Math.abs(u - .5) > .4)
            return 3;
        const bands = [1, 6, 2, 3, 4, 8];
        const i = Math.floor((d - .2) / .045);
        if (d >= .2 && i < 6 && v < .95)
            return bands[i];
        if (Math.hypot(u - .2, v - .6) < .07 || Math.hypot(u - .27, v - .57) < .06 || Math.hypot(u - .78, v - .35) < .07 || Math.hypot(u - .85, v - .38) < .05)
            return 5;
        return 0;
    }
};

/**
 * Rasterise a named model onto a size x size grid.
 * @param {string} name  key of PIXEL_MODELS
 * @param {number} size  grid edge length in pixels
 * @returns {Uint8Array} palette indices, row-major
 */
export function buildPixelTarget(name, size) {
    const model = PIXEL_MODELS[name];
    const target = new Uint8Array(size * size);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            target[y * size + x] = model((x + .5) / size, (y + .5) / size, x, y);
        }
    }
    return target;
}

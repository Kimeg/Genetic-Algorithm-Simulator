/**
 * 3D voxel target models.
 *
 * Every model is a function (x, y, z) -> palette index with each coordinate in [-1, 1]
 * and y pointing up. Index 0 means "empty space".
 */

const hyp = Math.hypot;

/** Name -> model function. Keys match the "3d:<name>" option values in index.html. */
export const VOXEL_MODELS = {
    sphere: (x, y, z) => hyp(x, y, z) < .9 ? [4, 3, 2, 6, 1][Math.min(4, Math.floor((y + 1) * 2.5))] : 0,
    pyramid: (x, y, z) => { const h = (y + 1) / 2; return Math.max(Math.abs(x), Math.abs(z)) < .95 * (1 - h) ? (h < .33 ? 2 : h < .66 ? 6 : 1) : 0; },
    torus: (x, y, z) => { const q = hyp(x, z) - .6; return q * q + y * y < .08 ? 1 + Math.floor((Math.atan2(z, x) + Math.PI) / (2 * Math.PI) * 6) % 6 : 0; },
    tree: (x, y, z) => {
        if (y < -.2 && y > -.95 && hyp(x, z) < .14)
            return 7;
        if (y > -.4 && y < .95 && hyp(x, z) < (.95 - y) * .55)
            return Math.sin(x * 23 + y * 31 + z * 17) > .96 ? 1 : 3;
        return 0;
    },
    castle: (x, y, z) => {
        const m = Math.max(Math.abs(x), Math.abs(z));
        for (const a of [-.7, .7])
            for (const b of [-.7, .7]) {
                const r = hyp(x - a, z - b);
                if (y > -.9 && y < .35 && r < .22)
                    return 5;
                if (y >= .35 && y < .8 && r < (.8 - y) * .5)
                    return 1;
            }
        if (y > -.9 && y < -.05 && m < .8 && m > .62)
            return (y > -.2 && Math.floor((x + z + 2) * 5) % 2) ? 0 : 8;
        return 0;
    },
    mushroom: (x, y, z) => {
        if (y < 0 && y > -.9 && hyp(x, z) < .2)
            return 5;
        if (y >= 0 && x * x + y * y * 1.2 + z * z < .64)
            return Math.sin(x * 19 + y * 13 + z * 23) > .9 ? 5 : 1;
        return 0;
    },
    helix: (x, y, z) => {
        const t = y * Math.PI * 3, c = Math.cos(t), s = Math.sin(t);
        if (hyp(x - .5 * c, z - .5 * s) < .17)
            return 4;
        if (hyp(x + .5 * c, z + .5 * s) < .17)
            return 1;
        if (Math.floor((y + 1) * 5.5) % 2 === 0 && Math.abs(z * c - x * s) < .07 && hyp(x, z) < .5)
            return 5;
        return 0;
    }
};

/**
 * Sample a named model on a dim x dim x dim voxel grid.
 * @param {string} name  key of VOXEL_MODELS
 * @param {number} dim   voxels per edge
 * @returns {Uint8Array} palette indices, indexed as x + y*dim + z*dim*dim
 */
export function buildVoxelTarget(name, dim) {
    const model = VOXEL_MODELS[name];
    const target = new Uint8Array(dim * dim * dim);
    for (let z = 0, i = 0; z < dim; z++) {
        for (let y = 0; y < dim; y++) {
            for (let x = 0; x < dim; x++, i++) {
                target[i] = model(
                    (x + .5) / dim * 2 - 1,
                    (y + .5) / dim * 2 - 1,
                    (z + .5) / dim * 2 - 1,
                );
            }
        }
    }
    return target;
}

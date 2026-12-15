/**
 * Fast seeded pseudo-random numbers (xorshift32).
 * Far cheaper than Math.random() in the GA's hot loops, which call it millions of times.
 */

let seed = (Math.random() * 4294967296) >>> 0 || 1;

/** Uniform float in [0, 1). */
export function random() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
}

/** Uniform integer in [0, n). */
export const randomInt = n => (random() * n) | 0;

/**
 * Unit-cube geometry (centred on the origin) used for every voxel.
 *
 * Face order matters: it must match the neighbour lookup order in gl-renderer.js
 * (+X, -X, +Y, -Y, +Z, -Z).
 *
 * Winding order verified in NDC space (after projection + perspective divide):
 * in NDC (+X right, +Y up, +Z into screen), front-facing triangles wind clockwise.
 */

export const cubeFaces = [
    { n: [ 1, 0, 0], v: [[ .5,-.5,-.5], [ .5, .5,-.5], [ .5, .5, .5], [ .5,-.5, .5]] }, // +X
    { n: [-1, 0, 0], v: [[-.5,-.5, .5], [-.5, .5, .5], [-.5, .5,-.5], [-.5,-.5,-.5]] }, // -X
    { n: [ 0, 1, 0], v: [[-.5, .5,-.5], [-.5, .5, .5], [ .5, .5, .5], [ .5, .5,-.5]] }, // +Y
    { n: [ 0,-1, 0], v: [[-.5,-.5, .5], [-.5,-.5,-.5], [ .5,-.5,-.5], [ .5,-.5, .5]] }, // -Y
    { n: [ 0, 0, 1], v: [[ .5,-.5, .5], [ .5, .5, .5], [-.5, .5, .5], [-.5,-.5, .5]] }, // +Z
    { n: [ 0, 0,-1], v: [[-.5,-.5,-.5], [-.5, .5,-.5], [ .5, .5,-.5], [ .5,-.5,-.5]] }, // -Z
];

/** Two triangles per quad face. */
export const faceIndices = [0, 1, 2, 0, 2, 3];

/**
 * WebGL 2 voxel renderer.
 *
 * Each occupied voxel is drawn as a real cube; only faces not hidden by a
 * neighbouring voxel are emitted. Projection is done on the CPU (so the mesh is
 * rebuilt every draw), and the GPU does depth testing and shading.
 *
 * Vertex layout (11 floats): clip.xyzw (4), normal (3), colour (3), ao (1).
 */

import { PALETTE } from '../../config.js';
import { state } from '../../state.js';
import { camera } from '../camera.js';
import { cubeFaces, faceIndices } from './cube-geometry.js';
import { fragmentShader, vertexShader } from './shaders.js';

const FLOATS_PER_VERTEX = 11;
const BYTES_PER_FLOAT = 4;
const NEAR = .1, FAR = 120;
/** Matches the fragment shader's fog / clear colour. */
const BACKGROUND = [.035, .045, .09, 1];

function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
}

/**
 * Create a renderer bound to a canvas.
 * @param {HTMLCanvasElement} canvas
 * @throws if WebGL 2 is unavailable or the shaders fail to compile.
 */
export function createGLRenderer(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl) throw new Error('WebGL 2 is not available in this browser.');

    const program = gl.createProgram();
    gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, vertexShader));
    gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));

    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    const stride = FLOATS_PER_VERTEX * BYTES_PER_FLOAT;
    const attributes = [['aClip', 4, 0], ['aNormal', 3, 16], ['aColor', 3, 28], ['aAO', 1, 40]]; // [name, size, byte offset]
    for (const [name, size, offset] of attributes) {
        const location = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
    }
    gl.bindVertexArray(null);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    // The projection maps +Z (into the screen) to NDC +Z, so outward faces wind clockwise.
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.frontFace(gl.CW);
    gl.clearColor(...BACKGROUND);

    return { gl, program, vao, buffer, canvas };
}

/**
 * Transform a world-space point into [clipX, clipY, clipZ, depth], or null if it
 * lies behind the near plane.
 */
function projectPoint(x, y, z, view) {
    const dx = x - view.center - camera.x;
    const dy = y - view.center - camera.y;
    const dz = z - view.center - camera.z;

    const viewX = dx * view.cosYaw - dz * view.sinYaw;
    const viewZ = dx * view.sinYaw + dz * view.cosYaw;
    const viewY = dy * view.cosPitch + viewZ * view.sinPitch;
    const depth = -dy * view.sinPitch + viewZ * view.cosPitch;
    if (depth <= NEAR) return null;

    const clipZ = ((FAR + NEAR) / (FAR - NEAR)) * depth + (2 * FAR * NEAR) / (NEAR - FAR);
    return [viewX * .9, viewY * .9, clipZ, depth];
}

/**
 * Draw a voxel genome from the current camera position.
 * @param {ReturnType<typeof createGLRenderer>} renderer
 * @param {Uint8Array} genome  palette indices, indexed as x + y*D + z*D*D (0 = empty)
 */
export function renderVoxels(renderer, genome) {
    const { gl, program, vao, buffer, canvas } = renderer;
    const D = state.voxelDim;
    gl.viewport(0, 0, canvas.width, canvas.width);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const view = {
        center: D / 2 - .5,
        cosYaw: Math.cos(camera.yaw), sinYaw: Math.sin(camera.yaw),
        cosPitch: Math.cos(camera.pitch), sinPitch: Math.sin(camera.pitch),
    };

    const vertices = [];
    for (let z = 0, i = 0; z < D; z++) {
        for (let y = 0; y < D; y++) {
            for (let x = 0; x < D; x++, i++) {
                const colorIndex = genome[i];
                if (!colorIndex) continue;
                const rgb = PALETTE[colorIndex].map(c => c / 255);

                // Occupancy of the 6 neighbours, in cubeFaces order (+X, -X, +Y, -Y, +Z, -Z).
                const neighbour = [
                    genome[i + 1] || 0, genome[i - 1] || 0,
                    genome[i + D] || 0, genome[i - D] || 0,
                    genome[i + D * D] || 0, genome[i - D * D] || 0,
                ];

                for (let faceIndex = 0; faceIndex < 6; faceIndex++) {
                    const face = cubeFaces[faceIndex];
                    const nx = x + face.n[0], ny = y + face.n[1], nz = z + face.n[2];
                    const insideGrid = nx >= 0 && nx < D && ny >= 0 && ny < D && nz >= 0 && nz < D;
                    if (insideGrid && neighbour[faceIndex]) continue; // face hidden by a neighbouring voxel

                    // Cheap per-face brightness variation standing in for ambient occlusion.
                    const ao = 0.88 + 0.12 * ((x + y + z + faceIndex) % 3) / 2;
                    const points = face.v.map(v => projectPoint(x + v[0], y + v[1], z + v[2], view));
                    if (points.some(p => !p)) continue; // partly behind the camera

                    for (const vi of faceIndices) {
                        vertices.push(...points[vi], ...face.n, ...rgb, ao);
                    }
                }
            }
        }
    }

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / FLOATS_PER_VERTEX);
}

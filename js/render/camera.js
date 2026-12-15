/**
 * Free-fly camera for the 3D views, shared by the target and best-species canvases.
 *
 * `camera.dirty` is set whenever the camera moves so the main loop knows to
 * redraw the 3D views even while the simulation is paused.
 */

import { state } from '../state.js';

export const camera = { x: 0, y: 0, z: 0, yaw: 0, pitch: .2, dirty: true };

/** Lower-case names of the keys currently held down ('w', 'a', 's', 'd', ' ', 'shift'). */
export const pressedKeys = new Set();

let lastUpdate = performance.now();

/** Put the camera back in front of the model, scaled to the model's size. */
export function resetCamera() {
    const dim = state.voxelDim;
    camera.x = 0;
    camera.y = dim * .35;
    camera.z = -dim * 1.7;
    camera.yaw = 0;
    camera.pitch = .2;
    camera.dirty = true;
}

/** Rotate the view by a mouse movement delta (in pixels). */
export function lookBy(dx, dy) {
    camera.yaw += dx * .006;
    camera.pitch = Math.max(-1.5, Math.min(1.5, camera.pitch + dy * .006));
    camera.dirty = true;
}

/** Apply held WASD / Space / Shift keys. Call once per animation frame. */
export function updateCamera(now) {
    const dt = Math.min(.05, (now - lastUpdate) / 1000);
    lastUpdate = now;
    if (state.mode !== '3d' || !pressedKeys.size) return;

    const speed = state.voxelDim * .9 * dt;
    const cosYaw = Math.cos(camera.yaw), sinYaw = Math.sin(camera.yaw);
    const cosPitch = Math.cos(camera.pitch), sinPitch = Math.sin(camera.pitch);

    let forward = 0, right = 0, up = 0;
    if (pressedKeys.has('w')) forward++;
    if (pressedKeys.has('s')) forward--;
    if (pressedKeys.has('d')) right++;
    if (pressedKeys.has('a')) right--;
    if (pressedKeys.has(' ')) up++;
    if (pressedKeys.has('shift')) up--;

    camera.x += (sinYaw * cosPitch * forward + cosYaw * right) * speed;
    camera.y += (-sinPitch * forward + up) * speed;
    camera.z += (cosYaw * cosPitch * forward - sinYaw * right) * speed;
    camera.dirty = true;
}

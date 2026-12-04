import * as THREE from 'three';
import { HOT } from '../../config/story.js';
import { clamp } from '../../lib/math.js';

const tmp = new THREE.Vector3();

/** Pin the door's listening hotspots to their 3D anchors (chapter 03). */
export function updateHotspots(ctx) {
  const { S, dom, world, camera } = ctx;
  if (!(S.mode === 'door' && !S.busy)) return;
  HOT.forEach((h, i) => {
    const b = dom.hotButtons[i];
    if (!b) return;
    tmp.set(...h.w).applyMatrix4(world.roomG.matrixWorld).project(camera);
    b.style.left = clamp((tmp.x * 0.5 + 0.5) * innerWidth, 70, innerWidth - 70) + 'px';
    b.style.top = clamp((-tmp.y * 0.5 + 0.5) * innerHeight, 90, innerHeight - 130) + 'px';
  });
}

/** Chapter 04: rings trailing the pointer, fading in with the transformation. */
export function updateTrail(ctx) {
  const { S, dom, pointer: mouse, world } = ctx;
  const canvas = dom.trail;
  if (!canvas) return;
  const tx = dom.trailCtx || (dom.trailCtx = canvas.getContext('2d'));
  tx.clearRect(0, 0, canvas.width, canvas.height);
  if (!S.trail) return;
  mouse.hist.unshift([mouse.px, mouse.py]);
  if (mouse.hist.length > 16) mouse.hist.pop();
  const mm = world.post.uniforms.morph.value;
  mouse.hist.forEach(([x, y], i) => {
    if (i < 2) return;
    tx.strokeStyle = `rgba(232,229,221,${(1 - i / 16) * 0.32 * mm})`;
    tx.lineWidth = 1;
    tx.beginPath(); tx.arc(x, y, 13 + i * 0.4, 0, Math.PI * 2); tx.stroke();
  });
}

/**
 * Adaptive resolution: every two seconds, drop the off-screen render scale if
 * frames are slow (> ~42 fps budget), raise it back when they are fast.
 */
export function updateAdaptiveResolution(ctx, dt) {
  const { S, world } = ctx;
  S.ft = (S.ft || 0.016) * 0.95 + dt * 0.05;
  S.rsT = (S.rsT || 0) + dt;
  if (S.rsT > 2) {
    S.rsT = 0;
    const old = S.rs;
    if (S.ft > 0.024 && S.rs > 0.55) S.rs = Math.max(0.55, S.rs - 0.15);
    else if (S.ft < 0.0145 && S.rs < 1) S.rs = Math.min(1, S.rs + 0.1);
    if (old !== S.rs) world.post.setScale(S.rs);
  }
}

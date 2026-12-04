import * as THREE from 'three';
import { BUILDING_DEPTH } from '../../config/story.js';
import { clamp, lerp, sst } from '../../lib/math.js';

const tmp = new THREE.Vector3();
const look = new THREE.Vector3();
const STRIDE = 0.72;

/**
 * Chapter 03's walk: along a rail out of the room, then endlessly down the
 * corridor (3 m bays repeat). Head bob, footsteps on each stride, a slow
 * look-around, and a gradual stop when the script says so.
 */
export function updateCorridorWalk(ctx, dt) {
  const { S, A, cam } = ctx;
  const W = S.walk, vmax = STRIDE, RL = S.railLength;
  W.t += dt;
  const tv = W.stop ? 0.18 : vmax;
  W.v += (tv - W.v) * Math.min(1, dt * (W.stop ? 1.1 : 0.5));
  W.d += W.v * dt;
  S.walked = Math.max(0, W.d - RL);
  S.doorAng = S.dDoorAng = 0.2 + 0.78 * sst(clamp(W.d / 1.05, 0, 1));

  let px, py, pz;
  if (W.d < RL) {
    S.rail.getPointAt(W.d / RL, tmp);
    px = tmp.x; py = tmp.y; pz = tmp.z;
    S.rail.getTangentAt(W.d / RL, look);
  } else {
    px = 1; py = 1.52; pz = 3.4 + ((W.d - RL) % 3);
    look.set(0, 0, 1);
  }

  const amp = Math.min(1, W.v / vmax), ph = Math.PI * W.d / STRIDE, stepI = Math.floor(W.d / STRIDE);
  if (stepI > W.step && W.d > 0.3) { W.step = stepI; A.step(0.22 + amp * 0.1); }

  cam.p.set(px + Math.sin(ph) * 0.011 * amp, py + Math.cos(2 * ph) * 0.012 * amp - 0.006 * amp, pz);
  cam.dp.copy(cam.p); cam.v.set(0, 0, 0);
  const ly = lerp(0.95, 1.46, sst(clamp(W.d / 1.4, 0, 1)));
  cam.t.set(px + look.x * 3 + Math.sin(W.t * 0.27) * 0.12, ly + Math.sin(W.t * 0.19) * 0.04, pz + Math.max(0.6, look.z) * 3);
  cam.dt.copy(cam.t); cam.vt.set(0, 0, 0);
  cam.droll = Math.sin(ph) * 0.006 * amp;
  cam.dfov = lerp(52, 48, clamp(W.d / 2, 0, 1));
  cam.k = 1.4;
}

let lastReadout = '';

/**
 * Corridor lighting (walk and opening shot), the end door that stays ahead of
 * you, its brightening outline, the distance readout, and the light leaking
 * under the door during the opening.
 */
export function updateCorridorAmbience(ctx, dt) {
  const { S, cam, world, dom } = ctx;
  const { corrLight, endDoor, seamMat, spillMat, beamMat } = world;
  if (S.corr) {
    endDoor.position.z = cam.p.z + 10.5;
    corrLight.intensity = 0.7;
    corrLight.position.set(1, 2.4, cam.p.z + 1.4);
    seamMat.opacity = 0.3 + Math.min(0.65, S.walked / 14);
    const html = `Distance walked <b>${S.walked.toFixed(2)} m</b><br>Building depth on record <b>${BUILDING_DEPTH.toFixed(2)} m</b><br>${S.walked > BUILDING_DEPTH ? '<b>Exceeded</b>' : '&nbsp;'}`;
    if (dom.corr && html !== lastReadout) { dom.corr.innerHTML = html; lastReadout = html; }
  } else if (S.intro) {
    corrLight.intensity = 0.32;
    corrLight.position.set(1.05, 2.5, 4.6);
  } else {
    corrLight.intensity = 0;
  }
  if (S.intro) {
    spillMat.uniforms.a.value = Math.min(1, spillMat.uniforms.a.value + dt * 0.4);
    beamMat.uniforms.a.value = spillMat.uniforms.a.value;
  }
}

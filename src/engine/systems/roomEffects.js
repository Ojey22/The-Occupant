import * as THREE from 'three';
import { VISITS } from '../../config/environment.js';
import { lerp } from '../../lib/math.js';

const tmp = new THREE.Vector3();
let baseDoor = null, darkDoor = null; // created lazily, after ColorManagement is configured

/**
 * The room is never quite square. Its matrix carries a permanent slight shear
 * that slowly drifts, and warps hard during the metamorphosis. It snaps back to
 * true during the opening shot (`S.ib`). The bed grows with each visit.
 * @param m film morph amount, read before this frame's easing (as in the original)
 */
export function updateRoomDistortion(ctx, dt, t, m) {
  const { S, world } = ctx;
  const kk = 0.028 + m * 0.07 * Math.sin(t * 0.31);
  const sz = S.corr ? 1 : 1 + 0.01 * Math.sin(t * 0.07) + m * 0.05 * Math.sin(t * 0.43);
  const sx = 1 - 0.006 * Math.sin(t * 0.09) + m * 0.03 * Math.sin(t * 0.37 + 1);
  const prev = S.ib == null ? 0 : S.ib;
  S.ib = prev + ((S.intro || S.push ? 1 : 0) - prev) * Math.min(1, dt * 0.7);
  const ib = S.ib;
  world.roomG.matrix.set(
    lerp(sx, 1, ib), lerp(kk, 0.028, ib), 0, 0,
    0, 1, 0, 0,
    0, -0.008 - m * 0.03, lerp(sz, 1, ib), 0,
    0, 0, 0, 1,
  );
  world.roomG.matrixWorldNeedsUpdate = true;
  world.bedG.scale.setScalar(1 + Math.min(VISITS, 6) * 0.03 + S.bedExtra);
}

/** Light flicker, fog, ambient level, the apple's light, the lamp and the window shaft. */
export function updateAtmosphere(ctx, dt, t) {
  const { S, world, scene, camera } = ctx;
  const P = world.post.uniforms;
  const { spot, hemi, appleSpot, appleFill, appleG, lamp, shaftMat } = world;

  S.flickT = Math.max(0, S.flickT - dt);
  const fl = (Math.random() - 0.5) * 0.03 * (1 - P.still.value) + (S.flickT > 0 ? (Math.random() - 0.6) * 0.4 * S.flickT : 0);
  P.flick.value = fl - S.pulse * 0.07;
  spot.intensity = S.spotI * (1 + fl * 0.6) * (0.8 + 0.2 * Math.sin(t * 0.13) * Math.sin(t * 0.071 + 1));

  scene.fog.density += (S.fogT - scene.fog.density) * Math.min(1, dt * 1.2);
  hemi.intensity += (S.hemiT - hemi.intensity) * Math.min(1, dt * 0.9);
  appleSpot.intensity += (S.appleT - appleSpot.intensity) * Math.min(1, dt * 0.6);
  appleG.getWorldPosition(appleSpot.target.position);
  appleFill.intensity += ((S.fillT || 0) - appleFill.intensity) * Math.min(1, dt * 0.6);
  appleFill.position.copy(camera.position).add(tmp.set(0.25, 0.15, 0).applyQuaternion(camera.quaternion));
  lamp.intensity = 0.3 * (hemi.intensity / 0.12);
  shaftMat.uniforms.a.value = 1 - P.still.value * 0.6;
}

/** Ease the film shader's uniforms toward their targets; aim the focus pull. */
export function updateFilmUniforms(ctx, dt) {
  const { S, world, camera } = ctx;
  const P = world.post.uniforms;
  const e1 = 1 - Math.exp(-dt * 1.5);
  P.focus.value += (S.focusT - P.focus.value) * e1;
  P.morph.value += (S.morphT - P.morph.value) * (1 - Math.exp(-dt * 1.2));
  P.still.value += (S.stillT - P.still.value) * Math.min(1, dt * 0.8);
  P.fade.value += (S.fadeT - P.fade.value) * (1 - Math.exp(-dt * S.fadeK));
  world.uniforms.breath.value = 0.0035 + P.morph.value * 0.035;

  const fo = S.inspecting ? world.items[S.inspecting.id] : S.focusObj;
  if (fo) {
    fo.getWorldPosition(tmp);
    tmp.project(camera);
    P.fpos.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5);
  }
}

/** The door's swing and darkening; the window's slow retreat. */
export function updateDoorAndWindow(ctx, dt) {
  const { S, world } = ctx;
  if (!baseDoor) { baseDoor = new THREE.Color(0x4a372a); darkDoor = new THREE.Color(0x150f0b); }
  if (!S.walk) S.doorAng += (S.dDoorAng - S.doorAng) * (1 - Math.exp(-dt * 0.9));
  world.doorG.rotation.y = S.doorAng;
  world.doorMat.color.lerp(S.doorDark ? darkDoor : baseDoor, Math.min(1, dt * 0.35));
  world.windowG.position.z += (-2.98 + S.winZ - world.windowG.position.z) * Math.min(1, dt * 0.25);
}

/**
 * The bodiless shadow: crosses the floor as an abnormality, and in chapter 04
 * stays, grows and moves with more legs than it should.
 */
export function updateShadowFigure(ctx, dt, t, m) {
  const { S, world } = ctx;
  const { caster, figure: CF } = world;
  let cx = -9, cy = -9, sc = 1, act4 = false;
  if (S.shadowT >= 0) {
    S.shadowT += dt / 9;
    if (S.shadowT > 1) S.shadowT = -1;
    else { cx = lerp(-1.1, 1.15, S.shadowT); cy = 1.3; }
  }
  if (S.ch === 4 && m > 0.2) { act4 = true; cx = Math.sin(t * 0.085) * 0.42; cy = 1.3; sc = 0.85 + m * 0.55; }
  caster.position.set(cx, cy, -2.05);
  caster.scale.setScalar(sc);
  if (cy > 0) {
    const sp = act4 ? 0.6 + m * 1.4 : 1.6;
    CF.segs.forEach((g, i) => { g.scale.y = g.userData.b * (1 + 0.09 * Math.sin(t * sp * 1.4 - i * 0.7)); });
    CF.fig.rotation.z = Math.sin(t * 0.4) * 0.04;
    CF.extra.forEach(({ a, b, c, i }) => {
      const w = act4 ? m : 0.4;
      a.g.rotation.z = a.base + Math.sin(t * sp * 1.1 + i * 2.1) * 0.28 * w;
      b.g.rotation.z = b.base + Math.sin(t * sp * 1.7 + i) * 0.45 * w;
      c.g.rotation.z = c.base + Math.sin(t * sp * 2.3 + i * 3) * 0.5 * w;
    });
    CF.arm.g.rotation.z = CF.arm.base + Math.sin(t * 0.7) * 0.12;
    CF.shin.g.rotation.z = CF.shin.base + Math.sin(t * 0.5 + 1) * 0.08;
  }
}

/** Dust motes drifting in the window light. */
export function updateDust(ctx, t) {
  const { base, positions, geo, count } = ctx.world.dust;
  for (let i = 0; i < count; i++) {
    const b = base[i];
    positions[i * 3] = b.x + Math.sin(t * 0.11 + i) * 0.04;
    positions[i * 3 + 1] = b.y + Math.sin(t * 0.17 + i * 1.7) * 0.05;
    positions[i * 3 + 2] = b.z + Math.cos(t * 0.13 + i) * 0.03;
  }
  geo.attributes.position.needsUpdate = true;
}

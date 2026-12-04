import * as THREE from 'three';

const frustum = new THREE.Frustum();
const projView = new THREE.Matrix4();
const tmp = new THREE.Vector3();

/** Is the object's origin inside the camera frustum? */
function isVisible(camera, o) {
  projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projView);
  o.getWorldPosition(tmp);
  return frustum.containsPoint(tmp);
}

/**
 * ABNORMALITIES: one at a time, never announced.
 *   clock   runs backwards for three seconds (with a glassy whine)
 *   door    darkens for six seconds
 *   shadow  a figure's shadow crosses the floor
 *   shift   the chair or case moves, but only while you are not looking at it
 *   window  the window recedes a little further into the wall (it never comes back)
 *   flick   the light stutters
 */
export function triggerOddity(ctx) {
  const { S, A, world, camera } = ctx;
  const k = ['clock', 'door', 'shadow', 'shift', 'window', 'flick'][Math.floor(Math.random() * 6)];
  if (k === 'clock') {
    S.clockDir = -1;
    A.set(A.glass, 0.012, 0.8);
    setTimeout(() => { S.clockDir = 1; A.set(A.glass, 0.004, 2); }, 3200);
  } else if (k === 'door') {
    S.doorDark = 1;
    A.set(A.drone, 0.16, 2);
    setTimeout(() => { S.doorDark = 0; A.set(A.drone, 0.09, 4); }, 6000);
  } else if (k === 'shadow') {
    if (S.shadowT < 0) {
      S.shadowT = 0;
      A.skitter(1.6, 0.09);
      setTimeout(() => A.skitter(2, 0.07), 3500);
    }
  } else if (k === 'shift') {
    for (const o of [world.chairG, world.caseG]) {
      if (!isVisible(camera, o)) {
        o.rotation.y += (Math.random() < 0.5 ? -1 : 1) * 0.09;
        o.position.x += (Math.random() - 0.5) * 0.05;
        break;
      }
    }
  } else if (k === 'window') {
    S.winZ = Math.max(-0.42, S.winZ - 0.07);
  } else {
    S.flickT = 0.7;
    A.buzz(0.6);
  }
}

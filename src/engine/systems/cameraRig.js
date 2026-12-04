import * as THREE from 'three';
import { REDUCED_MOTION } from '../../config/environment.js';

const tmp = new THREE.Vector3();
const look = new THREE.Vector3();

/** Critically damped spring toward `d` (stiffness k). */
function spring(p, v, d, k, dt) {
  tmp.subVectors(d, p).multiplyScalar(k * k).addScaledVector(v, -2 * k);
  v.addScaledVector(tmp, dt);
  p.addScaledVector(v, dt);
}

/**
 * The handheld camera: springs toward the director's marks, breathes slightly,
 * and leans with the pointer (parallax). Parallax is muted during the keyhole
 * shot, the walk, stillness and for reduced motion.
 */
export function updateCameraRig(ctx, dt, t) {
  const { S, cam, camera, pointer: mouse, world } = ctx;
  const P = world.post.uniforms;

  spring(cam.p, cam.v, cam.dp, cam.k, dt);
  spring(cam.t, cam.vt, cam.dt, cam.k, dt);
  cam.fov += (cam.dfov - cam.fov) * (1 - Math.exp(-dt * cam.k));
  cam.roll += (cam.droll - cam.roll) * (1 - Math.exp(-dt * cam.k * 0.8));

  const ke = 1 - Math.exp(-dt * 2.4);
  mouse.sx += (mouse.x - mouse.sx) * ke;
  mouse.sy += (mouse.y - mouse.sy) * ke;

  camera.position.copy(cam.p);
  camera.position.y += Math.sin(t * 0.35) * 0.006 * (1 - S.stillT);
  camera.lookAt(cam.t);

  const prev = S.parAmt == null ? 1 : S.parAmt;
  S.parAmt = prev + ((S.push ? 0 : 1) - prev) * Math.min(1, dt * 2.2);
  const par = S.parAmt * (REDUCED_MOTION ? 0.2 : (1 - P.still.value * 0.85) * (S.ch >= 1 ? 1 : 0.3)) * (S.walk ? 0.3 : 1);
  camera.translateX(mouse.sx * 0.06 * par);
  camera.translateY(-mouse.sy * 0.04 * par);
  look.copy(cam.t);
  tmp.set(1, 0, 0).applyQuaternion(camera.quaternion);
  look.addScaledVector(tmp, mouse.sx * 0.16 * par);
  look.y -= mouse.sy * 0.1 * par;
  camera.lookAt(look);
  if (Math.abs(cam.roll) > 1e-4) camera.rotateZ(cam.roll);

  if (Math.abs(camera.fov - cam.fov) > 0.01) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
}

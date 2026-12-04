import * as THREE from 'three';
import { M } from '../materials/materials.js';
import { scaleUV } from '../geometry/builders.js';

/** Ceiling height, metres. The room is 4.2 m wide (x) and 5 m deep (z). */
export const ROOM_HEIGHT = 3.1;

/** Placement functions for the four wall planes (u runs along the wall). */
const back = (m, cu, cy) => m.position.set(cu, cy, -2.5);
const front = (m, cu, cy) => { m.rotation.y = Math.PI; m.position.set(-cu, cy, 2.5); };
const left = (m, cu, cy) => { m.rotation.y = Math.PI / 2; m.position.set(-2.1, cy, -cu); };
const right = (m, cu, cy) => { m.rotation.y = -Math.PI / 2; m.position.set(2.1, cy, cu); };

/** Walls (with openings for the window and door), floor, ceiling, skirting, cornice, rug. */
export function buildShell(b, mats, tex) {
  const { mk, box, wall, root } = b;
  const H = ROOM_HEIGHT;
  // back wall around the window opening
  wall(-2.1, -0.6, 0, H, back); wall(0.6, 2.1, 0, H, back); wall(-0.6, 0.6, 2.45, H, back); wall(-0.6, 0.6, 0, 0.95, back);
  // front wall around the door opening
  wall(-2.1, -1.35, 0, H, front); wall(-0.45, 2.1, 0, H, front); wall(-1.35, -0.45, 2.2, H, front);
  wall(-2.5, 2.5, 0, H, left); wall(-2.5, 2.5, 0, H, right);

  mk(scaleUV(new THREE.PlaneGeometry(4.2, 5), 5.8, 3.33), mats.floorMat, 0, 0, 0, root, { rx: -Math.PI / 2, cs: false });
  mk(scaleUV(new THREE.PlaneGeometry(4.2, 5), 2, 2.4), mats.ceilMat, 0, H, 0, root, { rx: Math.PI / 2, cs: false });
  // skirting
  box(4.2, 0.14, 0.02, mats.woodDark, 0, 0.07, -2.49); box(2.55, 0.14, 0.02, mats.woodDark, -0.825, 0.07, 2.49); box(0.75, 0.14, 0.02, mats.woodDark, 1.725, 0.07, 2.49);
  box(0.02, 0.14, 5, mats.woodDark, -2.09, 0.07, 0); box(0.02, 0.14, 5, mats.woodDark, 2.09, 0.07, 0);
  // cornice
  box(4.2, 0.09, 0.05, mats.plaster, 0, H - 0.045, -2.475); box(4.2, 0.09, 0.05, mats.plaster, 0, H - 0.045, 2.475);
  box(0.05, 0.09, 5, mats.plaster, -2.075, H - 0.045, 0); box(0.05, 0.09, 5, mats.plaster, 2.075, H - 0.045, 0);
  // rug
  mk(new THREE.PlaneGeometry(1.5, 2.2), M({ map: tex.rug, roughness: 1 }), 0.15, 0.004, 0.2, root, { rx: -Math.PI / 2, cs: false });
}

/**
 * The window, set too deep into the wall. Its frame group drifts further away
 * (an "abnormality") so it is returned for the engine to animate.
 */
export function buildWindow(b, mats, tex) {
  const { mk, box, root } = b;
  const RV = 0.95; // recess depth
  box(0.04, 1.5, RV, mats.plaster, -0.62, 1.7, -2.5 - RV / 2); box(0.04, 1.5, RV, mats.plaster, 0.62, 1.7, -2.5 - RV / 2);
  box(1.28, 0.04, RV, mats.plaster, 0, 2.47, -2.5 - RV / 2); box(1.36, 0.05, RV + 0.14, mats.plaster, 0, 0.925, -2.5 - RV / 2 + 0.07);

  const windowG = new THREE.Group();
  windowG.position.z = -2.98;
  root.add(windowG);
  box(0.07, 1.5, 0.08, mats.woodDark, -0.565, 1.7, 0, windowG); box(0.07, 1.5, 0.08, mats.woodDark, 0.565, 1.7, 0, windowG);
  box(1.2, 0.07, 0.08, mats.woodDark, 0, 2.415, 0, windowG); box(1.2, 0.07, 0.08, mats.woodDark, 0, 0.985, 0, windowG);
  box(0.045, 1.43, 0.06, mats.woodDark, 0, 1.7, 0, windowG); box(1.13, 0.045, 0.06, mats.woodDark, 0, 1.98, 0, windowG);
  mk(new THREE.PlaneGeometry(1.16, 1.46), new THREE.MeshStandardMaterial({ map: tex.glass, transparent: true, roughness: 0.15, metalness: 0, depthWrite: false }), 0, 1.7, 0.01, windowG, { cs: false });

  // the hospital across the street; unaffected by fog so it reads as "outside"
  const facade = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshBasicMaterial({ map: tex.facade, fog: false }));
  facade.position.set(0, 2.6, -10);
  root.add(facade);

  return { windowG };
}

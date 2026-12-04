import * as THREE from 'three';
import { M } from '../materials/materials.js';
import { scaleUV } from '../geometry/builders.js';

/** Corridor geometry is 30 m long; the walk recycles 3 m bays so it never ends. */
const CORRIDOR_LENGTH = 30;
const CORRIDOR_Z0 = 2.52;

/**
 * The corridor beyond the door, built in repeating three-metre bays, and the
 * door at its far end (which the engine keeps 10.5 m ahead of the camera).
 * Hidden until chapter 00's keyhole shot and chapter 03's walk.
 */
export function buildCorridor(b, mats, tex) {
  const { box, sph, root } = b;
  const corrG = new THREE.Group();
  corrG.visible = false;
  root.add(corrG);

  const CL = CORRIDOR_LENGTH, z0 = CORRIDOR_Z0;
  const fl = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(1.5, CL), 2.08, 20), M({ map: tex.floor, color: 0x6e665f, roughness: 0.8 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0.9, 0, z0 + CL / 2); fl.receiveShadow = true; corrG.add(fl);
  const ce = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(1.5, CL), 0.75, 20), mats.ceilMat);
  ce.rotation.x = Math.PI / 2; ce.position.set(0.9, 2.7, z0 + CL / 2); corrG.add(ce);
  const run = new THREE.Mesh(new THREE.PlaneGeometry(0.7, CL), M({ color: 0x1d1916, roughness: 1 }));
  run.rotation.x = -Math.PI / 2; run.position.set(0.9, 0.003, z0 + CL / 2); corrG.add(run);

  const lw = (x, ry) => {
    const g = new THREE.PlaneGeometry(CL, 2.7, 60, 4), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
    const m = new THREE.Mesh(g, mats.corrWallMat);
    m.rotation.y = ry; m.position.set(x, 1.35, z0 + CL / 2); m.receiveShadow = true;
    corrG.add(m);
  };
  lw(0.15, Math.PI / 2); lw(1.65, -Math.PI / 2);

  for (let i = 0; i < 10; i++) {
    const z = z0 + 1 + i * 3;
    box(0.04, 2.05, 0.85, mats.doorMat, 0.17, 1.025, z, corrG); box(0.05, 0.08, 0.97, mats.woodDark, 0.17, 2.08, z, corrG); sph(0.025, mats.brass, 0.2, 1.0, z + 0.3, corrG);
    const z2 = z + 1.3;
    box(0.04, 2.05, 0.85, mats.doorMat, 1.63, 1.025, z2, corrG); box(0.05, 0.08, 0.97, mats.woodDark, 1.63, 2.08, z2, corrG); sph(0.025, mats.brass, 1.6, 1.0, z2 - 0.3, corrG);
    box(0.8, 0.004, 0.12, M({ color: 0x8a857c, emissive: 0x3a3732 }), 0.9, 0.006, z + 0.2, corrG, { cs: false });
  }

  // the door at the end, outlined by light that brightens the further you walk
  const endDoor = new THREE.Group();
  corrG.add(endDoor);
  box(0.95, 2.1, 0.05, mats.doorMat, 0, 1.05, 0, endDoor);
  const seamMat = new THREE.MeshBasicMaterial({ color: 0xd8d4cb, fog: false, transparent: true, opacity: 0.35 });
  [[0, 2.11, 0.97, 0.012], [0, 0.004, 0.97, 0.012], [-0.48, 1.05, 0.012, 2.1], [0.48, 1.05, 0.012, 2.1]].forEach(([x, y, w, h]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), seamMat);
    m.position.set(x, y, 0.03); m.rotation.y = Math.PI;
    endDoor.add(m);
  });
  endDoor.position.set(0.9, 0, 14);

  return { corrG, endDoor, seamMat };
}

import * as THREE from 'three';
import { M } from '../materials/materials.js';
import { softBox } from '../geometry/builders.js';
import uvVert from '../shaders/uv.vert.glsl?raw';
import spillFrag from '../shaders/doorSpill.frag.glsl?raw';
import rimVert from '../shaders/rimFacing.vert.glsl?raw';
import beamFrag from '../shaders/keyholeBeam.frag.glsl?raw';

/** Keyhole position on the door leaf (door-local metres). The opening shot pushes the camera through it. */
export const KEYHOLE = { x: 0.82, y: 0.905 };

/** Traces a keyhole outline (circle + tapered slot) into a THREE.Path / Shape. */
function keyhole(path, cx, cy) {
  const r = 0.016, a0 = Math.atan2(-0.0144, 0.007), a1 = Math.atan2(-0.0144, -0.007) + Math.PI * 2;
  path.moveTo(cx + 0.007, cy - 0.0144);
  path.absarc(cx, cy, r, a0, a1, false);
  path.lineTo(cx - 0.012, cy - 0.052);
  path.lineTo(cx + 0.012, cy - 0.052);
  path.closePath();
  return path;
}

/**
 * The door: frame, a panelled leaf with a real keyhole cut through it, brass
 * escutcheons and levers on both faces, the corridor-side wall around it,
 * and the light that leaks from the room into the corridor.
 */
export function buildDoor(b, mats, uniforms) {
  const { mk, box, cyl, wall, root } = b;
  const { x: KX, y: KY } = KEYHOLE;

  // frame, room side and corridor side
  box(0.08, 2.28, 0.03, mats.woodDark, 0.41, 1.14, 2.485); box(0.08, 2.28, 0.03, mats.woodDark, 1.39, 1.14, 2.485); box(1.06, 0.09, 0.03, mats.woodDark, 0.9, 2.245, 2.485);
  box(0.08, 2.28, 0.03, mats.woodDark, 0.41, 1.14, 2.535); box(0.08, 2.28, 0.03, mats.woodDark, 1.39, 1.14, 2.535); box(1.06, 0.09, 0.03, mats.woodDark, 0.9, 2.245, 2.535);
  box(0.012, 2.2, 0.07, mats.woodDark, 0.444, 1.1, 2.505); box(0.012, 2.2, 0.07, mats.woodDark, 1.356, 1.1, 2.505); box(0.9, 0.012, 0.07, mats.woodDark, 0.9, 2.206, 2.505);

  const doorG = new THREE.Group();
  doorG.position.set(0.45, 0, 2.47);
  root.add(doorG);
  (() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(0.9, 0); sh.lineTo(0.9, 2.2); sh.lineTo(0, 2.2); sh.closePath();
    sh.holes.push(keyhole(new THREE.Path(), KX, KY));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 24 });
    g.translate(0, 0, -0.025);
    mk(g, mats.doorMat, 0, 0, 0, doorG);
    const plate = (z) => {
      const p = new THREE.Shape(), w = 0.026, y0 = KY - 0.09, y1 = KY + 0.16;
      p.moveTo(KX - w, y0 + w); p.absarc(KX, y0 + w, w, Math.PI, Math.PI * 2, false); p.lineTo(KX + w, y1 - w); p.absarc(KX, y1 - w, w, 0, Math.PI, false); p.closePath();
      p.holes.push(keyhole(new THREE.Path(), KX, KY));
      const pg = new THREE.ExtrudeGeometry(p, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 24 });
      mk(pg, mats.brass, 0, 0, z, doorG);
    };
    plate(-0.0315); plate(0.0265);
    [-1, 1].forEach((sd) => {
      [[0.24, 1.62], [0.6, 1.62], [0.24, 0.6], [0.6, 0.6]].forEach(([x, y]) => {
        mk(softBox(0.26, 0.78, 0.012, 0.004), mats.doorMat, x, y, sd * 0.03, doorG);
        box(0.29, 0.81, 0.004, mats.woodDark, x, y, sd * 0.0265, doorG);
      });
      cyl(0.024, 0.024, 0.012, mats.brass, KX, 1.06, sd * 0.034, doorG, { rx: Math.PI / 2 });
      const lv = new THREE.Group();
      lv.position.set(KX, 1.06, sd * 0.05);
      doorG.add(lv);
      mk(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 10), mats.brass, 0, 0, sd * -0.006, lv, { rx: Math.PI / 2 });
      mk(softBox(0.12, 0.016, 0.016, 0.006), mats.brass, -0.06, -0.004, sd * 0.008, lv, { rz: 0.05 });
    });
    box(0.11, 0.06, 0.004, M({ color: 0x8d877b, roughness: 0.45 }), 0.45, 1.92, 0.03, doorG); // the room-number plate
  })();

  // corridor face of the front wall, so the room cannot be seen through it
  const corrPlace = (m, cu, cy) => m.position.set(cu, cy, 2.52);
  wall(0.15, 0.45, 0, 2.7, corrPlace, mats.corrWallMat, 1);
  wall(1.35, 1.65, 0, 2.7, corrPlace, mats.corrWallMat, 1);
  wall(0.45, 1.35, 2.2, 2.7, corrPlace, mats.corrWallMat, 1);

  // light from the room: a fan on the corridor floor, and a thread of light from the keyhole
  const spillMat = new THREE.ShaderMaterial({
    uniforms: { time: uniforms.time, a: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: uvVert, fragmentShader: spillFrag,
  });
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), spillMat);
  spill.rotation.x = -Math.PI / 2;
  spill.position.set(0.9, 0.004, 3.15);
  spill.visible = false;
  root.add(spill);

  const beamMat = new THREE.ShaderMaterial({
    uniforms: { a: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: rimVert, fragmentShader: beamFrag,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.012, 1.6, 24, 1, true), beamMat);
  beam.rotation.x = Math.PI / 2;
  beam.position.set(KX, KY, 0.03 + 0.8);
  beam.visible = false;
  doorG.add(beam);

  // the bright line under the door
  const gap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.012, 0.004), new THREE.MeshBasicMaterial({ color: 0x6c675f }));
  gap.position.set(0.9, 0.006, 2.5);
  root.add(gap);

  return { doorG, spill, spillMat, beam, beamMat };
}

import * as THREE from 'three';
import { M } from '../materials/materials.js';
import { softBox } from '../geometry/builders.js';

const V = THREE.Vector3;

/** The bed. It grows a little on every visit (scaled by the engine). */
export function buildBed(b, mats) {
  const { mk, box, cyl, sph, root } = b;
  const bedG = new THREE.Group();
  bedG.position.set(-2.07, 0, -2.44);
  root.add(bedG);
  [[0.04, 0.04, 1.32], [1.02, 0.04, 1.32], [0.04, 2.06, 0.94], [1.02, 2.06, 0.94]].forEach(([x, z, h]) => {
    cyl(0.034, 0.04, h, mats.woodDark, x, h / 2, z, bedG);
    sph(0.05, mats.woodDark, x, h + 0.03, z, bedG);
  });
  box(0.94, 0.6, 0.035, mats.woodDark, 0.53, 0.82, 0.04, bedG); box(1.04, 0.07, 0.06, mats.woodDark, 0.53, 1.18, 0.04, bedG);
  for (let i = 0; i < 6; i++) box(0.02, 0.012, 0.012, mats.blackMat, 0.18 + i * 0.14, 0.82, 0.062, bedG);
  box(0.94, 0.36, 0.035, mats.woodDark, 0.53, 0.6, 2.06, bedG); box(1.04, 0.06, 0.06, mats.woodDark, 0.53, 0.81, 2.06, bedG);
  box(0.04, 0.16, 2, mats.woodDark, 0.04, 0.36, 1.05, bedG); box(0.04, 0.16, 2, mats.woodDark, 1.02, 0.36, 1.05, bedG);
  mk(softBox(0.98, 0.2, 1.98, 0.05), mats.linen, 0.53, 0.52, 1.05, bedG);
  // the blanket keeps a shape: rumpled, and pressed down where something wide lay
  (() => {
    const g = softBox(1.08, 0.06, 1.52, 0.03, 14, 2, 22), p = g.attributes.position, v = new V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (v.y > 0) {
        v.y += Math.sin(v.x * 13 + v.z * 3.2) * 0.007 + Math.sin(v.z * 9.1 - v.x * 2) * 0.006;
        v.y -= 0.05 * Math.exp(-(((v.x + 0.02) / 0.27) ** 2) - (((v.z + 0.05) / 0.5) ** 2));
      }
      if (v.y < 0 && Math.abs(v.x) > 0.5) v.y -= 0.15;
      if (v.y < 0 && v.z > 0.72) v.y -= 0.13;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    mk(g, mats.blanketMat, 0.53, 0.64, 1.3, bedG);
  })();
  mk(softBox(0.72, 0.14, 0.4, 0.065), mats.linen, 0.53, 0.69, 0.32, bedG, { rz: 0.03, ry: 0.04 });
  return { bedG };
}

/** Writing desk with papers, a pen, an inkwell; and pages fallen to the floor. */
export function buildDesk(b, mats) {
  const { box, cyl, sph, root } = b;
  box(0.62, 0.04, 1.15, mats.wood, 1.77, 0.75, -1.3);
  [[1.5, -1.82], [2.04, -1.82], [1.5, -0.78], [2.04, -0.78]].forEach(([x, z]) => cyl(0.022, 0.015, 0.73, mats.wood, x, 0.365, z));
  box(0.58, 0.1, 1.1, mats.wood, 1.77, 0.68, -1.3); box(0.012, 0.08, 0.5, mats.woodDark, 1.465, 0.68, -1.3); sph(0.013, mats.brass, 1.455, 0.68, -1.3);
  box(0.21, 0.003, 0.29, mats.paperMat, 1.8, 0.772, -1.05, root, { ry: 0.22 }); box(0.21, 0.003, 0.29, mats.paperMat, 1.86, 0.775, -1.2, root, { ry: -0.1 });
  box(0.15, 0.06, 0.22, mats.woodDark, 1.9, 0.8, -0.85); box(0.14, 0.04, 0.2, mats.leather, 1.9, 0.85, -0.86, root, { ry: 0.15 });
  cyl(0.025, 0.03, 0.05, mats.blackMat, 1.95, 0.795, -1.45);
  [[0.9, -0.9, 0.4], [1.3, -0.6, -0.7], [0.7, -1.6, 1.1]].forEach(([x, z, r]) => box(0.21, 0.002, 0.29, mats.paperMat, x, 0.002, z, root, { ry: r, cs: false }));
}

/** Inventory item 01: the alarm clock. Its face is a live canvas texture. */
export function buildAlarmClock(b, mats, clockTexture) {
  const { mk, box, cyl, sph, root } = b;
  const clockG = new THREE.Group();
  clockG.position.set(1.62, 0.77, -1.62);
  clockG.rotation.y = -1.19;
  root.add(clockG);
  cyl(0.072, 0.072, 0.05, mats.metal, 0, 0.1, 0, clockG, { rx: Math.PI / 2 }, 24);
  mk(new THREE.CircleGeometry(0.063, 32), M({ map: clockTexture, roughness: 0.6, emissive: 0x222222, emissiveMap: clockTexture }), 0, 0.1, 0.0262, clockG, { cs: false });
  mk(new THREE.TorusGeometry(0.068, 0.006, 8, 32), mats.brass, 0, 0.1, 0.026, clockG);
  [-1, 1].forEach((s) => {
    mk(new THREE.SphereGeometry(0.034, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.brass, s * 0.045, 0.178, 0, clockG, { rz: -s * 0.45 });
    sph(0.01, mats.metal, s * 0.05, 0.026, 0, clockG);
  });
  box(0.004, 0.05, 0.004, mats.metal, 0, 0.2, 0, clockG);
  return { clockG };
}

/** Inventory item 02: the family photograph on the wall, and the paler patch it will leave behind. */
export function buildPhotograph(b, mats, tex, photoTexture) {
  const { mk, box, root } = b;
  const photoG = new THREE.Group();
  root.add(photoG);
  box(0.03, 0.42, 0.35, mats.woodDark, 2.083, 1.62, -1.3, photoG);
  mk(new THREE.PlaneGeometry(0.27, 0.34), M({ map: photoTexture, roughness: 0.5 }), 2.066, 1.62, -1.3, photoG, { ry: -Math.PI / 2, cs: false });
  mk(new THREE.PlaneGeometry(0.35, 0.42), M({ map: tex.wall, color: 0xcfc9bc, roughness: 0.9 }), 2.097, 1.62, -1.3, root, { ry: -Math.PI / 2, cs: false });
  return { photoG };
}

/** A chair with the sister's violin (inventory item 04) left on it. */
export function buildChairAndViolin(b, mats) {
  const { mk, box, cyl, root } = b;
  const chairG = new THREE.Group();
  chairG.position.set(1.12, 0, -1.25);
  root.add(chairG);
  box(0.42, 0.035, 0.42, mats.wood, 0, 0.46, 0, chairG);
  [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([x, z]) => cyl(0.017, 0.014, 0.46, mats.wood, x, 0.23, z, chairG));
  [-0.18, 0.18].forEach((z) => cyl(0.018, 0.018, 0.96, mats.wood, -0.19, 0.48, z, chairG));
  box(0.03, 0.08, 0.4, mats.wood, -0.19, 0.88, 0, chairG);
  [-0.12, 0, 0.12].forEach((z) => box(0.014, 0.32, 0.03, mats.wood, -0.19, 0.66, z, chairG));

  const violinG = new THREE.Group();
  violinG.position.set(0.02, 0.48, 0.02);
  violinG.rotation.y = 0.62;
  chairG.add(violinG);
  (() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.18);
    s.bezierCurveTo(0.08, -0.18, 0.11, -0.14, 0.105, -0.08); s.bezierCurveTo(0.1, -0.04, 0.058, -0.04, 0.058, 0);
    s.bezierCurveTo(0.058, 0.04, 0.09, 0.04, 0.088, 0.09); s.bezierCurveTo(0.086, 0.15, 0.05, 0.175, 0, 0.175);
    s.bezierCurveTo(-0.05, 0.175, -0.086, 0.15, -0.088, 0.09); s.bezierCurveTo(-0.09, 0.04, -0.058, 0.04, -0.058, 0);
    s.bezierCurveTo(-0.058, -0.04, -0.1, -0.04, -0.105, -0.08); s.bezierCurveTo(-0.11, -0.14, -0.08, -0.18, 0, -0.18);
    const v = new THREE.Group();
    v.rotation.x = -Math.PI / 2;
    violinG.add(v);
    mk(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 }), mats.violinMat, 0, 0, 0, v);
    box(0.024, 0.25, 0.016, mats.violinMat, 0, 0.29, 0.03, v); box(0.03, 0.27, 0.006, mats.blackMat, 0, 0.25, 0.045, v);
    cyl(0.012, 0.012, 0.03, mats.violinMat, 0, 0.43, 0.03, v, { rz: Math.PI / 2 });
    box(0.05, 0.004, 0.02, mats.woodDark, 0, -0.04, 0.05, v); box(0.04, 0.08, 0.006, mats.blackMat, 0, -0.13, 0.044, v);
    [-0.009, -0.003, 0.003, 0.009].forEach((x) => box(0.0014, 0.44, 0.0014, mats.metal, x, 0.15, 0.05, v, { cs: false }));
  })();
  return { chairG, violinG };
}

export function buildWardrobe(b, mats) {
  const { box, sph } = b;
  box(0.58, 2.1, 1.2, mats.wood, 1.81, 1.13, 0.95); box(0.64, 0.08, 1.28, mats.woodDark, 1.81, 2.22, 0.95);
  [[1.56, 0.4], [2.05, 0.4], [1.56, 1.5], [2.05, 1.5]].forEach(([x, z]) => box(0.05, 0.08, 0.05, mats.woodDark, x, 0.04, z));
  [0.655, 1.245].forEach((z) => {
    box(0.02, 1.9, 0.585, mats.woodDark, 1.515, 1.15, z);
    box(0.012, 0.72, 0.44, mats.wood, 1.502, 1.62, z); box(0.012, 0.72, 0.44, mats.wood, 1.502, 0.7, z);
  });
  box(0.004, 1.9, 0.008, mats.blackMat, 1.504, 1.15, 0.95);
  sph(0.012, mats.brass, 1.5, 1.15, 0.9); sph(0.012, mats.brass, 1.5, 1.15, 1);
}

/** Inventory item 03: the sample case. */
export function buildSampleCase(b, mats) {
  const { mk, box, root } = b;
  const caseG = new THREE.Group();
  caseG.position.set(-0.35, 0, 1.05);
  caseG.rotation.y = 0.35;
  root.add(caseG);
  mk(softBox(0.62, 0.17, 0.42, 0.025), mats.leather, 0, 0.085, 0, caseG);
  [-0.18, 0.18].forEach((x) => box(0.035, 0.176, 0.426, M({ color: 0x241912, roughness: 0.7 }), x, 0.085, 0, caseG));
  mk(new THREE.TorusGeometry(0.05, 0.009, 6, 14, Math.PI), mats.leather, 0, 0.11, 0.222, caseG);
  [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].forEach(([x, z]) => box(0.03, 0.175, 0.03, mats.brass, x, 0.085, z, caseG));
  box(0.08, 0.05, 0.004, mats.paperMat, 0.12, 0.11, 0.214, caseG);
  return { caseG };
}

/** A dish of milk by the door, untouched. */
export function buildMilkDish(b) {
  const { mk, box, cyl, root } = b;
  cyl(0.085, 0.06, 0.035, M({ color: 0xd8d4cb, roughness: 0.3 }), 0.5, 0.018, 2.05);
  mk(new THREE.CircleGeometry(0.07, 24), M({ color: 0xf0ede6, roughness: 0.2 }), 0.5, 0.036, 2.05, root, { rx: -Math.PI / 2, cs: false });
  box(0.06, 0.03, 0.04, M({ color: 0x6a5438 }), 0.64, 0.015, 2.0, root, { ry: 0.5 });
}

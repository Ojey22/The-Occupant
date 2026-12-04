import * as THREE from 'three';
import { M } from '../materials/materials.js';
import { clamp } from '../../lib/math.js';
import { createAppleTextures, createCraterTextures } from '../textures/appleTextures.js';

const V = THREE.Vector3;

/** Apple radius, metres. */
export const APPLE_RADIUS = 0.05;

/**
 * Inventory item 05: the apple, lodged in the wall, with the impact crater
 * around it and plaster crumbs on the wall and floor below.
 */
export function buildApple(b) {
  const { mk, box, root } = b;
  const AR = APPLE_RADIUS;
  const appleG = new THREE.Group();
  appleG.position.set(-2.078, 1.48, 0.95);
  appleG.rotation.y = Math.PI / 2;
  root.add(appleG);

  const tex = createAppleTextures();

  // the body: a lathe profile with a dimpled crown and base, lopsided, with a bruise pushed in
  (() => {
    const pts = [], N = 56;
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI, sh = (1 - Math.cos(a)) / 2;
      let r = Math.sin(a) * (0.88 + 0.18 * sh), y = -Math.cos(a) * 0.88;
      if (a > 2.5) y -= 0.36 * Math.pow((a - 2.5) / (Math.PI - 2.5), 1.6);
      if (a < 0.5) y += 0.16 * Math.pow((0.5 - a) / 0.5, 1.6);
      pts.push(new THREE.Vector2(Math.max(r, 0.0005) * AR, y * AR));
    }
    const g = new THREE.LatheGeometry(pts, 64), p = g.attributes.position, v = new V(), rc = new V(AR * 0.93, -0.004, 0);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const phi = Math.atan2(v.x, v.z), low = clamp((-v.y / AR + 0.2), 0, 1);
      const k = 1 + 0.035 * Math.sin(phi + 0.6) + 0.022 * Math.sin(phi * 2.3 + 1) * 0 + 0.03 * Math.sin(phi * 5) * low * low + 0.012 * Math.sin(phi * 3 + v.y * 80);
      v.x *= k; v.z *= k;
      const d = v.distanceTo(rc);
      if (d < 0.036) { const f = 1 - d / 0.036; const n = v.clone().normalize(); v.addScaledVector(n, -(0.0065 * f * f)); }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const mat = new THREE.MeshPhysicalMaterial({ map: tex.map, roughnessMap: tex.roughness, roughness: 1, bumpMap: tex.bump, bumpScale: 0.0025, clearcoat: 0.55, clearcoatRoughness: 0.4, metalness: 0 });
    const body = new THREE.Group();
    body.rotation.set(0.32, -Math.PI / 2 + 0.25, 0.38);
    appleG.add(body);
    mk(g, mat, 0, 0, 0, body);
    const curve = new THREE.CatmullRomCurve3([new V(0, AR * 0.5, 0), new V(0.0008, AR * 0.72, 0), new V(0.003, AR * 0.92, 0.001), new V(0.0075, AR * 1.06, 0.0025)]);
    mk(new THREE.TubeGeometry(curve, 24, 0.0016, 8, false), M({ color: 0x3a2817, roughness: 0.9 }), 0, 0, 0, body);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      box(0.0016, 0.0016, 0.007, M({ color: 0x1e140c, roughness: 1 }), Math.sin(a) * 0.0025, -AR * 0.73, Math.cos(a) * 0.0025, body, { ry: a, rx: 0.5 });
    }
  })();

  // the impact decal
  const crater = createCraterTextures(AR);
  mk(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshStandardMaterial({ map: crater.map, bumpMap: crater.bump, bumpScale: 0.004, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1 }), 0, 0, -0.016, appleG, { cs: false });

  // plaster crumbs: on the rim, and fallen to the floor
  (() => {
    const pl = M({ color: 0x9e968a, roughness: 1 });
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, r = AR * (1.14 + Math.random() * 0.26), sz = 0.001 + Math.random() * 0.0018;
      const m = mk(new THREE.DodecahedronGeometry(sz, 0), pl, Math.cos(a) * r, Math.sin(a) * r, -0.0215 + sz * 0.4, appleG, { rx: Math.random() * 6, ry: Math.random() * 6 });
      m.scale.set(1, 0.6, 0.4);
    }
    for (let i = 0; i < 14; i++) {
      const sz = 0.0015 + Math.random() * 0.004;
      const m = mk(new THREE.DodecahedronGeometry(sz, 0), pl, -2.065 + Math.random() * 0.06, sz * 0.5, 0.95 + (Math.random() - 0.5) * 0.28, root, { rx: Math.random() * 6, ry: Math.random() * 6 });
      m.scale.y = 0.5;
    }
  })();

  return { appleG };
}

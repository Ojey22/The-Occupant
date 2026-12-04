import * as THREE from 'three';
import { clamp } from '../../lib/math.js';

const V = THREE.Vector3;

/**
 * Small placement helpers bound to a default parent (the room group).
 * Signature kept from the original so geometry code stays compact:
 *   mk(geometry, material, x, y, z, parent?, { rx, ry, rz, cs })
 * `cs: false` disables shadow casting; everything receives shadows.
 */
export function createBuilder(root, defaultWallMat) {
  function mk(geo, mat, x, y, z, par, o) {
    o = o || {};
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (o.rx) m.rotation.x = o.rx;
    if (o.ry) m.rotation.y = o.ry;
    if (o.rz) m.rotation.z = o.rz;
    m.castShadow = o.cs !== false;
    m.receiveShadow = true;
    (par || root).add(m);
    return m;
  }
  const box = (w, h, d, mat, x, y, z, par, o) => mk(new THREE.BoxGeometry(w, h, d), mat, x, y, z, par, o);
  const cyl = (r1, r2, h, mat, x, y, z, par, o, seg) => mk(new THREE.CylinderGeometry(r1, r2, h, seg || 12), mat, x, y, z, par, o);
  const sph = (r, mat, x, y, z, par, o) => mk(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, par, o);

  /**
   * A wall panel spanning u0..u1 horizontally and y0..y1 vertically, finely
   * subdivided so the breathing shader has vertices to move. UVs are world-scaled
   * (one tile per `tile` metres) so wallpaper lines up across panels.
   * `place(mesh, centreU, centreY)` positions and orients it.
   */
  function wall(u0, u1, y0, y1, place, mat, tile) {
    const w = u1 - u0, h = y1 - y0;
    const g = new THREE.PlaneGeometry(w, h, Math.max(2, Math.ceil(w * 6)), Math.max(2, Math.ceil(h * 6)));
    const p = g.attributes.position, uv = g.attributes.uv, cu = (u0 + u1) / 2, cy = (y0 + y1) / 2;
    tile = tile || 1.2;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + cu) / tile, (p.getY(i) + cy) / tile);
    const m = new THREE.Mesh(g, mat || defaultWallMat);
    m.receiveShadow = true; m.castShadow = true;
    place(m, cu, cy);
    root.add(m);
    return m;
  }

  return { mk, box, cyl, sph, wall, root };
}

/** Box with rounded edges: vertices are pushed onto a sphere of radius r around the inner box. */
export function softBox(w, h, d, r, sx, sy, sz) {
  const g = new THREE.BoxGeometry(w, h, d, sx || 6, sy || 3, sz || 6), p = g.attributes.position;
  const iw = w / 2 - r, ih = h / 2 - r, id = d / 2 - r, v = new V(), c = new V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(clamp(v.x, -iw, iw), clamp(v.y, -ih, ih), clamp(v.z, -id, id));
    v.sub(c);
    if (v.lengthSq() > 0) v.normalize().multiplyScalar(r);
    v.add(c);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function scaleUV(g, su, sv) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return g;
}

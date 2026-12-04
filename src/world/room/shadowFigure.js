import * as THREE from 'three';

const V = THREE.Vector3;

/**
 * A shadow with no body: it casts, it is never seen.
 *
 * A figure curled on its side, built from flattened ellipsoids that write no
 * colour and no depth (so the camera never sees them) but do cast into the
 * window spot's shadow map. The group is turned to face the light so the
 * silhouette reads cleanly on the floor.
 *
 * Returns the caster group (parked far away until the engine moves it in) and
 * `rig` with the parts the engine animates: body segments, the twitching extra limbs.
 */
export function buildShadowFigure(root, spot) {
  const caster = new THREE.Group();
  root.add(caster);
  const rig = { segs: [], extra: [], arm: null, shin: null, fig: null };

  const inv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const ld = new V().subVectors(spot.target.position, spot.position).normalize();
  const bx = new V(1, 0, 0).addScaledVector(ld, -ld.x).normalize();
  const by = new V().crossVectors(ld, bx);
  caster.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(bx, by, ld));

  const fig = new THREE.Group();
  fig.scale.set(1, 0.46, 1);
  caster.add(fig);
  rig.fig = fig;

  const E = (rx, ry, x, y, par, rot) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), inv);
    m.scale.set(rx, ry, 0.04); m.position.set(x, y, 0); m.rotation.z = rot || 0; m.castShadow = true;
    (par || fig).add(m);
    return m;
  };
  const limb = (par, x, y, len, r, ang) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = ang; par.add(g);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, len, 6), inv); m.rotation.z = -Math.PI / 2; m.position.x = len / 2; m.castShadow = true; g.add(m);
    const k = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 8, 6), inv); k.position.x = len; k.castShadow = true; g.add(k);
    const j = new THREE.Group(); j.position.x = len; g.add(j);
    return { g, j, base: ang };
  };

  // head and neck
  E(0.052, 0.058, -0.27, 0.07, fig, 0.3); E(0.03, 0.035, -0.215, 0.035);
  // the curved back: segments that breathe
  for (let i = 0; i < 8; i++) {
    const t = i / 7, x = -0.2 + t * 0.38, y = 0.03 + Math.sin(t * Math.PI) * 0.085;
    const sg = E(0.052 * (1 - t * 0.15) * (i % 2 ? 0.93 : 1), 0.05 * (1 - t * 0.1), x, y, fig, (t - 0.5) * -0.9);
    sg.userData.b = sg.scale.y;
    rig.segs.push(sg);
  }
  E(0.15, 0.05, -0.01, -0.015); E(0.075, 0.06, 0.14, -0.01);
  // a human arm and legs
  const up = limb(fig, -0.17, 0.0, 0.11, 0.022, -2.3);
  const fore = limb(up.j, 0, 0, 0.1, 0.017, 1.9); rig.arm = fore; E(0.022, 0.016, 0, 0, fore.j);
  const th = limb(fig, 0.15, -0.02, 0.16, 0.036, -2.45);
  const sh = limb(th.j, 0, 0, 0.15, 0.026, 2.55); rig.shin = sh; E(0.03, 0.014, 0, 0, sh.j, 0.2);
  const th2 = limb(fig, 0.13, -0.03, 0.15, 0.03, -2.2); limb(th2.j, 0, 0, 0.14, 0.022, 2.4);
  // and three more thin legs than were issued
  [-0.07, 0.0, 0.07].forEach((x, i) => {
    const a = limb(fig, x, -0.05, 0.15 + i * 0.02, 0.0055, -1.25 - i * 0.22);
    const b = limb(a.j, 0, 0, 0.13, 0.004, 1.0 + i * 0.15);
    const c = limb(b.j, 0, 0, 0.07, 0.003, -0.6);
    rig.extra.push({ a, b, c, i });
  });

  caster.position.set(-9, -9, -2.05);
  return { caster, rig };
}

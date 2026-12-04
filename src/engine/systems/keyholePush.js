import * as THREE from 'three';
import { OVERVIEW } from '../../config/story.js';
import { clamp, lerp, sst, herm } from '../../lib/math.js';

const V = THREE.Vector3;
const KH = new V();

/**
 * The opening shot: a single continuous move from the corridor, through the
 * keyhole (FOV narrowing to 20 degrees as the lens meets the hole), and out into
 * the room's overview position.
 *
 * Distance along a centripetal Catmull-Rom path is eased with two Hermite
 * segments so the camera decelerates into the keyhole and accelerates out.
 * Owns the camera completely while running (springs are bypassed).
 */
export function updateKeyholePush(ctx, dt) {
  const { S, cam, world } = ctx;
  const Q = S.push;
  const { doorG, keyhole } = world;

  if (!Q.c) {
    doorG.updateMatrixWorld(true);
    doorG.localToWorld(KH.set(keyhole.x, keyhole.y, 0.03));
    const k = (Q.k = KH.clone());
    Q.T0 = cam.t.clone();
    Q.f0 = cam.fov;
    Q.c = new THREE.CatmullRomCurve3([
      cam.p.clone(),
      new V(k.x, k.y + 0.015, k.z + 0.55),
      new V(k.x, k.y, k.z + 0.045),
      new V(k.x, k.y, k.z - 0.15),
      new V(k.x - 0.12, k.y + 0.28, k.z - 0.33),
      new V(...OVERVIEW.p),
    ], false, 'centripetal');
    const Ls = Q.c.getLengths(600);
    Q.L = Ls[600];
    Q.sk = Ls[Math.round(600 * 2 / 5)]; // distance to the keyhole point
    Q.mid = 0.11 * (Q.sk / 0.55);
    Q.KT = new V(k.x, k.y, k.z - 4);
  }

  Q.t += dt;
  const u = Math.min(1, Q.t / Q.dur), k = Q.k;
  const d = u < 0.55 ? herm(u / 0.55, 0, Q.sk, 0, Q.mid, 0.55) : herm((u - 0.55) / 0.45, Q.sk, Q.L, Q.mid, 0, 0.45);
  Q.c.getPointAt(clamp(d / Q.L, 0, 1), cam.p);

  const look = Q.T0.clone()
    .lerp(Q.KT, sst(clamp(d / (Q.sk * 0.8), 0, 1)))
    .lerp(new V(...OVERVIEW.t), sst(clamp((d - Q.sk - 0.12) / (Q.L - Q.sk - 0.12), 0, 1)));
  const dz = cam.p.z - k.z;
  const fov = d <= Q.sk
    ? lerp(20, Q.f0, sst(clamp((dz - 0.04) / 0.95, 0, 1)))
    : lerp(20, 42, sst(clamp((d - Q.sk) / (Q.L - Q.sk), 0, 1)));

  cam.dp.copy(cam.p); cam.v.set(0, 0, 0);
  cam.t.copy(look); cam.dt.copy(look); cam.vt.set(0, 0, 0);
  cam.fov = cam.dfov = fov;
  cam.droll = cam.roll = 0;

  if (u >= 1) {
    const done = Q.done;
    S.push = null;
    ctx.jump(OVERVIEW.p, OVERVIEW.t, 42);
    done();
  }
}

/**
 * Camera direction for the chapter scripts.
 *   go(p, t, fov, k, roll)  glide: set destinations, the springs do the rest.
 *   jump(p, t, fov)         cut: teleport, kill velocity.
 */
export function createCameraDirector(cam) {
  function go(p, t, fov, k, roll) {
    cam.dp.set(p[0], p[1], p[2]);
    cam.dt.set(t[0], t[1], t[2]);
    cam.dfov = fov || 42;
    cam.k = k || 1.4;
    cam.droll = roll || 0;
  }
  function jump(p, t, fov) {
    cam.p.set(...p); cam.dp.set(...p);
    cam.t.set(...t); cam.dt.set(...t);
    cam.v.set(0, 0, 0); cam.vt.set(0, 0, 0);
    cam.fov = cam.dfov = fov || 42;
  }
  return { go, jump };
}

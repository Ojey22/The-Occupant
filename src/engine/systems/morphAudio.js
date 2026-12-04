/**
 * Chapter 04's sound: a heartbeat that quickens, skittering, and the drone,
 * breath and glass layers opening up as the transformation deepens.
 */
export function updateMorphAudio(ctx, dt) {
  const { S, A, world } = ctx;
  if (!(S.mode === 'morph' && A.c)) return;
  const mm = world.post.uniforms.morph.value;
  S.hb -= dt;
  if (S.hb <= 0) {
    S.hb = 60 / (48 + mm * 72);
    A.heart(0.3 + mm * 0.45);
    S.pulse = 1;
  }
  if (Math.random() < mm * 0.004) A.skitter(0.8, 0.06 + mm * 0.06);
  S.dTick -= dt;
  if (S.dTick <= 0) {
    S.dTick = 0.5;
    const now = A.c.currentTime;
    A.drone.lp.frequency.setTargetAtTime(240 + mm * 700, now, 0.6);
    A.drone.g.gain.setTargetAtTime(0.09 + mm * 0.12, now, 0.8);
    A.breath.g.gain.setTargetAtTime(mm * 0.025, now, 0.8);
    A.glass.g.gain.setTargetAtTime(mm * 0.008, now, 0.8);
  }
}

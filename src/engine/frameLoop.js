import { updateWorldClock } from './systems/worldClock.js';
import { updateMorphAudio } from './systems/morphAudio.js';
import { updateKeyholePush } from './systems/keyholePush.js';
import { updateCorridorWalk, updateCorridorAmbience } from './systems/corridor.js';
import { updateCameraRig } from './systems/cameraRig.js';
import { updateRoomDistortion, updateAtmosphere, updateFilmUniforms, updateDoorAndWindow, updateShadowFigure, updateDust } from './systems/roomEffects.js';
import { updateHotspots, updateTrail, updateAdaptiveResolution } from './systems/screenSpace.js';
import { morphTick } from './chapters/index.js';

/**
 * One frame, called from R3F's useFrame at priority 1 (which tells R3F we
 * render ourselves). The order is the original's and it matters: several
 * systems read a value before a later one eases it (e.g. `m` below).
 */
export function createFrameLoop(ctx) {
  let last = performance.now();

  return function frame() {
    const { S, world, camera, gl, scene } = ctx;
    if (!world || !camera) return;

    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    world.uniforms.time.value = t;

    updateWorldClock(ctx, dt);
    updateMorphAudio(ctx, dt);
    S.pulse = Math.max(0, S.pulse - dt * 3);
    if (S.mode === 'morph') {
      S.mt = Math.min(1, S.mt + dt * 0.011);
      morphTick(ctx, t);
    }
    if (S.push) updateKeyholePush(ctx, dt);
    if (S.walk) updateCorridorWalk(ctx, dt);
    updateCorridorAmbience(ctx, dt);
    updateCameraRig(ctx, dt, t);

    const m = world.post.uniforms.morph.value; // pre-easing value, used by distortion and the shadow
    updateRoomDistortion(ctx, dt, t, m);
    updateAtmosphere(ctx, dt, t);
    updateFilmUniforms(ctx, dt);
    updateDoorAndWindow(ctx, dt);
    updateShadowFigure(ctx, dt, t, m);
    updateDust(ctx, t);
    updateHotspots(ctx);
    updateTrail(ctx);
    updateAdaptiveResolution(ctx, dt);

    // the record (chapter 06) is paper only: stop drawing the room
    if (S.ch < 6) world.post.render(gl, scene, camera);
  };
}

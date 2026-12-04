import { INTRO, CLOCK_START } from '../../config/story.js';
import { REDUCED_MOTION } from '../../config/environment.js';
import { afterPaint } from '../../lib/math.js';

/**
 * CHAPTER 00: THE INCIDENT
 * Credits, the clock reaching 06:30, two lines, knocking, the case file typed
 * out, the title; then the corridor and the push through the keyhole.
 * Everything up to the title respects "Skip opening".
 */
export async function incident(ctx) {
  const { S, A, ui, wait, w } = ctx;

  A.init();
  A.set(A.room, 0.06, 3);
  S.mode = 'intro';
  ui.patch('gate', { out: true });
  ui.patch('skip', { hidden: false });
  await w(1200);
  ui.patch('gate', { hidden: true });

  for (const id of ['credit', 'byline']) {
    ui.patch(id, { hidden: false });
    await wait(60);
    ui.patch(id, { in: true });
    await w(3600);
    ui.patch(id, { in: false });
    await w(1900);
    ui.patch(id, { hidden: true });
  }

  ui.patch('clock', { hidden: false });
  await wait(60);
  ui.patch('clock', { in: true });
  for (let i = 0; i < 4; i++) {
    ui.patch('clock', { text: INTRO.clockSeconds[i] });
    S.ws = CLOCK_START + i;
    A.tick(i === 3 ? 0.04 : 0.13);
    if (i < 3) await w(1000);
  }
  ui.patch('clock', { stop: true });
  await w(2200);
  ui.patch('clock', { in: false });
  await w(1800);
  ui.patch('clock', { hidden: true });

  for (const t of INTRO.lines) {
    ui.patch('line', { text: t, in: true });
    await w(2800);
    ui.patch('line', { in: false });
    await w(1500);
  }

  A.knock(3, 0.55); await w(1700);
  A.knock(2, 0.32); await w(1900);

  ui.patch('caseFile', { hidden: false, text: '' });
  const appendCase = (ch) => ui.patch('caseFile', (s) => ({ text: s.text + ch }));
  for (const l of INTRO.caseFile) {
    await ctx.typeInto(appendCase, l, S.skip ? 0 : 42);
    appendCase('\n');
    await w(420);
  }
  await w(2200);
  ui.patch('caseFile', { out: true });
  await w(1300);
  ui.patch('caseFile', { hidden: true });

  await w(600);
  A.boom(0.7);
  A.set(A.drone, 0.05, 5);
  ui.patch('title', { hidden: false });
  await wait(60);
  ui.patch('title', { in: true });
  await w(6400);
  ui.patch('title', { out: true });
  await w(1900);
  ui.patch('title', { hidden: true });

  ui.patch('skip', { hidden: true });
  S.skip = false;

  // The corridor, seen from outside Room 17. Light under the door; a keyhole.
  const world = ctx.requireWorld();
  const P = world.post.uniforms;
  S.intro = true;
  world.corrG.visible = true;
  world.spill.visible = world.beam.visible = true;
  S.fogT = 0.15;
  ctx.scene.fog.density = 0.15;
  S.fadeT = 0; P.fade.value = 0; S.fadeK = 0.35;
  ctx.jump([1.04, 1.18, 5.6], [0.93, 1.02, 2.47], 44);
  ctx.go([1.12, 1.06, 4.35], [0.95, 1.0, 2.47], 44, 0.22);
  ui.patch('intro', { hidden: true });
  ui.patch('veil', { lift: true });
  A.set(A.hall, 0.05, 3);
  setTimeout(() => { S.fadeT = 1; }, 300);

  await wait(4200);
  ui.patch('enter', { hidden: false });
  afterPaint(() => ui.patch('enter', { in: true }));
  await ctx.waitForEnter();

  ui.patch('enter', { in: false, hidden: true });
  ui.patch('veil', { hidden: true });
  A.creak(1.3);
  A.set(A.room, 0.45, 3);
  A.set(A.hall, 0, 2);
  setTimeout(() => { A.set(A.drone, 0.09, 4); A.set(A.glass, 0.004, 6); }, 2600);

  // The push through the keyhole is driven frame by frame (systems/keyholePush.js).
  await new Promise((r) => { S.push = { t: 0, dur: REDUCED_MOTION ? 3.4 : 7, done: r }; });

  S.intro = false;
  world.corrG.visible = false;
  world.spill.visible = world.beam.visible = false;
  S.fogT = 0.05;
  ctx.run('room');
}

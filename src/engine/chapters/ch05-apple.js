/**
 * CHAPTER 05: THE APPLE
 * Everything goes still. A light finds the apple. Silence. The visitor is asked
 * to stay still; any input (or 16 seconds) steps back, with a boom, and the mark
 * appears: a shadow that is no longer in the room, now on the screen itself.
 */
export async function apple(ctx) {
  const { S, A, ui, dom } = ctx;
  const world = ctx.requireWorld();
  S.mode = 'apple';
  S.ch = 5;
  S.trail = false;
  ui.patch('mt', { opacity: 0 });
  ctx.hint(null);
  ctx.chap('05', 'The apple');
  ui.patch('hud', { invLabel: 'Inventory' });
  dom.hudParts.forEach((el) => { if (el) el.style.transform = ''; });

  S.morphT = 0.03;
  S.stillT = 1;
  S.hemiT = 0.05;
  S.appleT = 3.2;
  S.fillT = 0.5;
  S.spotI = 1.1;
  S.focusObj = world.appleG;
  S.focusT = 0.55;
  world.appleSpot.castShadow = true;
  A.fade(0, 3.4);
  A.set(A.rum, 0, 2);
  A.set(A.breath, 0, 1);

  ctx.go([-0.55, 1.56, 1.4], [-2.078, 1.48, 0.95], 38, 1.1);
  ctx.hint('Stay still');
  ui.patch('still', { text: 'Item 05 · Not recovered' });

  await ctx.wait(2200);
  if (S.stepped) return;
  ctx.act('Step back', () => stepBack(ctx), 'stepBack');
  ctx.go([-1.6, 1.53, 1.08], [-2.078, 1.475, 0.95], 30, 0.62);

  await ctx.wait(4800);
  if (S.stepped) return;
  ui.patch('still', { in: true });
  ctx.hint('Click, scroll or press any key to step back');

  await ctx.wait(9000);
  if (!S.stepped) stepBack(ctx);
}

export async function stepBack(ctx) {
  const { S, A, ui, dom } = ctx;
  const world = ctx.requireWorld();
  if (S.stepped) return;
  S.stepped = true;
  ctx.act(null);
  ctx.hint(null);
  S.focusObj = null;
  S.focusT = 0;
  S.fillT = 0;
  ui.patch('still', { in: false });
  ui.patch('mt', { line: null });
  dom.mtLetters = [];
  A.fade(0.95, 0.04);
  A.set(A.room, 0.05, 0.05);
  A.set(A.drone, 0, 0.05);
  A.set(A.glass, 0, 0.05);
  setTimeout(() => { A.boom(1); A.set(A.drone, 0.08, 5); A.set(A.room, 0.3, 4); }, 60);
  ui.patch('mark', { on: true });
  ctx.go([-0.1, 1.6, 1.7], [-2, 1.3, 0.9], 46, 1.35);
  S.stillT = 0;
  S.hemiT = 0.12;
  S.appleT = 0;
  S.spotI = 1.9;
  A.filt(A.room, 260, 2);

  await ctx.wait(3200);
  world.appleSpot.castShadow = false;
  ctx.cap('Room 17', 'The apple is still in the wall. The mark is not in the room.');
  await ctx.wait(4200);
  ctx.cap(null);
  await ctx.wait(900);
  ctx.run('record');
}

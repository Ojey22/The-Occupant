import * as THREE from 'three';
import { HOT, DOOR_VIEW, CORRIDOR_FRAGMENTS, TOASTS } from '../../config/story.js';
import { REDUCED_MOTION } from '../../config/environment.js';
import { clamp } from '../../lib/math.js';
import { closeDoc } from './ch02-inventory.js';

const V = THREE.Vector3;

/**
 * CHAPTER 03: THE DOOR
 * Three listening points; three family members who do not know anyone hears.
 * Then the door opens onto a corridor longer than the building.
 */
export async function door(ctx) {
  const { S, A, ui } = ctx;
  closeDoc(ctx);
  ui.patch('inv', { open: false });
  S.mode = 'busy';
  S.ch = 3;
  ctx.chap('03', 'The door');
  ctx.hint(null);
  await ctx.inter('03', 'The door');
  ctx.go(DOOR_VIEW.p, DOOR_VIEW.t, DOOR_VIEW.f, 1.15);
  A.set(A.hall, 0.05, 2);
  await ctx.wait(2200);
  ctx.cap('The door', 'Three voices on the other side. They do not know anyone is listening.');
  S.mode = 'door';
  ctx.hint('Listen at the door');
  buildHot(ctx);
}

/** (Re)build the hotspot buttons. Their screen positions are set every frame (systems/hotspots.js). */
function buildHot(ctx) {
  const { S, ui } = ctx;
  ui.patch('hot', { buttons: HOT.map((x) => ({ id: x.id, label: x.label, done: S.door.has(x.id) })) });
  requestAnimationFrame(() => ui.patch('hot', { in: true }));
}

export async function listen(ctx, id) {
  const { S, A, ui } = ctx;
  const x = HOT.find((h) => h.id === id);
  if (S.busy || S.mode !== 'door' || !x) return;
  S.busy = true;
  ui.patch('hot', { in: false });
  ctx.cap(null);
  ctx.hint(null);
  ctx.go(x.p, x.t, 44, 1.25);
  await ctx.wait(1500);
  for (const l of x.lines) {
    const dur = clamp(l.length * 0.058, 1.3, 3.8);
    ctx.subs(x.title, l);
    A.voice(x.who, dur);
    await ctx.wait(dur * 1000 + 900);
  }
  ctx.subs(null);
  S.door.add(x.id);
  ctx.go(DOOR_VIEW.p, DOOR_VIEW.t, DOOR_VIEW.f, 1.15);
  await ctx.wait(900);
  S.busy = false;
  buildHot(ctx);
  if (S.door.size === 3) {
    ui.patch('hot', { in: false });
    setTimeout(() => ui.patch('hot', { buttons: [] }), 1200);
    ctx.act('Try the door', () => openDoor(ctx));
  }
}

/** The door opens; the walk down the corridor is driven by systems/corridorWalk.js. */
async function openDoor(ctx) {
  const { S, A, ui, cam, wait } = ctx;
  const world = ctx.requireWorld();
  S.mode = 'busy';
  ctx.cap(null);
  await wait(500);
  A.creak(2.6);
  A.set(A.drone, 0.13, 3);
  S.dDoorAng = 0.2;
  await wait(2400);
  ctx.cap('Beyond the door', 'A corridor. Another door at the end of it.');
  world.corrG.visible = true;
  S.fogT = 0.09;
  await wait(3200);
  ctx.cap(null);
  await wait(500);

  S.rail = new THREE.CatmullRomCurve3([cam.p.clone(), new V(0.93, 1.42, 1.45), new V(1.01, 1.5, 2.15), new V(1, 1.52, 2.9), new V(1, 1.52, 3.4)]);
  S.railLength = S.rail.getLength();
  S.walk = { t: 0, d: 0, v: 0, step: 0, stop: false };
  S.corr = true;
  S.walked = 0;
  S.fogT = 0.21;
  A.creak(2.4);
  A.set(A.hall, 0.12, 3);
  A.set(A.room, 0.1, 3);
  A.set(A.drone, 0.17, 5);
  setTimeout(() => ui.patch('corr', { hidden: false }), 3000);

  let fi = 0;
  const voices = setInterval(() => {
    const f = CORRIDOR_FRAGMENTS[fi++ % CORRIDOR_FRAGMENTS.length];
    A.voice(f[0], 1.1, 0.45);
    ctx.subs('Somewhere along the corridor', f[1]);
    setTimeout(() => ctx.subs(null), 1800);
  }, 3600);
  await wait(REDUCED_MOTION ? 8000 : 16500);
  clearInterval(voices);
  ctx.subs(null);

  // stop, black out, and wake back in the room as if nothing happened
  S.walk.stop = true;
  await wait(2300);
  S.fadeK = 3.2;
  S.fadeT = 0;
  A.boom(1);
  A.set(A.breath, 0, 0.5);
  await wait(1500);

  S.corr = false;
  S.walk = null;
  world.corrG.visible = false;
  ui.patch('corr', { hidden: true });
  S.fogT = 0.05;
  ctx.scene.fog.density = 0.05;
  S.doorAng = S.dDoorAng = 0;
  S.bedExtra += 0.04;
  ctx.jump([0.9, 1.58, 2.05], [-0.5, 1, -2.2], 42);
  cam.droll = cam.roll = 0;
  A.set(A.drone, 0.1, 3);
  S.level = 1;
  world.drawPhoto(1);
  A.set(A.hall, 0, 2);
  A.set(A.room, 0.3, 2);
  await wait(400);
  S.fadeK = 1.1;
  S.fadeT = 1;
  await wait(1800);
  ctx.cap('Room 17', 'The corridor returns you to this room. The building plan shows no corridor.');
  await wait(2400);
  ctx.toast(TOASTS.photoNonessential, 5200);
  ctx.renderInv();
  ui.patch('hud', { invLabel: 'Inventory •' });
  await wait(2600);
  ctx.act('Continue the inspection', () => ctx.run('metamorphosis'));
}

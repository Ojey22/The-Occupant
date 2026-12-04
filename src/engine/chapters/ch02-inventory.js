import { ITEMS, OWNER, REST } from '../../config/story.js';

/**
 * CHAPTER 02: THE INVENTORY
 * Form 17-A slides in. Inspecting an item (from the form, or by clicking it
 * in the room) frames it, pulls focus and plays its sound. Five seen: file it.
 */
export async function inventory(ctx) {
  const { S, ui } = ctx;
  S.mode = 'busy';
  ctx.cap(null);
  S.ch = 2;
  ctx.chap('02', 'The inventory');
  await ctx.inter('02', 'The inventory');
  S.mode = 'inv';
  ctx.go(REST.p, REST.t, REST.f, 1.1);
  ctx.renderInv();
  ui.patch('inv', { open: true });
  ui.patch('hud', { invBtnHidden: false });
  ctx.hint('Select an item, in the document or in the room');
}

export function inspect(ctx, id) {
  const { S, A, ui } = ctx;
  if (S.mode !== 'inv') return;
  const it = ITEMS.find((i) => i.id === id);
  if (!it) return;
  stopItemSound(ctx);
  S.inspecting = it;
  ctx.go(it.p, it.t, 36, 1.05);
  S.focusT = 1;
  S.hemiT = 0.06;
  S.seen.add(id);
  ctx.renderInv();
  if (innerWidth <= 700) ui.patch('inv', { open: false });
  ctx.hint(null);

  const lv = 0;
  ui.patch('doc', {
    open: true,
    item: { n: it.n, name: it.name, item: it.item, key: it.key[lv], cls: it.cls[lv], owner: OWNER[lv], cond: it.cond, text: it.text, note: it.note },
  });

  // each exhibit has its own sound
  if (id === 'clock') S.tickLoud = true;
  if (id === 'photo') A.filt(A.room, 260, 1.5);
  if (id === 'case') A.set(A.rum, 0.4, 1.5);
  if (id === 'violin') A.violin(true);
  if (id === 'apple') { A.set(A.room, 0.06, 1.5); A.fade(0.5, 2); }
}

export function stopItemSound(ctx) {
  const { S, A } = ctx;
  S.tickLoud = false;
  A.filt(A.room, 750, 1);
  A.set(A.rum, 0, 1);
  A.violin(false);
  A.set(A.room, 0.3, 1.2);
  A.fade(1, 1.2);
}

export function closeDoc(ctx) {
  const { S, ui } = ctx;
  if (!S.inspecting) return;
  S.inspecting = null;
  ui.patch('doc', { open: false });
  stopItemSound(ctx);
  S.focusT = 0;
  S.hemiT = 0.12;
  if (S.mode === 'inv') {
    ctx.go(REST.p, REST.t, REST.f, 1.1);
    ui.patch('inv', { open: true });
  }
}

/* ---------- Form 17-A controls ---------- */
export function onInventoryButton(ctx) {
  const { S, ui } = ctx;
  if (S.ch === 2) { ui.patch('inv', { open: true }); return; }
  ctx.renderInv();
  ui.patch('inv', (s) => ({ open: !s.open }));
}
export function onInventoryFile(ctx) {
  if (ctx.S.seen.size === 5) ctx.run('door');
}
export function onInventoryClose(ctx) {
  ctx.ui.patch('inv', { open: false });
}

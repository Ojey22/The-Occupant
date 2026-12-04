import { MT, MORPH_PATH, TOASTS } from '../../config/story.js';
import { clamp, lerp, sst } from '../../lib/math.js';

/**
 * CHAPTER 04: THE METAMORPHOSIS
 * Progress `S.mt` (0..1) advances on its own and faster with scrolling. It
 * drives five lines of the report coming apart letter by letter, the camera
 * sinking to the floor and climbing to the ceiling corner, the film distortion,
 * the HUD drifting and forgetting its labels, and the shadow on the floor.
 */
export async function metamorphosis(ctx) {
  const { S, A, ui } = ctx;
  ctx.cap(null);
  S.mode = 'busy';
  S.ch = 4;
  ctx.chap('04', 'The metamorphosis');
  ui.patch('hud', { invLabel: 'Inventory' });
  await ctx.inter('04', 'The metamorphosis');
  S.mt = 0;
  S.mtIdx = -1;
  S.mode = 'morph';
  S.trail = true;
  A.set(A.rum, 0.12, 4);
  ctx.hint('Keep scrolling. Or wait.');
}

/** Called every frame while S.mode === 'morph'. */
export function morphTick(ctx, t) {
  const { S, ui, dom } = ctx;
  const world = ctx.world;
  const m = clamp(S.mt, 0, 1);
  const idx = Math.min(MT.length - 1, Math.floor(m * MT.length));
  if (idx !== S.mtIdx) {
    S.mtIdx = idx;
    ui.patch('mt', { line: idx }); // MetamorphosisText remounts and registers its letters
    if (idx === 1) ctx.hint(null);
  }

  // the current line comes apart in the second half of its slice
  let lp = m * MT.length - idx;
  if (idx === MT.length - 1) lp = Math.min(lp, 0.55);
  const e = Math.max(0, lp - 0.3) / 0.7;
  for (const { el, d } of dom.mtLetters) {
    el.style.transform = `translate(${(d.x * e * e * 70).toFixed(1)}px,${(d.y * e * e * 46 + Math.sin(t * 1.3 + d.p) * e * 4).toFixed(1)}px) rotate(${(d.r * e * 28).toFixed(1)}deg) scale(${(1 + d.s * e * 0.45).toFixed(3)})`;
    el.style.opacity = d.k < e * 0.75 ? 0 : 1;
  }
  S.morphT = m * 0.9;

  // camera: eye level -> floor -> ceiling corner
  const { A0, T0, A1, T1, A2, T2 } = MORPH_PATH;
  let a, b, f, r;
  if (m < 0.5) {
    const u = sst(m * 2);
    a = A0.map((v, i) => lerp(v, A1[i], u)); b = T0.map((v, i) => lerp(v, T1[i], u)); f = lerp(42, 72, u); r = lerp(0, -0.08, u);
  } else {
    const u = sst((m - 0.5) * 2);
    a = A1.map((v, i) => lerp(v, A2[i], u)); b = T1.map((v, i) => lerp(v, T2[i], u)); f = lerp(72, 92, u); r = lerp(-0.08, 0.32, u);
  }
  ctx.go(a, b, f, 0.9, r);

  if (m > 0.6 && !S.photoGone) { S.photoGone = true; world.photoG.visible = false; }
  if (m > 0.64 && !S.toastP) { S.toastP = true; ctx.toast(TOASTS.photoRemoved, 5000); }
  if (m >= 1 && !S.morphDone) { S.morphDone = true; ctx.act('Proceed', () => ctx.run('apple')); }

  // the HUD drifts and forgets its labels
  dom.hudParts.forEach((el, i) => {
    if (el) el.style.transform = `translate(${(Math.sin(t * 0.7 + i * 2) * m * 16).toFixed(1)}px,${(Math.cos(t * 0.53 + i) * m * 10).toFixed(1)}px)`;
  });
  if (Math.random() < m * 0.02) {
    const n = S.chapName || '';
    ui.patch('hud', { chapter: Math.random() < 0.5 ? n.slice(0, Math.max(4, Math.floor(n.length * (1 - m * 0.6)))) : '01 / The room' });
  }
  if (Math.random() < m * 0.01) {
    const lbl = 'Inventory';
    ui.patch('hud', { invLabel: lbl.slice(0, Math.max(3, Math.floor(lbl.length * (1 - m * 0.7)))) });
  }
}

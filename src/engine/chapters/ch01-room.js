import { TOUR, CLOCK_TOUR } from '../../config/story.js';
import { clamp } from '../../lib/math.js';

/**
 * CHAPTER 01: THE ROOM
 * A guided tour of six camera marks, stepped with scroll, swipe, arrows or the
 * caption's arrows. Reaching the door offers the inventory.
 */
export function room(ctx) {
  const { S, ui } = ctx;
  S.ch = 1;
  S.mode = 'tour';
  S.start = performance.now();
  ui.patch('hud', { hidden: false });
  ctx.chap('01', 'The room');
  S.ws = CLOCK_TOUR;
  S.tour = 0;
  showTour(ctx, 0);
  ctx.hint('Scroll, swipe or use the arrow keys');
  document.body.classList.add('cur');
}

export function showTour(ctx, i) {
  const p = TOUR[i];
  ctx.go(p.p, p.t, p.f, 1.25);
  ctx.cap(p.h, p.b, i);
}

/** Step the tour by `d` (+1 / -1). Debounced so one flick of a trackpad is one step. */
export function tourStep(ctx, d) {
  const { S } = ctx;
  if (S.mode !== 'tour' || S.busy) return;
  const n = clamp(S.tour + d, 0, TOUR.length - 1);
  if (n === S.tour) return;
  S.busy = true;
  setTimeout(() => { S.busy = false; }, 1100);
  S.tour = n;
  showTour(ctx, n);
  if (n === TOUR.length - 1) {
    ctx.hint(null);
    ctx.act('Open the inventory', () => ctx.run('inventory'));
  }
}

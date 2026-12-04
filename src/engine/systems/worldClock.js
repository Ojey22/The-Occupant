import { hms } from '../../lib/math.js';
import { triggerOddity } from './oddities.js';

/**
 * In-world time (chapters 01-05): advances the clock face and HUD each second
 * with a tick (louder while the clock is inspected, lower when time runs
 * backwards), and schedules the abnormalities and floor creaks.
 */
export function updateWorldClock(ctx, dt) {
  const { S, A, ui, world } = ctx;
  if (!(S.ch >= 1 && S.ch < 6)) return;

  S.ws += dt * S.clockDir;
  const sec = Math.floor(S.ws);
  if (sec !== S.lastSec) {
    S.lastSec = sec;
    world.drawClock(S.ws);
    ui.patch('hud', { time: hms(sec) });
    if (S.mode !== 'apple' && S.ch < 5) A.tick(S.tickLoud ? 0.2 : 0.028, S.clockDir < 0 ? 2300 : 3400);
  }

  if (S.ch <= 4 && !S.corr && S.mode !== 'busy') {
    S.nextOdd -= dt * (S.ch === 4 ? 2.2 : 1);
    if (S.nextOdd <= 0) {
      S.nextOdd = 8 + Math.random() * 10;
      triggerOddity(ctx);
    }
  }
  if (S.ch <= 4 && !S.corr) {
    S.nextCreak -= dt;
    if (S.nextCreak <= 0) {
      S.nextCreak = 16 + Math.random() * 22;
      A.creak(0.5 + Math.random() * 0.7);
    }
  }
}

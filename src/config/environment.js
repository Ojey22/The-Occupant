/**
 * Device and visitor facts, read once at startup.
 * Kept at module level on purpose: the visit counter must bump exactly once per
 * page load (React StrictMode double-invokes effects and initialisers in dev).
 */
const mq = (q) => (typeof matchMedia === 'function' ? matchMedia(q).matches : false);

export const REDUCED_MOTION = mq('(prefers-reduced-motion: reduce)');
export const FINE_POINTER = mq('(pointer: fine)');

/** Render resolution cap: the film grain hides the difference, the GPU does not. */
export const DPR = Math.min(window.devicePixelRatio || 1, FINE_POINTER ? 1.5 : 1.25);

const VISITS_KEY = 'occupant17';

/** How many times this browser has entered Room 17 before. The bed grows with each visit. */
export const VISITS = (() => {
  let visits = 0;
  try {
    visits = parseInt(localStorage.getItem(VISITS_KEY) || '0', 10) || 0;
    localStorage.setItem(VISITS_KEY, String(visits + 1));
  } catch (e) {
    /* private mode or blocked storage: every visit is the first */
  }
  return visits;
})();

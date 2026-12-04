export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Smoothstep on 0..1. */
export const sst = (t) => t * t * (3 - 2 * t);

/** Cubic Hermite interpolation; `h` scales the tangents to the segment's duration. */
export function herm(t, p0, p1, m0, m1, h) {
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * m1;
}

/** Seconds since midnight -> "HH:MM:SS" (wraps at 24 h, tolerates negatives). */
export const hms = (s) => {
  s = ((Math.floor(s) % 86400) + 86400) % 86400;
  const p = (n) => String(n).padStart(2, '0');
  return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60);
};

/** Run a callback after two animation frames: lets a just-unhidden element paint before it transitions. */
export const afterPaint = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

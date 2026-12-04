/**
 * Story timing.
 *   wait(ms)  plain delay.
 *   w(ms)     skippable delay: resolves at once when the opening is skipped.
 */
export function createTiming(S) {
  let pending = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const w = (ms) => new Promise((r) => {
    if (S.skip) return r();
    const id = setTimeout(r, ms);
    pending.push(() => { clearTimeout(id); r(); });
  });
  const skipAll = () => {
    pending.forEach((f) => f());
    pending = [];
  };
  return { wait, w, skipAll };
}

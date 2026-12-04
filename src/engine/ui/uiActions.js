import { ITEMS, TOUR } from '../../config/story.js';
import { hms, afterPaint } from '../../lib/math.js';

/**
 * The verbs chapter scripts use to talk to the interface.
 * They only patch the UI store (and, for the action button, clear a transform);
 * the React components decide how that looks.
 */
export function createUIActions(ctx) {
  const { S, ui, A, dom } = ctx;
  let capToken = 0;
  let toastTimer = 0;

  /** The single call-to-action button. `kind` tags special handlers (e.g. 'stepBack'). */
  function act(label, fn, kind) {
    const b = dom.act;
    if (!label) {
      ui.patch('act', { in: false, hidden: true });
      ctx.actFn = null; ctx.actKind = null;
      if (b) b.style.transform = '';
      return;
    }
    ui.patch('act', { label });
    ctx.actFn = fn; ctx.actKind = kind || null;
    S.dodge = 0;
    if (b) b.style.transform = '';
    ui.patch('act', { hidden: false });
    afterPaint(() => ui.patch('act', { in: true }));
  }
  function onActClick() {
    const f = ctx.actFn;
    if (f) { act(null); f(); }
  }

  /** Log caption. Fades out, then back in with the new text 0.5 s later. `i` shows tour navigation. */
  function cap(h, b, i) {
    const tok = ++capToken;
    if (!h) { ui.patch('cap', { off: true, nav: false }); return; }
    ui.patch('cap', { off: true });
    setTimeout(() => {
      if (tok !== capToken) return;
      ui.patch('cap', {
        head: 'Log ' + hms(S.ws) + ' — ' + h,
        body: b,
        nav: i != null,
        ...(i != null ? { index: (i + 1) + ' / ' + TOUR.length } : {}),
        off: false,
      });
    }, 500);
  }

  /** Bottom-centre hint. Passing nothing fades it out (keeping the old text during the fade). */
  function hint(t) {
    ui.patch('hint', t ? { visible: true, text: t } : { visible: false });
  }

  function chap(n, name) {
    S.chapName = n + ' / ' + name;
    ui.patch('hud', { chapter: S.chapName });
  }

  /** Full-screen chapter card. */
  async function inter(n, name) {
    ui.patch('inter', { n: 'Chapter ' + n, name, in: true });
    await ctx.wait(2600);
    ui.patch('inter', { in: false });
    await ctx.wait(900);
  }

  /** `parts`: array of strings and { s: 'struck-through text' }. */
  function toast(parts, ms) {
    ui.patch('toast', { parts, in: true });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.patch('toast', { in: false }), ms || 4600);
  }

  /** Typewriter: `onChar(ch)` appends one character; each key click is audible. */
  async function typeInto(onChar, text, ms) {
    for (const ch of text) {
      onChar(ch);
      if (ch !== ' ' && ch !== '\n') A.type();
      await ctx.w(ms || 36);
    }
  }

  /** Subtitles. Words between ~tildes~ render as lost words. Pass nothing to fade out. */
  function subs(who, text) {
    if (!who) { ui.patch('subs', { visible: false }); return; }
    ui.patch('subs', { who, text, visible: true });
  }

  /** Re-render Form 17-A from the session state (as found, amended, or final). */
  function renderInv() {
    const lv = Math.min(S.level, 2);
    const rows = ITEMS.map((it) => ({
      id: it.id,
      n: it.n,
      name: it.name,
      struck: lv > 0 ? it.cls[lv - 1] : null,
      key: it.key[lv],
      cls: it.cls[lv],
      tag: (S.ch === 2 && S.seen.has(it.id) ? 'Seen' : '') + (S.ch > 2 && lv > 0 ? 'Amended' : ''),
      disabled: S.ch !== 2,
    }));
    ui.patch('inv', {
      rows,
      count: S.ch === 2 ? S.seen.size + ' of 5 inspected' : 'Record amended ' + hms(S.ws),
      fileVisible: S.ch === 2 && S.seen.size === 5,
      closeVisible: S.ch !== 2,
    });
  }

  /** Mirror the audio context's state onto the sound toggle. */
  function syncSound() {
    const st = A.status();
    if (st === 'none') { ui.patch('sound', { label: 'No sound' }); return; }
    const blocked = st === 'blocked';
    ui.patch('sound', {
      label: blocked ? 'Tap for sound' : A.on ? 'Sound on' : 'Sound off',
      pressed: A.on && !blocked,
    });
  }
  function onSoundClick() {
    if (A.c && A.c.state !== 'running') { A.unlock(); A.chime(); return; }
    if (A.toggle()) A.chime();
    syncSound();
  }

  return { act, onActClick, cap, hint, chap, inter, toast, typeInto, subs, renderInv, syncSound, onSoundClick };
}

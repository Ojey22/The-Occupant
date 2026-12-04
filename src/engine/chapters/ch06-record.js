import { ITEMS, RECORD_FIELDS, EPILOGUE_LINES } from '../../config/story.js';
import { hms, afterPaint } from '../../lib/math.js';

const RECON_NAMES = ['Alarm clock', 'Family photograph', 'Sample case', 'Violin', 'Apple'];

/**
 * CHAPTER 06: THE PROPERTY RECORD
 * The 3D room is gone. Form 17-B types itself out. The mark travels onto the
 * paper and settles over his name. The room is stamped Available; the
 * inventory is reconciled; the visitor is asked to sign.
 */
export async function record(ctx) {
  const { S, A, ui, dom, wait } = ctx;
  S.ch = 6;
  S.mode = 'record';
  S.level = 2;
  A.fade(0, 0.05);
  setTimeout(() => { A.set(A.drone, 0, 0.05); A.set(A.glass, 0, 0.05); A.set(A.breath, 0, 0.05); }, 120);

  ui.patch('hud', { hidden: true });
  ui.patch('stage', { canvasHidden: true, trailHidden: true });
  document.body.style.background = '#E8E5DD';
  ui.patch('record', { hidden: false, fields: [] });
  if (dom.record) dom.record.scrollTop = 0;
  ui.patch('mark', { paper: true });

  await wait(1100);
  A.fade(0.9, 0.05);
  await wait(120);
  A.stamp();
  await wait(700);

  const setField = (i, partial) => ui.patch('record', (r) => ({
    fields: r.fields.map((f, j) => (j === i ? { ...f, ...(typeof partial === 'function' ? partial(f) : partial) } : f)),
  }));

  for (let i = 0; i < RECORD_FIELDS.length; i++) {
    const [k, v] = RECORD_FIELDS[i];
    ui.patch('record', (r) => ({ fields: [...r.fields, { k, v: '', blink: true }] }));
    await wait(260);
    await ctx.typeInto((ch) => setField(i, (f) => ({ v: f.v + ch })), v, 52);
    setField(i, { blink: false });

    if (k === 'Previous occupant') {
      // the mark flies to his name and settles into the paper
      await wait(400);
      const dd = dom.recordValues[k];
      if (dd) {
        const r = dd.getBoundingClientRect(), rg = document.createRange();
        rg.selectNodeContents(dd);
        const tr = rg.getBoundingClientRect(), cx = tr.left + tr.width * 0.42, cy = tr.top + tr.height / 2;
        ui.patch('mark', { flight: { left: cx, top: cy, width: 118 } });
        await wait(2600);
        ui.patch('mark', { flight: null, inDoc: true, left: cx - r.left, top: cy - r.top, width: 118 });
      }
    }
    if (k === 'Property status') {
      await wait(300);
      ui.patch('record', { stamp: true });
      A.stamp();
    }
    await wait(240);
  }

  ui.patch('record', {
    rows: ITEMS.map((it, i) => ({ n: it.n, item: RECON_NAMES[i], found: it.cls[0], amended: it.cls[1], final: it.cls[2] })),
    rowsIn: 0,
  });
  for (let i = 0; i < ITEMS.length; i++) {
    await wait(420);
    ui.patch('record', { rowsIn: i + 1 });
    A.type();
  }
  await wait(900);
  ui.patch('record', { declIn: true });
}

export async function sign(ctx) {
  const { A, ui } = ctx;
  ui.patch('record', { signHidden: true, signed: true });
  for (let i = 0; i < 14; i++) setTimeout(() => A.tick(0.05, 1200 + Math.random() * 600), i * 170);
  await ctx.wait(3400);
  epilogue(ctx);
}

/** EPILOGUE */
export async function epilogue(ctx) {
  const { S, A, ui, wait } = ctx;
  ui.patch('epi', { hidden: false });
  A.fade(0.6, 1);
  A.set(A.drone, 0.07, 6);
  A.set(A.room, 0.12, 3);
  A.filt(A.room, 300, 1);
  afterPaint(() => ui.patch('epi', { in: true }));
  await wait(2600);
  ui.patch('record', { hidden: true });
  ui.patch('mark', { gone: true });
  document.body.style.background = '';

  const secs = (performance.now() - S.start) / 1000;
  ui.patch('epi', { meta: 'Inspection time ' + hms(secs) + ' · Record signed by you' });
  for (let i = 0; i < EPILOGUE_LINES.length; i++) {
    ui.patch('epi', { linesIn: i + 1 });
    await wait(4200);
  }
  ui.patch('epi', { tagIn: true });
  await wait(2600);
  ui.patch('epi', { metaIn: true });
  await wait(1200);
  ui.patch('epi', { credIn: true });
  await wait(1500);
  ui.patch('epi', { again: true });
  A.fade(0, 6);
}

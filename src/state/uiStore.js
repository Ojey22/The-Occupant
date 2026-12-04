import { createStore } from './createStore.js';

/**
 * The UI's declarative state, one slice per on-screen element.
 * Anything that changes every frame (HUD drift, hotspot positions, letter
 * transforms, the cursor, the corridor readout) does NOT live here: the
 * engine writes those straight to DOM refs, the usual R3F transient-update pattern.
 */
export const createInitialUIState = () => ({
  /* chapter 00 */
  intro: { hidden: false },
  gate: { out: false, hidden: false },
  credit: { hidden: true, in: false },
  byline: { hidden: true, in: false },
  clock: { hidden: true, in: false, stop: false, text: '06:29:57' },
  line: { in: false, text: '' },
  caseFile: { hidden: true, out: false, text: '' },
  title: { hidden: true, in: false, out: false },
  skip: { hidden: true },
  veil: { lift: false, hidden: false },
  enter: { hidden: true, in: false },

  /* chrome */
  hud: { hidden: true, chapter: '', time: '06:30:00', invBtnHidden: true, invLabel: 'Inventory' },
  hint: { text: '', visible: null },
  sound: { label: 'Sound on', pressed: true },
  cap: { off: true, head: '', body: '', nav: false, index: '' },
  act: { hidden: true, in: false, label: '' },
  inter: { in: false, n: '', name: '' },
  toast: { in: false, parts: [] },
  still: { in: false, text: '' },

  /* chapters 02-05 */
  inv: { open: false, rows: [], count: '0 of 5 inspected', fileVisible: false, closeVisible: false },
  doc: { open: false, item: null },
  hot: { in: false, buttons: [] },
  subs: { visible: null, who: '', text: '' },
  mt: { line: null, build: 0, opacity: null },
  corr: { hidden: true },
  mark: { on: false, paper: false, flight: null, inDoc: false, left: 0, top: 0, width: null, gone: false },

  /* chapter 06 + epilogue */
  stage: { canvasHidden: false, trailHidden: false },
  record: { hidden: true, fields: [], stamp: false, rows: [], rowsIn: 0, declIn: false, signed: false, signHidden: false },
  epi: { hidden: true, in: false, linesIn: 0, tagIn: false, meta: '', metaIn: false, credIn: false, again: false },
});

export const createUIStore = () => createStore(createInitialUIState());

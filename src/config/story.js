/**
 * Everything the experience says, and every camera mark it hits.
 * Pure data: no three.js, no DOM. Positions are [x, y, z] in room space (metres),
 * `p` is the camera position, `t` the look-at target, `f` the field of view.
 */

/* ---------- Chapter 00: the incident ---------- */
export const INTRO = {
  clockSeconds: ['06:29:57', '06:29:58', '06:29:59', '06:30:00'],
  lines: ['You are expected at work.', 'You have not left your room.'],
  caseFile: ['RESIDENTIAL INVESTIGATION', 'CASE NO. 0017', 'OCCUPANT: GREGOR SAMSA', 'STATUS: UNCONFIRMED'],
};

/** World clock at the moment the alarm should have been obeyed. */
export const CLOCK_START = 6 * 3600 + 29 * 60 + 57;
export const CLOCK_TOUR = 6 * 3600 + 30 * 60;

/* ---------- Chapter 01: the room ---------- */
export const OVERVIEW = { p: [0.9, 1.62, 2.1], t: [-0.5, 1, -2.2], f: 42 };

export const TOUR = [
  { ...OVERVIEW, h: 'Overview', b: 'Room 17 is ordinary. That is the first thing the report should say.' },
  { p: [0.1, 1.45, 0.75], t: [-1.5, 0.6, -1.3], f: 44, h: 'The bed', b: 'The sheets have kept a shape. It is wider than a man, and lower.' },
  { p: [0.15, 1.55, -0.4], t: [0, 1.75, -3.3], f: 40, h: 'The window', b: 'Across the street, the hospital. On grey days it is the only thing outside. Some days not even that.' },
  { p: [0.55, 1.5, -0.35], t: [1.8, 0.85, -1.45], f: 42, h: 'The desk', b: 'Train timetables, a pen, and a letter to the firm that stops in the middle of an apology.' },
  { p: [0, 1.5, 0.1], t: [1.6, 1.2, 0.95], f: 44, h: 'The wardrobe', b: 'Two suits and a uniform, all pressed. None of them worn since the incident.' },
  { p: [0.1, 1.5, 0.3], t: [0.9, 1.15, 2.5], f: 44, h: 'The door', b: 'The key is on the other side. Voices, now and then.' },
];

/* ---------- Chapter 02: the inventory ---------- */
export const REST = { p: [0.15, 1.78, 1.45], t: [0.2, 0.8, -1.2], f: 50 };

/**
 * Inventory items. `cls[level]` is how the record describes the item at each
 * stage of the story: as found, amended after the corridor, final.
 * The matching 3D object is looked up by `id` in the world (world.items[id]).
 */
export const ITEMS = [
  { id: 'clock', n: '01', name: 'The alarm clock', item: 'Alarm clock', p: [1.1, 0.95, -1.42], t: [1.62, 0.87, -1.62], key: ['Classification', 'Classification', 'Status'], cls: ['Personal property', 'Employer-issued timepiece', 'Reassigned to household'], cond: 'Working. Alarm set for 04:00. Alarm sounded; disregarded.', text: 'Set for four. It rang, and for the first time in five years he did not get up. Every minute since has been counted against him by someone.', note: 'Absence noted 06:30' },
  { id: 'photo', n: '02', name: 'The photograph', item: 'Family photograph', p: [1.35, 1.55, -1.3], t: [2.08, 1.62, -1.3], key: ['Classification', 'Classification', 'Status'], cls: ['Personal property', 'Nonessential property', 'Removed'], cond: 'Frame hand-cut with a fretsaw. Glass absent.', text: 'A young lieutenant, smiling as instructed. He made the frame himself, at this desk, on quiet evenings. It is the only picture in the room in which he is standing upright.', note: 'Identity of subject disputed' },
  { id: 'case', n: '03', name: 'The suitcase', item: 'Sample case', p: [0.08, 0.78, 0.52], t: [-0.35, 0.1, 1.05], key: ['Classification', 'Classification', 'Status'], cls: ['Professional equipment', 'Property of the firm, recalled', 'Returned. Samples intact'], cond: 'Cloth samples, folded the way the firm prefers. Packed for the 05:00 train.', text: 'He carried his father’s debt in this case for five years, on the early train, and never once set it down in his own name.', note: 'Contents belong to the firm' },
  { id: 'violin', n: '04', name: 'The violin', item: 'Violin', p: [0.62, 1.08, -0.82], t: [1.12, 0.5, -1.25], key: ['Classification', 'Classification', 'Status'], cls: ['Household property (sister)', 'Not relevant to occupant', 'Retained by family'], cond: 'Not his. Left here once and not collected.', text: 'His sister plays it in the evenings, in the next room. He had decided to pay for the conservatory. He meant to announce it at Christmas.', note: 'Plan never filed' },
  { id: 'apple', n: '05', name: 'The apple', item: 'Apple', p: [-1.42, 1.5, 1.3], t: [-2.078, 1.48, 0.95], key: ['Classification', 'Classification', 'Status'], cls: ['Foreign object', 'Foreign object, embedded', 'Not recovered'], cond: 'Lodged in plaster. Softening. Discoloration spreading.', text: 'Thrown from the doorway, one of several. This one stayed where it landed. No one in the household considered taking it out to be their responsibility.', note: 'Responsibility unassigned' },
];

export const OWNER = ['G. Samsa', 'Occupant, Room 17', '—'];

/* ---------- Chapter 03: the door ---------- */
export const DOOR_VIEW = { p: [0.74, 1.32, 0.7], t: [0.9, 0.78, 2.5], f: 52 };

/**
 * Listening points. `w` is the hotspot's anchor in room space (projected to the
 * screen every frame). Words between ~tildes~ are lost: rendered as the red, smeared ones.
 */
export const HOT = [
  { id: 'handle', who: 'father', label: 'The handle', w: [1.27, 1.06, 2.42], p: [1.06, 1.14, 1.88], t: [1.27, 1.04, 2.5], title: 'Father, beyond the door', lines: ['He has been in there since six. Since six, and the clerk is ~still~ on the stairs.', 'Open it. Open the — no. Leave it.', 'There is the rent. There is the ~bank~. Somebody in this house has to wor—'] },
  { id: 'panel', who: 'mother', label: 'The upper panel', w: [0.72, 1.62, 2.43], p: [0.74, 1.6, 1.98], t: [0.74, 1.6, 2.5], title: 'Mother, beyond the door', lines: ['Gregor? Are you ill? Say some—', 'That wasn’t his voice. Tell me that was his ~voice~.', 'I could sit with him. Couldn’t I? Only for a ~minute~, only—'] },
  { id: 'gap', who: 'sister', label: 'The gap beneath', w: [0.95, 0.06, 2.43], p: [0.84, 0.42, 1.62], t: [0.9, 0.04, 2.5], title: 'Sister, beyond the door', lines: ['I’ll take the milk in. I’ll do it. Nobody else has to look at—', 'He used to like this. He doesn’t touch it. He doesn’t ~touch~ anything now.', 'We can’t keep calling it by his na—'] },
];

/** Voices heard while walking the corridor that should not exist. */
export const CORRIDOR_FRAGMENTS = [
  ['mother', '—gor?'],
  ['father', '[a door, further along]'],
  ['sister', '…not him any more…'],
  ['father', 'Shut it. Shut—'],
  ['mother', '[inaudible]'],
];

/** The building's depth on file, in metres. The corridor exceeds it. */
export const BUILDING_DEPTH = 9.8;

/* ---------- Chapter 04: the metamorphosis ---------- */
export const MT = [
  'The report requires a description of the occupant.',
  'Height: not applicable. Weight: increasing. Limbs: more than were issued.',
  'He can still understand them. They have stopped assuming that he can.',
  'The inspection cannot confirm that anyone is in the room.',
  'Please refer to the occupant as it.',
];

/** Camera keyframes for the transformation: eye level, then floor level, then the ceiling corner. */
export const MORPH_PATH = {
  A0: [0.9, 1.62, 2.1], T0: [-0.5, 1, -2.2],
  A1: [0.35, 0.24, 1], T1: [-1.3, 0.28, -1.5],
  A2: [-1.75, 2.93, 2.25], T2: [0.3, 0.05, -0.9],
};

/* ---------- Toasts: amendments to the record ---------- */
export const TOASTS = {
  photoNonessential: ['Record amended · Item 02 · ', { s: 'Personal property' }, ' Nonessential property'],
  photoRemoved: ['Record amended · Item 02 · ', { s: 'Nonessential property' }, ' Removed'],
};

/* ---------- Chapter 06: the property record ---------- */
export const RECORD_FIELDS = [
  ['Room', '17'],
  ['Previous occupant', 'Gregor Samsa'],
  ['Current occupant', 'None'],
  ['Room condition', 'Satisfactory'],
  ['Furniture', 'Removed'],
  ['Property status', 'Available'],
  ['Cause of vacancy', 'Not required'],
  ['Forwarding address', 'None'],
  ['Household remarks', 'Relief'],
];

export const EPILOGUE_LINES = [
  'The room was aired, the furniture carried out, and a notice put in the window.',
  'The family took the tram into the country. It was warm. They agreed that, on reflection, their prospects were not so bad.',
  'No one filed a description of him. No one was asked to.',
];

import * as THREE from 'three';
import { CLOCK_START } from '../config/story.js';

const V = THREE.Vector3;

/**
 * Session state `S`: everything the chapter scripts and the frame loop share.
 * Plain mutable object, read and written at 60 fps, so it lives outside React.
 * Fields ending in T are targets the frame loop eases toward.
 *
 *   mode   'gate' | 'intro' | 'tour' | 'busy' | 'inv' | 'door' | 'morph' | 'apple' | 'record'
 *   ch     current chapter (-1 before the room, 1..6)
 *   level  how far the record has been amended (0 found, 1 amended, 2 final)
 *   ws     in-world clock, seconds since midnight
 */
export function createSessionState() {
  return {
    fogT: 0.05, rs: 1, hb: 0, pulse: 0, nextCreak: 14, dTick: 0,
    mode: 'gate', ch: -1, level: 0,
    ws: CLOCK_START, clockDir: 1, lastSec: -1,
    tour: 0, acc: 0,
    seen: new Set(), door: new Set(),
    mt: 0, mtIdx: -1,
    trail: false, busy: false, start: 0,
    doorAng: 0, dDoorAng: 0,
    corr: false, walked: 0, bedExtra: 0, shadowT: -1, nextOdd: 10,
    inspecting: null,
    focusT: 0, morphT: 0, stillT: 0, fadeT: 1, fadeK: 2, hemiT: 0.12, appleT: 0, spotI: 1.9, fillT: 0,
    doorDark: 0, winZ: 0, flickT: 0, tickLoud: false, dodge: 0,
    photoGone: false, skip: false,
    /* set during the story */
    intro: false, push: null, walk: null, rail: null, railLength: 1,
    chapName: '', toastP: false, morphDone: false, stepped: false, focusObj: null,
    /* frame-loop smoothing */
    parAmt: null, ib: null, ft: 0.016, rsT: 0,
  };
}

/**
 * Camera rig. `p`/`t` are the current position and look target, `dp`/`dt` the
 * destinations, `v`/`vt` spring velocities, `k` spring stiffness.
 */
export function createCameraState() {
  return {
    p: new V(0.9, 1.25, 2.28), v: new V(), t: new V(-0.4, 1.05, -2.2), vt: new V(),
    dp: new V(0.9, 1.25, 2.28), dt: new V(-0.4, 1.05, -2.2),
    fov: 46, dfov: 46, roll: 0, droll: 0, k: 1.4,
  };
}

/** Pointer state: `x/y` in -1..1, `sx/sy` smoothed, `px/py` in pixels, `hist` for the trail. */
export function createPointerState() {
  return { x: 0, y: 0, sx: 0, sy: 0, px: innerWidth / 2, py: innerHeight / 2, hist: [] };
}

import { createUIStore } from '../state/uiStore.js';
import { createAudioEngine } from '../audio/createAudioEngine.js';
import { createSessionState, createCameraState, createPointerState } from './state.js';
import { createTiming } from './timing.js';
import { createCameraDirector } from './camera/cameraDirector.js';
import { createUIActions } from './ui/uiActions.js';
import { createFrameLoop } from './frameLoop.js';
import { createInput } from './input.js';
import { CHAPTERS, inspect, closeDoc, listen, sign, tourStep, onInventoryButton, onInventoryFile, onInventoryClose } from './chapters/index.js';

/**
 * The engine: one object (`ctx`) that owns the story's state and every verb
 * the chapters use. React renders from `ctx.ui` (the store) and calls the
 * handlers below; R3F hands over the renderer, scene and camera via `attachThree`.
 *
 * Creation is side-effect free (no listeners, no audio, no WebGL), so it is
 * safe under React StrictMode. Side effects begin in `attachThree`,
 * `input.attach` and when the visitor presses "Begin inspection".
 */
export function createEngine() {
  const ctx = {
    S: createSessionState(),
    cam: createCameraState(),
    pointer: createPointerState(),
    ui: createUIStore(),
    /** DOM nodes the frame loop writes to directly, registered by components via refs. */
    dom: { act: null, cur: null, curLabel: null, corr: null, trail: null, record: null, hudParts: [], hotButtons: [], mtLetters: [], recordValues: {} },
    /** three.js handles, set once R3F has created them. */
    world: null, gl: null, scene: null, camera: null,
    actFn: null, actKind: null,
    /** The "Proceed" button's accumulated dodge offset (chapter 04). */
    actOffset: { x: 0, y: 0 },
  };

  ctx.A = createAudioEngine({ onStateChange: () => ctx.syncSound() });
  Object.assign(ctx, createTiming(ctx.S), createCameraDirector(ctx.cam), createUIActions(ctx));

  /* ---------- story flow ---------- */
  let started = false;
  ctx.run = (name) => {
    const chapter = CHAPTERS[name];
    if (!chapter) throw new Error(`Unknown chapter "${name}"`);
    Promise.resolve(chapter(ctx)).catch((err) => console.error(`[occupant] chapter "${name}" failed`, err));
  };
  ctx.requireWorld = () => {
    if (!ctx.world) throw new Error('The 3D room is not ready yet.');
    return ctx.world;
  };

  let enterWaiters = [];
  ctx.waitForEnter = () => new Promise((r) => enterWaiters.push(r));
  ctx.resolveEnter = () => {
    const w = enterWaiters;
    enterWaiters = [];
    w.forEach((r) => r());
  };

  /* ---------- three.js ---------- */
  ctx.frame = createFrameLoop(ctx);
  ctx.attachThree = ({ gl, scene, camera, world }) => {
    Object.assign(ctx, { gl, scene, camera, world });
    ctx.resize();
  };
  ctx.detachThree = () => {
    if (ctx.world) ctx.world.post.dispose();
    Object.assign(ctx, { gl: null, scene: null, camera: null, world: null });
  };
  /** Off-screen target and trail canvas follow the window (R3F resizes the renderer itself). */
  ctx.resize = () => {
    const W = innerWidth, H = innerHeight;
    if (ctx.world) ctx.world.post.setSize(W, H, ctx.S.rs);
    if (ctx.dom.trail) { ctx.dom.trail.width = W; ctx.dom.trail.height = H; }
  };

  /* ---------- input ---------- */
  ctx.input = createInput(ctx);

  /* ---------- handlers for React components ---------- */
  ctx.handlers = {
    begin: () => { if (started) return; started = true; ctx.run('incident'); },
    skip: () => {
      ctx.S.skip = true;
      ctx.skipAll();
      ctx.ui.patch('skip', { hidden: true });
    },
    enter: () => ctx.resolveEnter(),
    canvasClick: () => ctx.input.onCanvasClick(),
    act: () => ctx.onActClick(),
    sound: () => ctx.onSoundClick(),
    tourPrev: () => tourStep(ctx, -1),
    tourNext: () => tourStep(ctx, 1),
    inventoryButton: () => onInventoryButton(ctx),
    inventoryItem: (id) => inspect(ctx, id),
    inventoryFile: () => onInventoryFile(ctx),
    inventoryClose: () => onInventoryClose(ctx),
    closeDoc: () => closeDoc(ctx),
    listen: (id) => listen(ctx, id),
    sign: () => sign(ctx),
    again: () => location.reload(),
  };

  return ctx;
}

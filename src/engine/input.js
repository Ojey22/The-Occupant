import * as THREE from 'three';
import { ITEMS } from '../config/story.js';
import { clamp } from '../lib/math.js';
import { tourStep, inspect, closeDoc } from './chapters/index.js';

/**
 * INPUT: pointer, wheel, touch and keyboard, at window level (as in the
 * original), so the story responds wherever the pointer is.
 * `attach()` registers the listeners and returns a cleanup function.
 */
export function createInput(ctx) {
  const { S, A, dom, pointer: mouse } = ctx;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let touchY = null;

  /** Which inventory item is under the pointer (chapter 02 only)? */
  function hitItem() {
    if (S.mode !== 'inv' || S.inspecting || !ctx.camera || !ctx.world) return null;
    ndc.set(mouse.px / innerWidth * 2 - 1, -(mouse.py / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, ctx.camera);
    for (const it of ITEMS) {
      if (ray.intersectObject(ctx.world.items[it.id], true).length) return it;
    }
    return null;
  }

  /** In chapter 05, any input at all means "step back". */
  function stepAny() {
    if (S.mode === 'apple' && ctx.actKind === 'stepBack') {
      const f = ctx.actFn;
      ctx.act(null);
      f();
      return true;
    }
    return false;
  }

  function onPointerMove(e) {
    mouse.px = e.clientX; mouse.py = e.clientY;
    mouse.x = e.clientX / innerWidth * 2 - 1;
    mouse.y = e.clientY / innerHeight * 2 - 1;

    const cur = dom.cur;
    if (cur) {
      cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      const over = e.target.closest && e.target.closest('button,a,#door');
      let lbl = '';
      if (!over) { const it = hitItem(); if (it) lbl = 'Item ' + it.n + ' · ' + it.item; }
      cur.classList.toggle('hov', !!over || !!lbl);
      if (dom.curLabel) dom.curLabel.textContent = lbl;
    }

    // chapter 04: the "Proceed" button shies away from a mouse, four times
    if (S.mode === 'morph' && ctx.actFn && S.dodge < 4 && e.pointerType === 'mouse' && dom.act) {
      const b = dom.act, r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = cx - e.clientX, dy = cy - e.clientY, d = Math.hypot(dx, dy);
      if (d < 110) {
        S.dodge++;
        const m = ctx.actOffset;
        m.x = clamp(m.x + dx / d * 120, -innerWidth * 0.5, 0);
        m.y = clamp(m.y + dy / d * 80, -innerHeight * 0.5, 0);
        b.style.transform = `translate(${m.x}px,${m.y}px)`;
      }
    }
  }

  /** Click on the 3D view: step back (ch05), inspect an item (ch02), or enter the keyhole (ch00). */
  function onCanvasClick() {
    if (!stepAny()) {
      const it = hitItem();
      if (it) inspect(ctx, it.id);
    }
    ctx.resolveEnter();
  }

  function onWheel(e) {
    if (stepAny()) return;
    if (S.mode === 'tour') {
      S.acc += e.deltaY;
      if (Math.abs(S.acc) > 70) { tourStep(ctx, Math.sign(S.acc)); S.acc = 0; }
    } else if (S.mode === 'morph' && e.deltaY > 0) {
      S.mt = Math.min(1, S.mt + e.deltaY * 0.00045);
    }
  }

  function onTouchStart(e) { touchY = e.touches[0].clientY; }
  function onTouchMove(e) {
    if (touchY == null) return;
    const dy = touchY - e.touches[0].clientY;
    if (S.mode === 'tour' && Math.abs(dy) > 50) { tourStep(ctx, Math.sign(dy)); touchY = e.touches[0].clientY; }
    else if (S.mode === 'morph' && dy > 0) { S.mt = Math.min(1, S.mt + dy * 0.0011); touchY = e.touches[0].clientY; }
  }

  function onKeyDown(e) {
    if (stepAny()) return;
    if (e.key === 'Escape') closeDoc(ctx);
    if (S.mode === 'tour') {
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); tourStep(ctx, 1); }
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); tourStep(ctx, -1); }
    }
    if (S.mode === 'morph' && ['ArrowDown', 'ArrowRight', ' '].includes(e.key)) { e.preventDefault(); S.mt = Math.min(1, S.mt + 0.04); }
  }

  /** Browsers keep audio suspended until a gesture: retry on every gesture. */
  function onGesture() { if (A.c) A.unlock(); }

  function attach(target = window) {
    const passive = { passive: true };
    const gesture = ['pointerdown', 'keydown', 'touchend'];
    gesture.forEach((ev) => target.addEventListener(ev, onGesture, passive));
    target.addEventListener('pointermove', onPointerMove);
    target.addEventListener('wheel', onWheel, passive);
    target.addEventListener('touchstart', onTouchStart, passive);
    target.addEventListener('touchmove', onTouchMove, passive);
    target.addEventListener('keydown', onKeyDown);
    return () => {
      gesture.forEach((ev) => target.removeEventListener(ev, onGesture, passive));
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('wheel', onWheel, passive);
      target.removeEventListener('touchstart', onTouchStart, passive);
      target.removeEventListener('touchmove', onTouchMove, passive);
      target.removeEventListener('keydown', onKeyDown);
    };
  }

  return { attach, onCanvasClick };
}

import { Fragment, useLayoutEffect, useMemo, useRef } from 'react';
import { useEngine, useUI } from '../../engine/EngineContext.js';
import { MT } from '../../config/story.js';
import { cx } from '../../lib/cx.js';

/**
 * Chapter 04's report lines. Each letter gets a random drift vector; the
 * engine reads them (`dom.mtLetters`) and writes transforms every frame as the
 * line comes apart. A new line remounts the block (key) so the fade-in replays.
 */
export function MetamorphosisText() {
  const { dom } = useEngine();
  const { line, opacity } = useUI((s) => s.mt);
  const ref = useRef(null);
  const everShown = useRef(false); // the original keeps the class after the text is cleared
  if (line != null) everShown.current = true;

  const words = useMemo(() => {
    if (line == null) return null;
    return MT[line].split(' ').map((word) => [...word].map((c) => ({
      c,
      italic: Math.random() < 0.16,
      d: { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.3) * 2, r: (Math.random() - 0.5) * 2, s: (Math.random() - 0.5) * 2, k: Math.random(), p: Math.random() * 6 },
    })));
  }, [line]);

  useLayoutEffect(() => {
    if (!words || !ref.current) { dom.mtLetters = []; return; }
    const flat = words.flat();
    dom.mtLetters = [...ref.current.querySelectorAll('.l')].map((el, i) => ({ el, d: flat[i].d }));
  }, [words, dom]);

  return (
    <div id="mt" key={line ?? 'none'} ref={ref} className={cx(everShown.current && 'fresh')} style={opacity == null ? undefined : { opacity }}>
      {words && words.map((w, wi) => (
        <Fragment key={wi}>
          {wi > 0 && ' '}
          <span className="w">
            {w.map((l, li) => <span key={li} className={l.italic ? 'l i' : 'l'}>{l.c}</span>)}
          </span>
        </Fragment>
      ))}
    </div>
  );
}

/** Distance walked vs. the building's depth on record. Text written by the engine each frame. */
export function CorridorReadout() {
  const { dom } = useEngine();
  const corr = useUI((s) => s.corr);
  return <div id="corr" hidden={corr.hidden} ref={(el) => { dom.corr = el; }} />;
}

/** Record amendments. `parts`: strings and { s } (struck-through). */
export function Toast() {
  const toast = useUI((s) => s.toast);
  return (
    <div id="toast" className={cx(toast.in && 'in')}>
      {toast.parts.map((p, i) => (typeof p === 'string' ? <Fragment key={i}>{p}</Fragment> : <s key={i}>{p.s}</s>))}
    </div>
  );
}

export function StillLine() {
  const still = useUI((s) => s.still);
  return <p id="still" className={cx(still.in && 'in')}>{still.text}</p>;
}

/** Pointer trail (chapter 04). Drawn by the engine; sized on resize. */
export function TrailCanvas() {
  const engine = useEngine();
  const hidden = useUI((s) => s.stage.trailHidden);
  const ref = useRef(null);
  useLayoutEffect(() => {
    engine.dom.trail = ref.current;
    engine.dom.trailCtx = null;
    engine.resize();
    return () => { engine.dom.trail = null; };
  }, [engine]);
  return <canvas id="trail" ref={ref} aria-hidden="true" style={hidden ? { display: 'none' } : undefined} />;
}

/** Crosshair cursor (fine pointers). Position, hover state and label are written by the input module. */
export function Cursor() {
  const { dom } = useEngine();
  return (
    <div id="cur" ref={(el) => { dom.cur = el; }}>
      <span ref={(el) => { dom.curLabel = el; }} />
    </div>
  );
}

export function WebGLFailure() {
  return (
    <div id="fail">
      <div>
        <b>The room cannot be opened.</b>
        This inspection needs WebGL. Try a current desktop browser with hardware acceleration switched on.
      </div>
    </div>
  );
}

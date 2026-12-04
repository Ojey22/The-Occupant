import { useEngine, useUI } from '../../engine/EngineContext.js';
import { cx } from '../../lib/cx.js';

/**
 * Heads-up display: case label, inventory + sound toggles, chapter, hint, clock.
 * The four corner blocks register as `dom.hudParts` so chapter 04 can make
 * them drift every frame without re-rendering React.
 */
export function Hud() {
  const { handlers, dom } = useEngine();
  const hud = useUI((s) => s.hud);
  const hint = useUI((s) => s.hint);
  const sound = useUI((s) => s.sound);
  const part = (i) => (el) => { dom.hudParts[i] = el; };

  return (
    <header id="hud" hidden={hud.hidden}>
      <p id="hudL" ref={part(0)}>Residential investigation · Case 0017</p>
      <div id="hudR" ref={part(3)}>
        <button id="invBtn" hidden={hud.invBtnHidden} onClick={handlers.inventoryButton}>{hud.invLabel}</button>
        <button id="snd" aria-pressed={String(sound.pressed)} onClick={handlers.sound}>{sound.label}</button>
      </div>
      <p id="hudC" ref={part(1)}>{hud.chapter}</p>
      <p id="hint" style={hint.visible == null ? undefined : { opacity: hint.visible ? 1 : 0 }}>{hint.text}</p>
      <p id="hudT" ref={part(2)}>{hud.time}</p>
    </header>
  );
}

/** The inspector's log caption, bottom left. Shows tour arrows in chapter 01. */
export function Caption() {
  const { handlers } = useEngine();
  const cap = useUI((s) => s.cap);
  return (
    <div id="cap" className={cx(cap.off && 'off')}>
      <p id="capH">{cap.head}</p>
      <p id="capB">{cap.body}</p>
      <div id="capN" hidden={!cap.nav}>
        <button id="prev" aria-label="Previous" onClick={handlers.tourPrev}>&#8592;</button>
        <span id="capI">{cap.index}</span>
        <button id="next" aria-label="Next" onClick={handlers.tourNext}>&#8594;</button>
      </div>
    </div>
  );
}

/** Full-screen chapter title between chapters. */
export function ChapterCard() {
  const inter = useUI((s) => s.inter);
  return (
    <div id="inter" className={cx(inter.in && 'in')}>
      <span className="mono s" id="interN">{inter.n}</span>
      <span className="serif" id="interT">{inter.name}</span>
    </div>
  );
}

/**
 * The single call-to-action. Its transform is owned by the engine (it dodges
 * the mouse in chapter 04), so React never sets `style` on it.
 */
export function ActionButton() {
  const { handlers, dom } = useEngine();
  const act = useUI((s) => s.act);
  return (
    <button id="act" ref={(el) => { dom.act = el; }} className={cx('btn', act.in && 'in')} hidden={act.hidden} onClick={handlers.act}>
      {act.label}
    </button>
  );
}

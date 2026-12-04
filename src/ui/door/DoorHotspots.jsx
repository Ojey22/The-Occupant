import { useEngine, useUI } from '../../engine/EngineContext.js';
import { cx } from '../../lib/cx.js';

/**
 * Chapter 03's listening points. Screen positions are written every frame by
 * the engine (systems/screenSpace.js), which projects each 3D anchor.
 */
export function DoorHotspots() {
  const { handlers, dom } = useEngine();
  const hot = useUI((s) => s.hot);
  return (
    <div id="hot" className={cx(hot.in && 'in')}>
      {hot.buttons.map((b, i) => (
        <button
          key={b.id}
          data-id={b.id}
          className={cx(b.done && 'done')}
          ref={(el) => { dom.hotButtons[i] = el; }}
          onClick={() => handlers.listen(b.id)}
        >
          <i />
          <span>{b.label}</span>
        </button>
      ))}
    </div>
  );
}

/** Speech split on ~tildes~: the words in between are the ones that get lost. */
function Speech({ text }) {
  return text.split(/(~[^~]+~)/).map((part, i) =>
    part.startsWith('~')
      ? <span key={i} className="lost">{part.slice(1, -1)}</span>
      : <span key={i}>{part}</span>,
  );
}

export function Subtitles() {
  const subs = useUI((s) => s.subs);
  return (
    <div id="subs" style={subs.visible == null ? undefined : { opacity: subs.visible ? 1 : 0 }}>
      {subs.who && (
        <>
          <p className="who">{subs.who}</p>
          <p className="say"><Speech text={subs.text} /></p>
        </>
      )}
    </div>
  );
}

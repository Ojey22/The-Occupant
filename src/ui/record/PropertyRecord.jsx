import { Fragment, useRef } from 'react';
import { useEngine, useUI } from '../../engine/EngineContext.js';
import { gsap, useGSAP, EASE } from '../../animation/gsap.js';
import { cx } from '../../lib/cx.js';

const SIGNATURE = 'M18 78c14-30 30-52 38-40 6 10-14 44-6 46 10 2 22-34 34-36 10-2-4 30 6 32s18-24 28-24c8 0-2 22 8 22 12 0 16-30 30-30 10 0-6 34 6 34 14 0 22-40 40-40 10 0 0 26 12 26 14 0 30-16 52-20';

/**
 * The mark: the shadow from the room, now on the screen itself.
 * It lives over the page (fixed) until chapter 06, then flies onto the record
 * (a GSAP tween on the "occupant.mark" curve) and is re-rendered inside the
 * "Previous occupant" field, so it scrolls with the paper.
 */
function MarkGlyph({ inDoc }) {
  const mark = useUI((s) => s.mark);
  const ref = useRef(null);

  useGSAP(() => {
    if (inDoc || !mark.flight) return;
    const { left, top, width } = mark.flight;
    gsap.to(ref.current, { left, top, width, duration: 2.4, ease: EASE.mark });
  }, { dependencies: [mark.flight, inDoc], scope: ref });

  const style = {
    ...(inDoc ? { left: mark.left + 'px', top: mark.top + 'px', width: mark.width + 'px' } : null),
    ...(mark.gone ? { display: 'none' } : null),
  };

  return <div id="mark" ref={ref} aria-hidden="true" className={cx(mark.on && 'on', mark.paper && 'paper', inDoc && 'in-doc')} style={style} />;
}

/** Overlay instance; steps aside once the mark has settled into the record. */
export function Mark() {
  const inDoc = useUI((s) => s.mark.inDoc);
  return inDoc ? null : <MarkGlyph inDoc={false} />;
}

/** Form 17-B: the residential property record (chapter 06). */
export function PropertyRecord() {
  const { handlers, dom } = useEngine();
  const rec = useUI((s) => s.record);
  const markInDoc = useUI((s) => s.mark.inDoc);

  return (
    <section id="record" hidden={rec.hidden} ref={(el) => { dom.record = el; }}>
      <div className="rec">
        <header className="rec-h">
          <div>
            <p className="mono s">Municipal housing office · Register of residences</p>
            <h2>Residential property record</h2>
          </div>
          <p className="mono s r">Form 17-B<br />Ref. 0017 / third floor, rear</p>
        </header>

        <div className="rec-g">
          <dl id="fields">
            {rec.fields.map((f) => (
              <Fragment key={f.k}>
                <dt>{f.k}</dt>
                <dd className={cx(f.blink && 'blink')} ref={(el) => { dom.recordValues[f.k] = el; }}>
                  {f.v}
                  {f.k === 'Previous occupant' && markInDoc && <MarkGlyph inDoc />}
                </dd>
              </Fragment>
            ))}
          </dl>
          <div className="rec-n">
            <span className="big">17</span>
            <p className="s mono">Room number</p>
            <div id="stamp" className={cx(rec.stamp && 'on')}>Available</div>
          </div>
        </div>

        <h3 className="mono s">Inventory reconciliation</h3>
        <div className="scroll">
          <table id="recon">
            <thead>
              <tr><th>No.</th><th>Item</th><th>As found</th><th>Amended</th><th>Final status</th></tr>
            </thead>
            <tbody>
              {rec.rows.map((r, i) => (
                <tr key={r.n} className={cx(i < rec.rowsIn && 'in')}>
                  <td data-l="No.">{r.n}</td>
                  <td data-l="Item">{r.item}</td>
                  <td className="old" data-l="As found">{r.found}</td>
                  <td className="old" data-l="Amended">{r.amended}</td>
                  <td className="fin" data-l="Final status">{r.final}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={cx('decl', rec.declIn && 'in', rec.signed && 'signed')} id="decl">
          <p>I, the undersigned inspector, have examined Room 17 and found it suitable for immediate re-letting. No occupant was located. No further action is required.</p>
          <div className="sig">
            <svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d={SIGNATURE} /></svg>
            <button id="sign" className="btn" hidden={rec.signHidden} onClick={handlers.sign}>Sign the record</button>
            <span className="s mono">Inspector</span>
          </div>
        </div>
      </div>
    </section>
  );
}

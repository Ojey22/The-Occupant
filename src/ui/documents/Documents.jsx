import { useEngine, useUI } from '../../engine/EngineContext.js';
import { cx } from '../../lib/cx.js';

/**
 * Form 17-A: the inventory. Rows are a view model computed by the engine
 * (renderInv), so the document shows exactly what the record says at each
 * stage: as found, amended (struck through), final.
 */
export function InventorySheet() {
  const { handlers } = useEngine();
  const inv = useUI((s) => s.inv);
  return (
    <aside id="inv" className={cx('paper', inv.open && 'open')} aria-label="Inspection document">
      <p className="s">Inspection document · Form 17-A</p>
      <h2>Items found in Room 17</h2>
      <ol id="invList">
        {inv.rows.map((r) => (
          <li key={r.id}>
            <button data-id={r.id} disabled={r.disabled} onClick={() => handlers.inventoryItem(r.id)}>
              <span className="n">{r.n}</span>
              <span>
                <b>{r.name}</b>
                <i>
                  {r.struck != null && (<><s>{r.struck}</s><br /></>)}
                  {r.key + ': ' + r.cls}
                </i>
              </span>
              <em>{r.tag}</em>
            </button>
          </li>
        ))}
      </ol>
      <div id="invFoot">
        <span id="invCount">{inv.count}</span>
        <button id="invFile" className="btn" hidden={!inv.fileVisible} onClick={handlers.inventoryFile}>File the inventory</button>
        <button id="invClose" className="btn" hidden={!inv.closeVisible} onClick={handlers.inventoryClose}>Close</button>
      </div>
    </aside>
  );
}

/** The exhibit card for the item being inspected. Content stays while it fades out. */
export function ExhibitDocument() {
  const { handlers } = useEngine();
  const doc = useUI((s) => s.doc);
  const it = doc.item;
  return (
    <article id="doc" className={cx('paper', doc.open && 'open')} aria-live="polite">
      {it && (
        <>
          <p className="s mono">Exhibit {it.n} · Room 17</p>
          <h3>{it.name}</h3>
          <dl>
            <dt>Item</dt><dd>{it.item}</dd>
            <dt>{it.key}</dt><dd>{it.cls}</dd>
            <dt>Owner</dt><dd>{it.owner}</dd>
            <dt>Condition</dt><dd>{it.cond}</dd>
          </dl>
          <p className="frag">{it.text}</p>
          <p className="hand">{it.note}</p>
          <button className="btn" id="docClose" onClick={handlers.closeDoc}>Return to the document</button>
        </>
      )}
    </article>
  );
}

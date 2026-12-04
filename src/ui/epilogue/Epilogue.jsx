import { useEngine, useUI } from '../../engine/EngineContext.js';
import { CREDIT } from '../../config/credits.js';
import { EPILOGUE_LINES } from '../../config/story.js';
import { CreditLinks } from '../CreditLinks.jsx';
import { cx } from '../../lib/cx.js';

export function Epilogue() {
  const { handlers } = useEngine();
  const epi = useUI((s) => s.epi);
  return (
    <section id="epi" hidden={epi.hidden} className={cx(epi.in && 'in')}>
      {EPILOGUE_LINES.map((l, i) => <p key={i} className={cx('l', i < epi.linesIn && 'in')}>{l}</p>)}
      <p className={cx('tag', epi.tagIn && 'in')}>Someone lived here. The records say otherwise.</p>
      <p className={cx('meta', epi.metaIn && 'in')} id="epiMeta">{epi.meta}</p>
      <p className={cx('credits', epi.credIn && 'in')} id="epiCred">
        {'Based on The Metamorphosis by Franz Kafka. Created by ' + CREDIT.name + '.'}
        <br />
        <CreditLinks />
      </p>
      <button id="again" className="btn" style={{ opacity: epi.again ? 1 : 0, transition: 'opacity 2s' }} onClick={handlers.again}>
        Re-enter Room 17
      </button>
    </section>
  );
}

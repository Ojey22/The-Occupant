import { useEngine, useUI } from '../../engine/EngineContext.js';
import { CREDIT, CREDIT_HANDLES } from '../../config/credits.js';
import { CreditLinks } from '../CreditLinks.jsx';
import { cx } from '../../lib/cx.js';

/** The assignment: the first screen, and the only one before sound starts. */
function Gate() {
  const { handlers } = useEngine();
  const gate = useUI((s) => s.gate);
  return (
    <div id="gate" hidden={gate.hidden} className={cx(gate.out && 'out')}>
      <p className="mono s" style={{ color: 'var(--ash)' }}>Municipal housing office · Residential investigation</p>
      <h1>You have been assigned to Room 17.</h1>
      <p className="lede">An occupant has not reported for work. Inspect the residence, document what remains, and decide whether the room can be returned to normal use.</p>
      <button id="begin" className="btn" onClick={handlers.begin}>Begin inspection</button>
      <p className="fine" id="gateCred" style={{ marginBottom: 10 }}>
        {'Created by ' + CREDIT.name + '  ·  '}
        <CreditLinks />
      </p>
      <p className="fine">Headphones recommended. About ten minutes. Scroll, swipe or use the arrow keys to move.</p>
    </div>
  );
}

/**
 * CHAPTER 00 on screen: gate, credits, the clock reaching 06:30, two lines,
 * the case file being typed, the title card. All layered in one grid cell;
 * the engine shows one at a time (ch00-incident.js).
 */
export function IntroSequence() {
  const intro = useUI((s) => s.intro);
  const credit = useUI((s) => s.credit);
  const byline = useUI((s) => s.byline);
  const clock = useUI((s) => s.clock);
  const line = useUI((s) => s.line);
  const caseFile = useUI((s) => s.caseFile);
  const title = useUI((s) => s.title);

  return (
    <div id="intro" hidden={intro.hidden}>
      <Gate />
      <div id="credit" hidden={credit.hidden} className={cx(credit.in && 'in')}>
        <p className="mono s">Based on</p>
        <p className="cr-t">Franz Kafka’s <i>The Metamorphosis</i></p>
        <p className="mono s">1915</p>
      </div>
      <div id="byline" hidden={byline.hidden} className={cx(byline.in && 'in')}>
        <p className="mono s">Created by</p>
        <p className="cr-t" id="crName">{CREDIT.name}</p>
        <p className="mono s" id="cred">{CREDIT_HANDLES}</p>
      </div>
      <div id="clock" hidden={clock.hidden} className={cx(clock.in && 'in', clock.stop && 'stop')}>{clock.text}</div>
      <p id="line" className={cx(line.in && 'in')}>{line.text}</p>
      <pre id="case" hidden={caseFile.hidden} className={cx(caseFile.out && 'out')}>{caseFile.text}</pre>
      <div id="title" hidden={title.hidden} className={cx(title.in && 'in', title.out && 'out')}>
        <h2>THE OCCUPANT</h2>
        <p>Someone lives here. The records say otherwise.</p>
      </div>
    </div>
  );
}

export function SkipButton() {
  const { handlers } = useEngine();
  const skip = useUI((s) => s.skip);
  return <button id="skip" hidden={skip.hidden} onClick={handlers.skip}>Skip opening</button>;
}

/** Black veil over the corridor shot; lifts slowly, gone once you look through the keyhole. */
export function Veil() {
  const veil = useUI((s) => s.veil);
  return <div id="veil" hidden={veil.hidden} className={cx(veil.lift && 'lift')} />;
}

export function EnterButton() {
  const { handlers } = useEngine();
  const enter = useUI((s) => s.enter);
  return (
    <button id="enter" className={cx('btn', enter.in && 'in')} hidden={enter.hidden} onClick={handlers.enter}>
      Look through the keyhole
    </button>
  );
}

import React from 'react';
import { Button } from '../components/Button';
import { MOVED_TOUR_EVENT } from './MovedNotice';
import { boxOf, closeMenu, hideRows, menuButton, timelineBox } from './ConversationSpotlight';
import './MigrationGuide.css';

/**
 * migration-1: what "Show me" plays. Two highlighted steps, each with a card:
 * 1) the first note or activity in the conversation, or, when there is none, the conversation view (as migration-2 does),
 * 2) the ⋮ menu, opened, with Hide notes and Hide activity.
 */
const q = (selector) => document.querySelector(selector);
const firstItem = () => q('.en-note') || q('.en-activity');

const STEPS = [
  { target: () => firstItem() || timelineBox(), scroll: true, title: 'Notes and activity appear here', body: 'In the conversation, in the order they happened.' },
  { target: hideRows, menu: true, title: 'Want it quieter?', body: 'Hide notes or activity from this menu.' },
];
const POP_W = 300; const PAD = 6; const INSET = 4; const GAP = 20;

export function MovedTour() {
  const [step, setStep] = React.useState(-1);
  const spotRef = React.useRef(null);
  const popRef = React.useRef(null);
  const placed = React.useRef(false);

  React.useEffect(() => {
    const start = () => { placed.current = false; setStep(0); };
    window.addEventListener(MOVED_TOUR_EVENT, start);
    return () => window.removeEventListener(MOVED_TOUR_EVENT, start);
  }, []);

  const end = React.useCallback(() => { closeMenu(); setStep(-1); }, []);

  React.useEffect(() => {
    if (step < 0) return undefined;
    const s = STEPS[step];
    if (s.menu) { if (menuButton()?.getAttribute('aria-expanded') !== 'true') menuButton()?.click(); } else closeMenu();
    if (s.scroll) firstItem()?.scrollIntoView({ block: 'center' });
    let raf = 0;
    const follow = () => {
      const r = boxOf(s.target()); const spot = spotRef.current; const pop = popRef.current;
      if (r && spot && pop) {
        const left = Math.max(r.left - PAD, INSET); const top = Math.max(r.top - PAD, INSET);
        const right = Math.min(r.right + PAD, window.innerWidth - INSET); const bottom = Math.min(r.bottom + PAD, window.innerHeight - INSET);
        // The first time, jump straight to the spot; the dim and the card fade in instead.
        if (!placed.current) { placed.current = true; spot.style.transition = 'none'; pop.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { spot.style.transition = ''; pop.style.transition = ''; })); }
        Object.assign(spot.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
        // The card sits to the left of the highlight and never covers it: centred on it (step 1), top aligned with it (step 2).
        const x = Math.max(left - POP_W - GAP, 12);
        const wanted = s.menu ? top : (top + bottom) / 2 - pop.offsetHeight / 2;
        Object.assign(pop.style, { left: `${x}px`, top: `${Math.min(Math.max(wanted, 12), window.innerHeight - pop.offsetHeight - 12)}px` });
      }
      raf = requestAnimationFrame(follow);
    };
    follow();
    const onKey = (e) => { if (e.key === 'Escape') end(); };
    document.addEventListener('keydown', onKey);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); };
  }, [step, end]);

  if (step < 0) return null;
  const s = STEPS[step]; const last = step === STEPS.length - 1;
  return (
    <div className="mg-tour mg-tour--fade" role="dialog" aria-label="Notes and activity now appear in the conversation">
      <div className="mg-tour__block" />
      <div className="mg-tour__spot" ref={spotRef} />
      <div className="mg-tour__pop" ref={popRef} style={{ width: POP_W }}>
        <h3>{s.title}</h3>
        <p>{s.body}</p>
        <div className="mg-tour__foot">
          <div className="mg-tour__count">{step + 1} of {STEPS.length}</div>
          {step > 0 ? <Button variant="secondary" size="xs" onClick={() => setStep(step - 1)}>Back</Button> : <Button variant="ghost" size="xs" onClick={end}>Skip</Button>}
          <Button variant="primary" size="xs" onClick={() => (last ? end() : setStep(step + 1))}>{last ? 'Got it' : 'Next'}</Button>
        </div>
      </div>
    </div>
  );
}

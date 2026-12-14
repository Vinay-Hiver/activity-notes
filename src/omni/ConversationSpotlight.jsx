import React from 'react';
import { Button } from '../components/Button';
import { useCurrentUser } from './CurrentUser';
import './MigrationGuide.css';

/**
 * migration-2: the first time a user opens a conversation in Email, Slack or Voice, a two-step guide plays:
 * 1) the conversation view is highlighted ("Notes and activity now appear here"),
 * 2) the ⋮ menu opens with Hide notes and Hide activity highlighted.
 * Once per user; "done" lives in memory, so a reload shows it again.
 */
export const RESTART_SPOTLIGHT_EVENT = 'conversation-spotlight:restart';
const doneUsers = new Set();
const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const markDone = (userId) => { doneUsers.add(userId); listeners.forEach((fn) => fn()); };

const q = (selector) => document.querySelector(selector);
// The conversation view is the pane just left of the right panel. The marker comes after the panel, only for the relevant channels (see ConversationRightPanel).
const conversationView = () => q('.hot-right-panel')?.previousElementSibling;
/**
 * What step 1 highlights: the conversation view without its header (the toolbar and the subject bar). It starts where the
 * messages start (the first scrolling area in the view) and runs to the bottom of the view, so the reply box is included.
 */
export const timelineBox = () => {
  const view = conversationView();
  if (!view) return null;
  const pane = view.getBoundingClientRect();
  const scroller = [...view.querySelectorAll('*')].find((el) => /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 150);
  const top = scroller ? Math.max(scroller.getBoundingClientRect().top, pane.top) : pane.top;
  return { left: pane.left, right: pane.right, top, bottom: pane.bottom };
};

const isRelevant = () => !!q('[data-migration-eligible]') && !!conversationView() && !!q('.en-footer__btn');

export const menuButton = () => q('.conversation-menu__btn');
export const closeMenu = () => { const b = menuButton(); if (b?.getAttribute('aria-expanded') === 'true') b.click(); };
export const hideRows = () => {
  const rows = [...document.querySelectorAll('.conversation-menu [role="option"]')].filter((row) => /^Hide (notes|activity)$/.test(row.textContent.trim()));
  return rows.length ? rows : null;
};
export const boxOf = (target) => {
  const boxes = [].concat(target).filter(Boolean).map((el) => (el instanceof Element ? el.getBoundingClientRect() : el));
  if (!boxes.length) return null;
  const left = Math.min(...boxes.map((b) => b.left)); const top = Math.min(...boxes.map((b) => b.top));
  const right = Math.max(...boxes.map((b) => b.right)); const bottom = Math.max(...boxes.map((b) => b.bottom));
  return { left, top, right, bottom };
};

const STEPS = [
  { target: timelineBox, title: 'Notes and activity now appear here', body: 'In the conversation, in the order they happened.' },
  { target: hideRows, menu: true, title: 'Want it quieter?', body: 'Hide notes or activity from this menu.' },
];
const POP_W = 300; const PAD = 6; const INSET = 4; const GAP = 20;

export function ConversationSpotlight() {
  const { user } = useCurrentUser();
  const done = React.useSyncExternalStore(subscribe, () => doneUsers.has(user.id));
  const [step, setStep] = React.useState(-1);
  const started = React.useRef(false);
  const spotRef = React.useRef(null);
  const popRef = React.useRef(null);
  const placed = React.useRef(false);

  // Wait for a relevant conversation to be open, then start once.
  React.useEffect(() => {
    if (done || started.current) return undefined;
    const timer = setInterval(() => {
      if (!started.current && isRelevant()) {
        started.current = true;
        clearInterval(timer);
        setTimeout(() => setStep(0), 450);
      }
    }, 300);
    return () => clearInterval(timer);
  }, [done, user.id]);

  const end = React.useCallback(() => { closeMenu(); setStep(-1); markDone(user.id); }, [user.id]);

  // "Restart" (see MigrationShell): play it again for this user, from step 1.
  React.useEffect(() => {
    const restart = () => {
      doneUsers.delete(user.id);
      listeners.forEach((fn) => fn());
      closeMenu();
      placed.current = false;
      if (isRelevant()) { started.current = true; setStep(0); } else { started.current = false; setStep(-1); }
    };
    window.addEventListener(RESTART_SPOTLIGHT_EVENT, restart);
    return () => window.removeEventListener(RESTART_SPOTLIGHT_EVENT, restart);
  }, [user.id]);

  React.useEffect(() => {
    if (step < 0) { placed.current = false; return undefined; }
    const s = STEPS[step];
    if (s.menu) { if (menuButton()?.getAttribute('aria-expanded') !== 'true') menuButton()?.click(); } else closeMenu();
    let raf = 0;
    const follow = () => {
      const r = boxOf(s.target()); const spot = spotRef.current; const pop = popRef.current;
      if (r && spot && pop) {
        // Keep the highlight (and its edges) inside the window.
        const left = Math.max(r.left - PAD, INSET); const top = Math.max(r.top - PAD, INSET);
        const right = Math.min(r.right + PAD, window.innerWidth - INSET); const bottom = Math.min(r.bottom + PAD, window.innerHeight - INSET);
        // The first time, jump straight to the spot (no sliding in from the corner); the dim and the card fade in instead.
        if (!placed.current) { placed.current = true; spot.style.transition = 'none'; pop.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { spot.style.transition = ''; pop.style.transition = ''; })); }
        Object.assign(spot.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
        // Both steps: the card sits to the left of the highlight and never covers it.
        // Step 1 centres it on the conversation view; step 2 lines its top up with the menu rows.
        const x = Math.max(left - POP_W - GAP, 12);
        const wanted = s.menu ? top : (top + bottom) / 2 - pop.offsetHeight / 2;
        const y = Math.min(Math.max(wanted, 12), window.innerHeight - pop.offsetHeight - 12);
        Object.assign(pop.style, { left: `${x}px`, top: `${y}px` });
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

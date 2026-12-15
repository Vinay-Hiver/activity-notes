import React from 'react';
import lottie from 'lottie-web';
import { Button } from '../components/Button';
import { useCurrentUser } from './CurrentUser';
import './ConversationModal.css';

/**
 * The home page: the first time a user opens a conversation in Email, Slack or Voice, a modal says that notes and activity
 * now appear in the conversation view. Once per user, across all channels ("done" lives in memory, so a reload shows it again).
 * The animation on the left plays once (loop off) and rests on its last frame.
 */
const ANIMATION = '/lottie/notes-activity-fade-in.json';
const doneUsers = new Set();
const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const markDone = (userId) => { doneUsers.add(userId); listeners.forEach((fn) => fn()); };

const q = (selector) => document.querySelector(selector);
// The marker is rendered by ConversationRightPanel only for Email, Slack and Voice conversations.
const isRelevant = () => !!q('[data-migration-eligible]') && !!q('.hot-right-panel')?.previousElementSibling && !!q('.en-footer__btn');

function PlayOnce() {
  const box = React.useRef(null);
  React.useEffect(() => {
    let anim; let timer; let cancelled = false;
    fetch(ANIMATION).then((r) => r.json()).then((animationData) => {
      if (cancelled || !box.current) return;
      anim = lottie.loadAnimation({ container: box.current, renderer: 'svg', loop: false, autoplay: false, animationData });
      // Total delay from the modal showing to the first element fading in: 70 ms + 4 frames (133 ms) = 0.2 s.
      timer = setTimeout(() => anim?.play(), 70);
    });
    return () => { cancelled = true; clearTimeout(timer); anim?.destroy(); };
  }, []);
  return <div ref={box} className="cm__animation" aria-hidden="true" />;
}

export function ConversationModal() {
  const { user } = useCurrentUser();
  const done = React.useSyncExternalStore(subscribe, () => doneUsers.has(user.id));
  const [open, setOpen] = React.useState(false);
  const started = React.useRef(false);
  const dialog = React.useRef(null);

  // Wait for a relevant conversation to be open, then show once.
  React.useEffect(() => {
    if (done || started.current) return undefined;
    const timer = setInterval(() => {
      if (!started.current && isRelevant()) {
        started.current = true;
        clearInterval(timer);
        setTimeout(() => setOpen(true), 450);
      }
    }, 300);
    return () => clearInterval(timer);
  }, [done, user.id]);

  const close = React.useCallback(() => { setOpen(false); markDone(user.id); }, [user.id]);

  React.useEffect(() => {
    if (!open) return undefined;
    dialog.current?.querySelector('button')?.focus();
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  if (!open) return null;
  return (
    <div className="cm" role="presentation">
      <div ref={dialog} className="cm__dialog" role="dialog" aria-modal="true" aria-labelledby="cm-title">
        <PlayOnce />
        <div className="cm__content">
          <div className="cm__text">
            <h2 id="cm-title" className="cm__title">Notes and activity now appear in the conversation view</h2>
            <p className="cm__body">No more switching to the right panel. Every note and activity sits between the messages now.</p>
          </div>
          <Button variant="primary" size="xs" onClick={close}>Got it</Button>
        </div>
      </div>
    </div>
  );
}

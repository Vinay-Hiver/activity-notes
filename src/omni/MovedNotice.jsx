import React from 'react';
import { Button } from '../components/Button';
import { useCurrentUser } from './CurrentUser';
import './MovedNotice.css';

/**
 * migration-1: the body of the Activity & Notes section. It says where they went, with "Show me" (plays the short
 * highlight tour, see MovedTour) and "Dismiss" (removes the section for this user; in memory, so a reload brings it back).
 */
const dismissed = new Set();
const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const dismiss = (userId) => { dismissed.add(userId); listeners.forEach((fn) => fn()); };

export const MOVED_TOUR_EVENT = 'moved-notice:show-me';

/** True once this user has dismissed the section. */
export function useMovedDismissed() {
  const { user } = useCurrentUser();
  return React.useSyncExternalStore(subscribe, () => dismissed.has(user.id));
}

export function MovedNotice() {
  const { user } = useCurrentUser();
  return (
    <div className="mn-notice">
      <p>Notes and activity have moved to the conversation view</p>
      <div className="mn-notice__actions">
        <Button variant="primary" size="xs" onClick={() => window.dispatchEvent(new Event(MOVED_TOUR_EVENT))}>Show me</Button>
        <Button variant="ghost" size="xs" onClick={() => dismiss(user.id)}>Dismiss</Button>
      </div>
    </div>
  );
}

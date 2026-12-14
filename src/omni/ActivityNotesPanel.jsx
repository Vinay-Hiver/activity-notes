import { createContext, useContext } from 'react';

/**
 * Turns on the Activity & Notes section in the right panel (Email, Slack and Voice) for a migration page. Off by default, so the home page is unchanged.
 * `mode` is 'redirect' (migration-1: the section tells you it moved) or 'announce' (migration-2: the conversation view is highlighted once).
 */
const ActivityNotesPanelContext = createContext(false);

export const ActivityNotesPanelProvider = ({ mode = 'redirect', children }) => (
  <ActivityNotesPanelContext.Provider value={mode}>{children}</ActivityNotesPanelContext.Provider>
);

/** false, 'redirect' or 'announce'. */
export const useActivityNotesPanel = () => useContext(ActivityNotesPanelContext);

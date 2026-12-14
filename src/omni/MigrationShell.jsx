import React from 'react';
import { Button } from '../components/Button';
import { Dropdown } from '../components/Dropdown';
import { Popover } from '../components/Popover';
import { Icon } from '../icons/Icon';
import { RESTART_SPOTLIGHT_EVENT } from './ConversationSpotlight';
import { HIDE_ACTIVITY, HIDE_NOTES, useThreadView } from './ThreadView';
import './MigrationShell.css';

// The four cases to try. Each one is "Hide notes" and "Hide activity" set a certain way, so every channel's thread
// follows it, and the ⋮ menu's Hide items and this switch always agree.
const CASES = [
  { value: 'both', label: 'Notes + Activity', hideNotes: false, hideActivity: false },
  { value: 'activity', label: 'Activity only', hideNotes: true, hideActivity: false },
  { value: 'notes', label: 'Notes only', hideNotes: false, hideActivity: true },
  { value: 'none', label: 'No Notes and Activity', hideNotes: true, hideActivity: true },
];

/** The migration pages' frame: the app, with the "conversation content" switch floating over its bottom right corner. */
export function MigrationShell({ children, restart = false }) {
  const view = useThreadView();
  const ref = React.useRef(null);
  const [open, setOpen] = React.useState(false);
  const current = CASES.find((c) => c.hideNotes === view.hideNotes && c.hideActivity === view.hideActivity) ?? CASES[0];

  const choose = (value) => {
    const next = CASES.find((c) => c.value === value);
    if (!next) return;
    if (next.hideNotes !== view.hideNotes) view.toggle(HIDE_NOTES.value);
    if (next.hideActivity !== view.hideActivity) view.toggle(HIDE_ACTIVITY.value);
    setOpen(false);
  };

  return (
    <>
      {children}
      <div className="mg-shell__float">
        <span>Conversation has</span>
        <button ref={ref} type="button" className={`mg-shell__trigger${open ? ' is-open' : ''}`} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {current.label}
          <Icon name="chevrondown" size={16} />
        </button>
        <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} placement="bottom-end">
          <Dropdown options={CASES.map(({ value, label }) => ({ value, label }))} value={current.value} onChange={choose} />
        </Popover>
        {restart && <Button variant="secondary" size="xs" iconLeft={<Icon name="refresh" size={16} />} onClick={() => window.dispatchEvent(new Event(RESTART_SPOTLIGHT_EVENT))}>Restart</Button>}
      </div>
    </>
  );
}

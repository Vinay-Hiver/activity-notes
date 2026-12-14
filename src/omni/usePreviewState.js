import { useEffect, useState } from 'react';

// Preview states for Proto: ?state=<id> picks a fixed view. Read on load and
// on every popstate, so switching states never reloads or remounts the app.
export const PREVIEW_STATES = ['default', 'error'];

const readState = () => {
  const value = new URLSearchParams(window.location.search).get('state');
  return PREVIEW_STATES.includes(value) ? value : 'default';
};

export function usePreviewState() {
  const [state, setState] = useState(readState);
  useEffect(() => {
    const onPop = () => setState(readState());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return state;
}

// Returns to the default view the same way Proto switches states.
export function clearPreviewState() {
  const url = new URL(window.location.href);
  url.searchParams.delete('state');
  window.history.replaceState(window.history.state, '', url);
  window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
}

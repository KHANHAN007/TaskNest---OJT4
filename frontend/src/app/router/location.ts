// Native links navigate normally; these events also cover history traversal
// and documents restored from the browser's back/forward cache.
export function subscribeToLocation(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener('pageshow', onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('pageshow', onChange);
  };
}

export function getPathname() {
  return window.location.pathname;
}

// Internal navigation keeps the app shell and preview timer mounted.
export function navigateTo(path: string | URL, state: Record<string, unknown> | null = null) {
  window.history.pushState(state, '', path);
  window.dispatchEvent(new Event('popstate'));
  window.scrollTo(0, 0);
}

export function replaceTo(path: string, state: Record<string, unknown> | null = null) {
  window.history.replaceState(state, '', path);
  window.dispatchEvent(new Event('popstate'));
  window.scrollTo(0, 0);
}

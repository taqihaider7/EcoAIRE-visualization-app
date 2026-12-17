import { useCallback, useEffect, useState } from 'react';
import { buildHash, parseHash, type RouteState } from './router';

/** Read the initial route from the URL hash (safe for non-browser environments). */
function readRoute(): RouteState {
  if (typeof window === 'undefined') return { tab: 'overview' };
  return parseHash(window.location.hash);
}

export function useHashRoute() {
  const [route, setRoute] = useState<RouteState>(readRoute);

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((next: RouteState, opts?: { replace?: boolean }) => {
    const hash = buildHash(next);
    if (window.location.hash === hash) {
      setRoute(parseHash(hash));
      return;
    }
    if (opts?.replace) {
      const url = `${window.location.pathname}${window.location.search}${hash}`;
      window.history.replaceState(null, '', url);
      setRoute(parseHash(hash));
    } else {
      window.location.hash = hash;
    }
  }, []);

  return { route, navigate };
}

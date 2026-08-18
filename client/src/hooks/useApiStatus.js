import { useCallback, useEffect, useState } from 'react';
import { fetchHealth, fetchMeta } from '../api/health.api.js';

const LOADING = { status: 'loading', health: null, meta: null, error: null };

/**
 * Phase 0 wiring check: proves the browser can reach Express and that Express
 * can reach MongoDB. Phase 1 replaces this on the home page with real content.
 */
export default function useApiStatus() {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [health, meta] = await Promise.all([fetchHealth(), fetchMeta()]);
        if (!cancelled) setState({ status: 'ready', health, meta, error: null });
      } catch (error) {
        if (!cancelled) setState({ status: 'error', health: null, meta: null, error });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState(LOADING);
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, reload };
}

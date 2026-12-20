'use client';

import { useMemo, useSyncExternalStore } from 'react';

export function useMediaQuery(query: string, serverMatches = false): boolean {
  const { subscribe, getSnapshot } = useMemo(() => {
    return {
      subscribe(onChange: () => void) {
        const mediaQuery = globalThis.matchMedia?.(query);
        mediaQuery?.addEventListener('change', onChange);

        return () => {
          mediaQuery?.removeEventListener('change', onChange);
        };
      },

      getSnapshot() {
        return globalThis.matchMedia?.(query).matches ?? serverMatches;
      },
    };
  }, [query, serverMatches]);

  return useSyncExternalStore(subscribe, getSnapshot, () => serverMatches);
}

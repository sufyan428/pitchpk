'use client';

import { useSyncExternalStore } from 'react';

/** No external source to watch: the value only flips at hydration. */
const subscribe = () => () => {};

/**
 * `false` during server rendering and the hydration pass, `true` afterwards.
 *
 * Portals need a real `document`, so components that render into one must wait
 * for hydration. `useSyncExternalStore` expresses that with a distinct server
 * snapshot instead of a `setState` inside an effect, which would queue an extra
 * render pass on every mount.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

import { useSyncExternalStore } from 'react';

// Statically generated pages do not have the browser's query parameters.
// React uses the same server snapshot during SSR and initial hydration.
const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useHydrated() {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

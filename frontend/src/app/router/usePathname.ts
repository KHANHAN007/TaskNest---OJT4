import { useSyncExternalStore } from 'react';
import { getPathname, subscribeToLocation } from './location';

export function usePathname() {
  return useSyncExternalStore(subscribeToLocation, getPathname);
}

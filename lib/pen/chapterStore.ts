import { useSyncExternalStore } from 'react';

/** Tiny external store so only components that show chapter text re-render when the active chapter changes. */
type Listener = () => void;
let current = -1;
const listeners = new Set<Listener>();

export const chapterStore = {
  get: () => current,
  set(next: number) {
    if (next === current) return;
    current = next;
    listeners.forEach((l) => l());
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useChapter(): number {
  return useSyncExternalStore(chapterStore.subscribe, chapterStore.get, () => -1);
}

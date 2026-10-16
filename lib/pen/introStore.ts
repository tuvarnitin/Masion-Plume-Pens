import { useSyncExternalStore } from 'react';

/** True once the intro has finished or been skipped. Hero copy waits for it before its entrance animation. */
let done = false;
const subs = new Set<() => void>();

export const introStore = {
  get: () => done,
  finish() {
    if (done) return;
    done = true;
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
};

export const useIntroDone = () => useSyncExternalStore(introStore.subscribe, introStore.get, () => false);

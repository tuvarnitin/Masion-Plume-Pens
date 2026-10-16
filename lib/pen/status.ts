import { useSyncExternalStore } from 'react';

export type SceneStatus = 'loading' | 'ready' | 'error' | 'nowebgl';
let s: SceneStatus = 'loading';
const ls = new Set<() => void>();
export const sceneStatus = {
  get: () => s,
  set(n: SceneStatus) { if (n !== s) { s = n; ls.forEach((l) => l()); } },
  subscribe(l: () => void) { ls.add(l); return () => { ls.delete(l); }; },
};
export const useSceneStatus = () => useSyncExternalStore(sceneStatus.subscribe, sceneStatus.get, () => 'loading' as SceneStatus);

/** True when a WebGL context can actually be created. */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

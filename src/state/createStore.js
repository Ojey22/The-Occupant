import { useSyncExternalStore } from 'react';

/**
 * A minimal external store (no dependency needed).
 * State is a flat map of named UI "slices". Engine code patches slices from
 * outside React; components subscribe to just the slice they render, so a
 * caption change never re-renders the inventory.
 */
export function createStore(initial) {
  let state = initial;
  const listeners = new Set();

  const getState = () => state;
  const subscribe = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  };

  /** Merge `partial` (object, or fn(prevSlice) -> object) into slice `key`. */
  const patch = (key, partial) => {
    const prev = state[key];
    const next = typeof partial === 'function' ? partial(prev) : partial;
    state = { ...state, [key]: { ...prev, ...next } };
    listeners.forEach((fn) => fn());
  };

  return { getState, subscribe, patch };
}

export function useStore(store, selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
}

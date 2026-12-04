import { createContext, useContext } from 'react';
import { useStore } from '../state/createStore.js';

const EngineContext = createContext(null);

export const EngineProvider = EngineContext.Provider;

/** The engine (see createEngine.js). */
export function useEngine() {
  const engine = useContext(EngineContext);
  if (!engine) throw new Error('useEngine() must be used inside <EngineProvider>.');
  return engine;
}

/** Subscribe to one UI slice: `const cap = useUI((s) => s.cap)`. */
export function useUI(selector) {
  return useStore(useEngine().ui, selector);
}

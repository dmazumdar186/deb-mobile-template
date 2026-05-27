/**
 * AppContext - global React state with AsyncStorage persistence.
 *
 * Phase 1 stub. Per-app schema is filled in by the Phase 1 directive at
 * bootstrap time. Keep this minimal: a state bag + a setter + load/persist
 * hooks. Anything app-specific (auth, settings, feature flags) layers on top.
 *
 * Pattern:
 *   <AppProvider><RootNav /></AppProvider>
 *   const { state, setState } = useApp();
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const STORAGE_KEY = '@app:state:v1';

// Per-app types replace this in Phase 1.
export type AppState = Record<string, unknown>;

export interface AppContextValue {
  state: AppState;
  setState: (next: AppState | ((prev: AppState) => AppState)) => void;
  ready: boolean;
}

const defaultValue: AppContextValue = {
  state: {},
  setState: () => undefined,
  ready: false,
};

export const AppContext = createContext<AppContextValue>(defaultValue);

export interface AppProviderProps {
  initialState?: AppState;
  children: React.ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({
  initialState = {},
  children,
}) => {
  const [state, setStateInternal] = useState<AppState>(initialState);
  const [ready, setReady] = useState(false);

  // Load persisted state once on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!cancelled && raw) {
          const parsed = JSON.parse(raw) as AppState;
          setStateInternal((prev) => ({ ...prev, ...parsed }));
        }
      } catch (err) {
        // Storage may be unavailable on first launch or after wipe.
        // Logging only - app should still run on default state.
        console.warn('[AppContext] failed to load persisted state', err);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist on every state change once ready.
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((err) => {
      console.warn('[AppContext] failed to persist state', err);
    });
  }, [state, ready]);

  const setState = useCallback(
    (next: AppState | ((prev: AppState) => AppState)) => {
      setStateInternal((prev) =>
        typeof next === 'function'
          ? (next as (prev: AppState) => AppState)(prev)
          : { ...prev, ...next },
      );
    },
    [],
  );

  const value = useMemo<AppContextValue>(
    () => ({ state, setState, ready }),
    [state, setState, ready],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>');
  }
  return ctx;
};

"use client";

import { useSyncExternalStore } from "react";
import { useAppSelector, type RootState } from ".";

const noop = () => () => {};
/** false during server render and hydration, true after. */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * Read saved (localStorage) state. Returns `fallback` on the server, during hydration and
 * until the store has loaded saved data, so the first client render always matches the
 * server HTML, even for parts of the page that hydrate late.
 */
export function useSaved<T>(selector: (s: RootState) => T, fallback: T): T {
  const hydrated = useHydrated();
  const ready = useAppSelector((s) => s.persist.ready);
  const value = useAppSelector(selector);
  return hydrated && ready ? value : fallback;
}

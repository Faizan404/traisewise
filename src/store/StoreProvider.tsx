"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from ".";
import { hydrated, loadSaved } from "./persistence";

/** One store per browser tab, created on first render (see RTK's Next.js guide). */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);
  useEffect(() => {
    store.dispatch(hydrated(loadSaved()));
  }, [store]);
  return <Provider store={store}>{children}</Provider>;
}

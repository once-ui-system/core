"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/**
 * One floating panel at a time: opening one closes every other, except the
 * ones it sits in (a date field's calendar stays open under its month list).
 *
 * A click outside can't do this alone. Dropdown ignores clicks on another
 * dropdown's trigger, since that trigger may sit in its own panel, and a panel
 * opened through its `open` prop (DateInput, Select, ColorInput) never runs
 * Dropdown's own open handler.
 *
 * Panels are portalled, so the DOM doesn't say which holds which. Context does.
 */
const PanelPathContext = createContext<readonly symbol[]>([]);

/** Give a panel's content the `path` from `useOnlyOpenPanel`. */
export const PanelPathProvider = PanelPathContext.Provider;

const openPanels = new Map<symbol, () => void>();

/** Registers a panel while it is open; `close` runs once another takes over. */
export const useOnlyOpenPanel = (isOpen: boolean, close: () => void) => {
  const outer = useContext(PanelPathContext);
  const [own] = useState(() => Symbol("panel"));
  const path = useMemo(() => [...outer, own], [outer, own]);
  const closeRef = useRef(close);
  closeRef.current = close;

  const closeOthers = useCallback(() => {
    for (const [other, closeOther] of [...openPanels]) {
      if (!path.includes(other)) closeOther();
    }
  }, [path]);

  // A page may show several panels open from the start. Only one that opens
  // later closes the rest.
  const wasOpen = useRef(isOpen);
  useEffect(() => {
    if (isOpen && !wasOpen.current) closeOthers();
    wasOpen.current = isOpen;
    if (!isOpen) return;
    openPanels.set(own, () => closeRef.current());
    return () => {
      openPanels.delete(own);
    };
  }, [isOpen, own, closeOthers]);

  return { path, closeOthers };
};

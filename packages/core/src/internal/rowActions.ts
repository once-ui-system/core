"use client";

import { type ReactNode, type RefObject, useCallback, useEffect, useRef } from "react";
import { useControllableState } from "./useControllableState.js";

/** The words of a row's "…" button, its Rename option and its name field. */
export interface RowActionLabels {
  /** The "…" button's name. */
  menu: (row?: string) => string;
  /** The option that starts renaming. */
  rename: string;
  /** The name field's name. */
  field: (row?: string) => string;
}

export const DEFAULT_ROW_ACTION_LABELS: RowActionLabels = {
  menu: (row) => (row ? `More actions for ${row}` : "More actions"),
  rename: "Rename",
  field: (row) => (row ? `Rename ${row}` : "Rename"),
};

/** Whether an event came from a row's menu, its button or its name field rather than the row itself. */
export function fromRowActions(event: { target: EventTarget | null; currentTarget: EventTarget }) {
  const target = event.target;
  if (!(target instanceof Element)) return false;
  // An open menu is drawn in the page's body: inside the row for React only.
  if (!(event.currentTarget as Element).contains(target)) return true;
  return target.closest("[data-row-actions], [data-row-rename]") !== null;
}

/** The menu key, or Shift+F10 on a keyboard without one. */
export const isMenuKey = (event: { key: string; shiftKey: boolean }) =>
  event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey);

/** Whether there is anything to put in a row's menu. */
export const hasMenu = (menu: ReactNode) => menu !== undefined && menu !== null && menu !== false;

/** The edit state of one nav row, and focus back on it afterwards. */
export function useRowRename({
  rowRef,
  onRename,
  renaming: value,
  onRenamingChange,
}: {
  rowRef: RefObject<HTMLElement | null>;
  onRename?: (name: string) => void;
  renaming?: boolean;
  onRenamingChange?: (renaming: boolean) => void;
}) {
  const [state, setRenaming] = useControllableState({
    value,
    defaultValue: false,
    onChange: onRenamingChange,
  });
  const renaming = state && onRename !== undefined;
  const refocus = useRef(false);
  useEffect(() => {
    if (renaming || !refocus.current) return;
    refocus.current = false;
    rowRef.current?.focus();
  }, [renaming, rowRef]);

  const start = useCallback(() => setRenaming(true), [setRenaming]);
  const done = (next: string | null, byKeyboard: boolean) => {
    refocus.current = byKeyboard;
    if (next !== null) onRename?.(next);
    setRenaming(false);
  };
  return { renaming, start, done };
}

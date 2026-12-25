"use client";

import { useEffect, useRef } from "react";
import classNames from "../utils/cx.js";
import { useLabels } from "./localeLabels.js";
import styles from "./RowActions.module.scss";
import { DEFAULT_ROW_ACTION_LABELS } from "./rowActions.js";

interface RenameFieldProps {
  /** The name as it is. */
  value: string;
  /** Select the name without its extension, as file managers do. */
  keepExtension?: boolean;
  /**
   * The edit is over. `next` is the new name, or null when it was cancelled,
   * emptied or left as it was. `byKeyboard` says focus should go back to the row.
   */
  onDone: (next: string | null, byKeyboard: boolean) => void;
  className?: string;
}

/**
 * A row's name as a text field. Enter saves, Escape cancels, and clicking
 * elsewhere saves.
 */
export const RenameField = ({ value, keepExtension, onDone, className }: RenameFieldProps) => {
  const labels = useLabels("rowActions", DEFAULT_ROW_ACTION_LABELS);
  const ref = useRef<HTMLInputElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: selects once, as the field opens
  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.focus();
    const dot = keepExtension ? value.lastIndexOf(".") : -1;
    input.setSelectionRange(0, dot > 0 ? dot : value.length);
  }, []);

  const finish = (save: boolean, byKeyboard: boolean) => {
    const next = ref.current?.value.trim();
    onDone(save && next && next !== value ? next : null, byKeyboard);
  };

  return (
    <input
      ref={ref}
      type="text"
      defaultValue={value}
      aria-label={labels.field(value)}
      autoComplete="off"
      spellCheck={false}
      data-row-rename=""
      className={classNames(styles.field, className)}
      onKeyDown={(event) => {
        // The keys are the field's: a tree, a Sortable or a drawer around it
        // must not act on them.
        event.stopPropagation();
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter" || event.key === "Escape") {
          event.preventDefault();
          finish(event.key === "Enter", true);
        }
      }}
      onBlur={(event) => {
        // The window lost focus, not the field: keep editing.
        if (document.activeElement === event.currentTarget) return;
        finish(true, false);
      }}
    />
  );
};

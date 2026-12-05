"use client";

import { useCallback, useEffect, useState } from "react";

export interface UseSettingsDialogOptions {
  /** The query parameter that holds the open section. Default `"settings"`. */
  param?: string;
}

export interface SettingsDialogState {
  open: boolean;
  /** The section in the URL, or `undefined` when it names none. */
  value: string | undefined;
  /** Opens the dialog, on a section when one is named. */
  openSettings: (value?: string) => void;
  close: () => void;
  /** Spread on `SettingsDialog`: `open`, `onClose`, `value`, `onValueChange`. */
  dialogProps: {
    open: boolean;
    onClose: () => void;
    value: string | undefined;
    onValueChange: (value: string) => void;
  };
}

function readUrl(param: string): { open: boolean; value: string | undefined } {
  if (typeof window === "undefined") return { open: false, value: undefined };
  const params = new URLSearchParams(window.location.search);
  if (!params.has(param)) return { open: false, value: undefined };
  return { open: true, value: params.get(param) || undefined };
}

function writeUrl(param: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value === null) url.searchParams.delete(param);
  else url.searchParams.set(param, value);
  // replaceState: switching sections or closing adds no history entries, and
  // Next.js keeps its router in step with it.
  window.history.replaceState(window.history.state, "", url);
}

/**
 * Keeps `SettingsDialog` in the URL, so a link or an agent can open it on a
 * section: `?settings=billing` opens Billing, `?settings` opens the dialog on
 * its list. Closing removes the parameter. Works with any router: it reads
 * `location` and writes with `history.replaceState`.
 *
 * ```tsx
 * const settings = useSettingsDialog();
 * <Button onClick={() => settings.openSettings("billing")}>Billing</Button>
 * <SettingsDialog {...settings.dialogProps} sections={sections} />
 * ```
 */
export function useSettingsDialog({
  param = "settings",
}: UseSettingsDialogOptions = {}): SettingsDialogState {
  const [state, setState] = useState<{ open: boolean; value: string | undefined }>({
    open: false,
    value: undefined,
  });

  useEffect(() => {
    const sync = () => setState(readUrl(param));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [param]);

  const openSettings = useCallback(
    (value?: string) => {
      setState({ open: true, value });
      writeUrl(param, value ?? "");
    },
    [param],
  );

  const close = useCallback(() => {
    setState({ open: false, value: undefined });
    writeUrl(param, null);
  }, [param]);

  const onValueChange = useCallback(
    (value: string) => {
      setState({ open: true, value });
      writeUrl(param, value);
    },
    [param],
  );

  return {
    open: state.open,
    value: state.value,
    openSettings,
    close,
    dialogProps: { open: state.open, onClose: close, value: state.value, onValueChange },
  };
}

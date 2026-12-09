"use client";

import type { ReactNode } from "react";
import { useContext, useMemo } from "react";
import { mergeLabels } from "../internal/labels.js";
import { type LocaleLabels, LocaleLabelsContext } from "../internal/localeLabels.js";

interface LabelsProviderProps {
  /**
   * Words per component, keyed by component: a locale pack such as
   * `hu` from `@once-ui-system/core/locales/hu`, your own object, or a pack
   * with your changes spread over it. Anything left out keeps the English
   * default, or what a LabelsProvider further up gave.
   */
  labels: LocaleLabels;
  children?: ReactNode;
}

/**
 * Gives every component below it its words in one language: the names of
 * buttons, the screen-reader announcements and the visible labels that the
 * components otherwise write in English. A component's own `labels` prop
 * still wins over it. Providers nest: an inner one changes only what it names.
 *
 * Text direction is the page's: set `dir="rtl"` on `<html>` (or on any
 * element) for Arabic, Hebrew or Persian.
 */
function LabelsProvider({ labels, children }: LabelsProviderProps) {
  const parent = useContext(LocaleLabelsContext);
  const merged = useMemo(() => mergeLabels(parent, labels), [parent, labels]);
  return <LocaleLabelsContext.Provider value={merged}>{children}</LocaleLabelsContext.Provider>;
}

LabelsProvider.displayName = "LabelsProvider";

export type { LabelsProviderProps, LocaleLabels };
export { LabelsProvider };

import { type ReactNode, useContext, useMemo } from "react";
import { mergeLabels } from "../labels/mergeLabels";
import { type LocaleLabels, LocaleLabelsContext } from "../labels/useLabels";

export interface LabelsProviderProps {
  /**
   * Words per component, keyed by component: a locale pack such as `hu` from
   * `@once-ui-system/native/locales/hu`, your own object, or a pack with your
   * changes spread over it. Anything left out keeps the English default, or
   * what a LabelsProvider further up gave.
   */
  labels: LocaleLabels;
  children?: ReactNode;
}

/**
 * Core's `LabelsProvider`: gives every component below it its words in one
 * language, both the visible ones and those a screen reader hears. A
 * component's own `labels` (or `placeholder`, `aria-label` and the like)
 * still wins over it. Providers nest: an inner one changes only what it names.
 */
export function LabelsProvider({ labels, children }: LabelsProviderProps) {
  const parent = useContext(LocaleLabelsContext);
  const merged = useMemo(() => mergeLabels(parent, labels), [parent, labels]);
  return <LocaleLabelsContext.Provider value={merged}>{children}</LocaleLabelsContext.Provider>;
}

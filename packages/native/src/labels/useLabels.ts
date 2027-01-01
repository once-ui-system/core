import { createContext, useContext, useMemo } from "react";
import type { ColorPickerLabels } from "../components/ColorPicker";
import type { ComboboxLabels } from "../components/Combobox";
import type { ConfirmButtonLabels } from "../components/ConfirmButton";
import type { DatePickerLabels } from "../components/DatePicker";
import type { EmojiPickerLabels } from "../components/EmojiPicker";
import type { InfiniteScrollLabels } from "../components/InfiniteScroll";
import type { NotificationPanelLabels } from "../components/NotificationPanel";
import type { OTPInputLabels } from "../components/OTPInput";
import type { PaginationLabels } from "../components/Pagination";
import type { PhotoViewerLabels } from "../components/PhotoViewer";
import type { RowActionLabels } from "../components/RowActions";
import type { SelectLabels } from "../components/Select";
import type { SortableLabels } from "../components/Sortable";
import type { TagInputLabels } from "../components/TagInput";
import type { ThemeSwitcherLabels } from "../components/ThemeSwitcher";
import type { WorkspaceSwitcherLabels } from "../components/WorkspaceSwitcher";
import { mergeLabels } from "./mergeLabels";
import { type ComponentWords, WORDS } from "./words";

/** Words at any depth, any of them left out. */
type Some<T> = {
  [K in keyof T]?: T[K] extends string | ((...args: never[]) => string) ? T[K] : Some<T[K]>;
};

export interface TableLabels {
  /** The search field's placeholder. */
  search: string;
  /** Shown when no row matches. */
  noResults: string;
  /** What a sortable header's tap does, for a screen reader. */
  sort: string;
}

/**
 * Every component's words, keyed by component as in core's `LocaleLabels`:
 * what a `LabelsProvider` gives the components below it, and what a locale
 * pack (`@once-ui-system/native/locales/hu`) holds. Anything left out keeps
 * the English default.
 */
export type LocaleLabels = Some<ComponentWords> & {
  colorPicker?: ColorPickerLabels;
  combobox?: ComboboxLabels;
  confirmButton?: Partial<ConfirmButtonLabels>;
  datePicker?: DatePickerLabels;
  emojiPicker?: Some<EmojiPickerLabels>;
  infiniteScroll?: Partial<InfiniteScrollLabels>;
  /** NotificationPanel and NotificationRow. */
  notificationPanel?: Partial<NotificationPanelLabels>;
  otpInput?: OTPInputLabels;
  /** Pagination, and the pager a Table draws. */
  pagination?: Partial<PaginationLabels>;
  photoViewer?: PhotoViewerLabels;
  /** The "…" menu and the rename field of NavItem and NavGroup rows. */
  rowActions?: Partial<RowActionLabels>;
  select?: SelectLabels;
  sortable?: Partial<SortableLabels>;
  table?: Partial<TableLabels>;
  tagInput?: TagInputLabels;
  themeSwitcher?: ThemeSwitcherLabels;
  workspaceSwitcher?: WorkspaceSwitcherLabels;
};

export const LocaleLabelsContext = createContext<LocaleLabels>({});

/**
 * A component's words: its own `labels` prop over what the closest
 * `LabelsProvider` gives for `component`, over the English `defaults`.
 */
export function useLabels<L extends object>(
  component: keyof LocaleLabels,
  defaults: L,
  own?: object,
): L {
  const fromProvider = useContext(LocaleLabelsContext)[component];
  return useMemo(
    () => mergeLabels(mergeLabels(defaults, fromProvider), own),
    [defaults, fromProvider, own],
  );
}

/** The words of a component without a `labels` prop. */
export const useWords = <K extends keyof ComponentWords>(component: K): ComponentWords[K] =>
  useLabels<ComponentWords[K]>(component, WORDS[component]);

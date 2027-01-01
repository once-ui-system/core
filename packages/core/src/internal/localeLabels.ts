"use client";

import { createContext, useContext, useMemo } from "react";
import type { AnnunciatorLabels } from "../components/Annunciator.js";
import type { ColorInputLabels } from "../components/ColorInput.js";
import type { ColorPickerLabels } from "../components/ColorPicker.js";
import type { ComboboxLabels } from "../components/Combobox.js";
import type { ConfirmButtonLabels } from "../components/ConfirmButton.js";
import type { DatePickerLabels } from "../components/DatePicker.js";
import type { InfiniteScrollLabels } from "../components/InfiniteScroll.js";
import type { OTPInputLabels } from "../components/OTPInput.js";
import type { PaginationLabels } from "../components/Pagination.js";
import type { PhotoViewerLabels } from "../components/PhotoViewer.js";
import type { QuoteShareLabels } from "../components/QuoteShare.js";
import type { SchematicLabels } from "../components/Schematic.js";
import type { ScrollerLabels } from "../components/Scroller.js";
import type { SelectLabels } from "../components/Select.js";
import type { TableLabels } from "../components/Table.js";
import type { TagInputLabels } from "../components/TagInput.js";
import type { ThemeSwitcherLabels } from "../components/ThemeSwitcher.js";
import type { WorkspaceSwitcherLabels } from "../components/WorkspaceSwitcher.js";
import type { CalendarLabels } from "../modules/calendar/Calendar.js";
import type { CanvasLabels } from "../modules/canvas/Canvas.js";
import type { TransformHandlesLabels } from "../modules/canvas/TransformHandles.js";
import type { MediaLibraryLabels } from "../modules/media/MediaLibrary.js";
import type { MediaPickerLabels } from "../modules/media/MediaPicker.js";
import type { KbarLabels } from "../modules/navigation/Kbar.js";
import type { RichTextEditorLabels } from "../modules/richtext/types.js";
import type { SoundSettingsLabels } from "../modules/sounds/SoundSettings.js";
import type { WorkspacePanelLabels } from "../modules/workspace/WorkspacePanel.js";
import { mergeLabels } from "./labels.js";
import type { RowActionLabels } from "./rowActions.js";
import type { SortableLabels } from "./sortable.js";

/**
 * Every component's words, keyed by component: what a `LabelsProvider`
 * gives the components below it, and what a locale pack
 * (`@once-ui-system/core/locales/hu`) holds. Each key takes the same shape
 * as that component's own `labels` prop, and anything left out keeps the
 * English default.
 */
export interface LocaleLabels {
  /** Annunciator and AlarmList. */
  alarms?: AnnunciatorLabels;
  calendar?: Partial<CalendarLabels>;
  canvas?: Partial<CanvasLabels>;
  colorInput?: ColorInputLabels;
  colorPicker?: ColorPickerLabels;
  combobox?: ComboboxLabels;
  confirmButton?: Partial<ConfirmButtonLabels>;
  /** DatePicker, and DateInput and DateRangeInput through it. */
  datePicker?: DatePickerLabels;
  infiniteScroll?: Partial<InfiniteScrollLabels>;
  kbar?: KbarLabels;
  /** Written out, not imported: the map's module reaches maplibre-gl, an optional peer. */
  map?: { map?: string; zoomIn?: string; zoomOut?: string; unavailable?: string };
  mediaLibrary?: Partial<MediaLibraryLabels>;
  mediaPicker?: Partial<MediaPickerLabels>;
  otpInput?: OTPInputLabels;
  /** Pagination, and the pager a Table draws. */
  pagination?: Partial<PaginationLabels>;
  photoViewer?: PhotoViewerLabels;
  quoteShare?: QuoteShareLabels;
  richTextEditor?: Partial<RichTextEditorLabels>;
  /** The "…" menu and the rename field of NavItem, NavGroup and FileTree rows. */
  rowActions?: Partial<RowActionLabels>;
  /** Written out, as `map`: the scene's module reaches three, an optional peer. */
  scene?: { scene?: string; unavailable?: string };
  schematic?: Partial<SchematicLabels>;
  scroller?: ScrollerLabels;
  select?: SelectLabels;
  sidebar?: { resize?: string; menu?: string };
  sidebarTrigger?: { collapse?: string; expand?: string; menu?: string };
  sortable?: Partial<SortableLabels>;
  soundSettings?: Partial<SoundSettingsLabels>;
  /** Table's own words; its pager reads `pagination` for any it leaves out. */
  table?: Partial<TableLabels>;
  tagInput?: TagInputLabels;
  themeSwitcher?: ThemeSwitcherLabels;
  transformHandles?: Partial<TransformHandlesLabels>;
  workspacePanel?: Partial<WorkspacePanelLabels>;
  workspaceSwitcher?: WorkspaceSwitcherLabels;
}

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

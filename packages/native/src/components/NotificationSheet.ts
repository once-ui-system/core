import { createContext, useContext } from "react";

/** What a NotificationBell tells the panel and the rows it opens. */
export interface NotificationSheet {
  close: () => void;
  /** The most the panel's list may take of the screen, in points. */
  maxHeight: number;
}

export const NotificationSheetContext = createContext<NotificationSheet | null>(null);

/** The bell's sheet around this panel or row, or `null` on a screen of its own. */
export const useNotificationSheet = (): NotificationSheet | null =>
  useContext(NotificationSheetContext);

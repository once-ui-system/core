"use client";

import type { ReactNode } from "react";
import type { IconName } from "../icons.js";
import { Button } from "./Button.js";
import { Column } from "./Column.js";
import { Feedback } from "./Feedback.js";
import { Icon } from "./Icon.js";
import {
  NOTIFICATION_ROW_LABELS,
  NotificationRow,
  type NotificationRowLabels,
  type NotificationRowProps,
} from "./NotificationRow.js";
import { Row } from "./Row.js";
import { Skeleton } from "./Skeleton.js";
import { Text } from "./Text.js";

export interface NotificationEntry extends Omit<NotificationRowProps, "divided" | "labels"> {
  id: string;
  /** When it came (ISO), for the day it is grouped under. */
  date: string;
}

export interface NotificationPanelLabels extends NotificationRowLabels {
  /** The default header's title. Default "Notifications". */
  title: string;
  /** The default header's button. Default "Mark all as read". */
  markAllRead: string;
  /** The default footer's button. Default "View all". */
  viewAll: string;
  retry: string;
  today: string;
  yesterday: string;
  thisWeek: string;
  earlier: string;
  /** The empty state's title. Default "You're all caught up". */
  empty: string;
}

export const NOTIFICATION_PANEL_LABELS: NotificationPanelLabels = {
  ...NOTIFICATION_ROW_LABELS,
  title: "Notifications",
  markAllRead: "Mark all as read",
  viewAll: "View all",
  retry: "Retry",
  today: "Today",
  yesterday: "Yesterday",
  thisWeek: "This week",
  earlier: "Earlier",
  empty: "You're all caught up",
};

export interface NotificationPanelProps {
  /** Null while loading. */
  entries: NotificationEntry[] | null;
  /** Set when the list could not be read. */
  error?: string | null;
  onRetry?: () => void;
  /**
   * Above the list. Unset, the panel draws its own: the title, the unread
   * count and Mark all as read (when `onMarkAllRead` is given). `false` draws none.
   */
  header?: ReactNode | false;
  /** Unread count beside the default header's title. */
  unreadCount?: number;
  onMarkAllRead?: () => void;
  /** Below the list. Unset, View all when `viewAllHref` or `onViewAll` is given. */
  footer?: ReactNode;
  viewAllHref?: string;
  onViewAll?: () => void;
  /** How many placeholder rows show while loading. Default 3. */
  skeletonRows?: number;
  /** Cap on the list's height with its own scroll, for a menu. */
  maxHeight?: number | `${number}rem`;
  /** Group under Today, Yesterday, This week and Earlier. Default true. */
  grouped?: boolean;
  /** The empty state: `visual` (an app's mascot) takes the icon's place. */
  empty?: {
    icon?: IconName;
    visual?: ReactNode;
    title?: ReactNode;
  };
  labels?: Partial<NotificationPanelLabels>;
}

type Bucket = "today" | "yesterday" | "thisWeek" | "earlier";
const BUCKETS: Bucket[] = ["today", "yesterday", "thisWeek", "earlier"];

function bucketOf(iso: string, now: Date): Bucket {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const at = new Date(iso).getTime();
  if (at >= startOfToday) return "today";
  if (at >= startOfToday - 86_400_000) return "yesterday";
  if (at >= startOfToday - 6 * 86_400_000) return "thisWeek";
  return "earlier";
}

/**
 * A list of notifications on one surface, grouped by day, with its loading,
 * empty and error states, a header (title, unread count, Mark all as read)
 * and a footer (View all). Put it in a NotificationBell for the header's
 * menu, which a phone opens as a bottom sheet, or on a page of its own.
 */
export function NotificationPanel({
  entries,
  error,
  onRetry,
  header,
  unreadCount = 0,
  onMarkAllRead,
  footer,
  viewAllHref,
  onViewAll,
  skeletonRows = 3,
  maxHeight,
  grouped = true,
  empty,
  labels: labelsProp,
}: NotificationPanelProps) {
  const labels = { ...NOTIFICATION_PANEL_LABELS, ...labelsProp };
  const rowLabels = { archive: labels.archive, restore: labels.restore, unread: labels.unread };

  let content: ReactNode;
  if (error) {
    content = (
      <Column fillWidth padding="12">
        <Feedback tone="danger" description={error}>
          {onRetry && (
            <Button
              type="button"
              size="s"
              variant="secondary"
              label={labels.retry}
              onClick={onRetry}
            />
          )}
        </Feedback>
      </Column>
    );
  } else if (entries === null) {
    content = (
      <Column fillWidth aria-busy="true">
        {Array.from({ length: skeletonRows }, (_, i) => (
          <Row
            // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity
            key={i}
            fillWidth
            gap="12"
            paddingX="16"
            paddingY="12"
            borderTop={i > 0}
          >
            <Skeleton shape="circle" width="32" height="32" />
            <Column flex={1} gap="8">
              <Skeleton shape="line" width="12rem" height="12" />
              <Skeleton shape="line" width="8rem" height="8" />
            </Column>
          </Row>
        ))}
      </Column>
    );
  } else if (entries.length === 0) {
    content = (
      <Column fillWidth center gap="8" paddingX="24" paddingY="32">
        {empty?.visual ?? (
          <Icon name={empty?.icon ?? "bell"} size="m" onBackground="neutral-weak" />
        )}
        <Text textVariant="label-strong-m" align="center">
          {empty?.title ?? labels.empty}
        </Text>
      </Column>
    );
  } else if (!grouped) {
    content = (
      <Column fillWidth paddingY="4">
        {entries.map(({ id, date: _date, ...row }, i) => (
          <NotificationRow key={id} {...row} divided={i > 0} labels={rowLabels} />
        ))}
      </Column>
    );
  } else {
    const now = new Date();
    const groups = BUCKETS.map((bucket) => ({
      bucket,
      items: entries.filter((e) => bucketOf(e.date, now) === bucket),
    })).filter((g) => g.items.length > 0);
    content = (
      <Column fillWidth paddingBottom="4">
        {groups.map((g, gi) => (
          <Column key={g.bucket} fillWidth borderTop={gi > 0}>
            <Row paddingX="16" paddingTop="12" paddingBottom="4">
              <Text textVariant="label-default-xs" onBackground="neutral-weak">
                {labels[g.bucket]}
              </Text>
            </Row>
            {g.items.map(({ id, date: _date, ...row }, i) => (
              <NotificationRow key={id} {...row} divided={i > 0} labels={rowLabels} />
            ))}
          </Column>
        ))}
      </Column>
    );
  }

  const shownHeader =
    header === false
      ? null
      : (header ?? (
          <Row
            fillWidth
            horizontal="between"
            vertical="center"
            gap="8"
            paddingLeft="16"
            paddingRight="8"
            paddingY="8"
            borderBottom
          >
            <Row gap="8" vertical="center" minHeight="32">
              <Text textVariant="label-strong-m" onBackground="neutral-strong">
                {labels.title}
              </Text>
              {unreadCount > 0 && (
                <Row paddingX="8" radius="full" background="brand-alpha-medium">
                  <Text textVariant="label-strong-xs" onBackground="brand-strong">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Text>
                </Row>
              )}
            </Row>
            {onMarkAllRead && unreadCount > 0 && (
              <Button
                type="button"
                size="s"
                variant="tertiary"
                label={labels.markAllRead}
                onClick={onMarkAllRead}
              />
            )}
          </Row>
        ));

  const shownFooter =
    footer ??
    (viewAllHref || onViewAll ? (
      <Row fillWidth padding="8" borderTop>
        <Button
          fillWidth
          size="s"
          variant="secondary"
          label={labels.viewAll}
          href={viewAllHref}
          onClick={onViewAll}
        />
      </Row>
    ) : null);

  return (
    <Column fillWidth>
      {shownHeader}
      {maxHeight ? (
        <Column fillWidth maxHeight={maxHeight} overflowY="auto" scrollbar="minimal">
          {content}
        </Column>
      ) : (
        content
      )}
      {shownFooter}
    </Column>
  );
}

NotificationPanel.displayName = "NotificationPanel";

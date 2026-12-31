import type { ReactNode } from "react";
import { ScrollView } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Button } from "./Button";
import { Feedback } from "./Feedback";
import { Column, Row } from "./Flex";
import { Icon, type IconName } from "./Icon";
import { IconButton } from "./IconButton";
import {
  NOTIFICATION_ROW_LABELS,
  NotificationRow,
  type NotificationRowLabels,
  type NotificationRowProps,
} from "./NotificationRow";
import { useNotificationSheet } from "./NotificationSheet";
import { Skeleton } from "./Skeleton";
import { Heading, Text } from "./Text";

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
  /** The button that closes a NotificationBell's sheet. Default "Close". */
  close: string;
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
  close: "Close",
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
  /** Opens this URL outside the app. A screen of your own is `onViewAll`. */
  viewAllHref?: string;
  /** In a NotificationBell the sheet closes first. */
  onViewAll?: () => void;
  /** How many placeholder rows show while loading. Default 3. */
  skeletonRows?: number;
  /**
   * Cap on the list's height with its own scroll. In a NotificationBell it is
   * 60% of the screen unless set; on a screen the page scrolls.
   */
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
  /** Finds the panel in end-to-end tests. */
  testID?: string;
}

type Bucket = "today" | "yesterday" | "thisWeek" | "earlier";
const BUCKETS: Bucket[] = ["today", "yesterday", "thisWeek", "earlier"];

function bucketOf(iso: string, now: Date): Bucket {
  // Midnight that many days ago, by the calendar: a day is not always 24 hours.
  const midnight = (daysAgo: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo).getTime();
  const at = new Date(iso).getTime();
  if (at >= midnight(0)) return "today";
  if (at >= midnight(1)) return "yesterday";
  if (at >= midnight(6)) return "thisWeek";
  return "earlier";
}

/**
 * Core's `NotificationPanel`: notifications grouped by day, with loading,
 * empty and error states, a header (title, unread count, Mark all as read) and
 * a footer (View all). Put it in a NotificationBell, or on a screen of its own.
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
  testID,
}: NotificationPanelProps) {
  const theme = useTheme();
  const sheet = useNotificationSheet();
  const labels = useLabels("notificationPanel", NOTIFICATION_PANEL_LABELS, labelsProp);
  const rowLabels = { archive: labels.archive, restore: labels.restore, unread: labels.unread };
  const rows = (items: NotificationEntry[]) =>
    items.map(({ id, date: _date, ...row }, i) => (
      <NotificationRow key={id} {...row} divided={i > 0} labels={rowLabels} />
    ));

  let content: ReactNode;
  if (error) {
    content = (
      <Column fillWidth padding="12">
        <Feedback tone="danger" description={error}>
          {onRetry && (
            <Button size="s" variant="secondary" label={labels.retry} onPress={onRetry} />
          )}
        </Feedback>
      </Column>
    );
  } else if (entries === null) {
    content = (
      <Column fillWidth aria-busy>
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
        {rows(entries)}
      </Column>
    );
  } else {
    const now = new Date();
    const groups = BUCKETS.map((bucket) => ({
      bucket,
      items: entries.filter((entry) => bucketOf(entry.date, now) === bucket),
    })).filter((group) => group.items.length > 0);
    content = (
      <Column fillWidth paddingBottom="4">
        {groups.map((group, i) => (
          <Column key={group.bucket} fillWidth borderTop={i > 0}>
            <Row paddingX="16" paddingTop="12" paddingBottom="4">
              <Heading textVariant="label-default-xs" onBackground="neutral-weak">
                {labels[group.bucket]}
              </Heading>
            </Row>
            {rows(group.items)}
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
            <Row flex={1} gap="8" vertical="center" minHeight="32">
              <Heading textVariant="label-strong-m" truncate style={{ flexShrink: 1 }}>
                {labels.title}
              </Heading>
              {unreadCount > 0 && (
                <Row paddingX="8" radius="full" background="brand-alpha-medium">
                  <Text textVariant="label-strong-xs" onBackground="brand-strong">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Text>
                </Row>
              )}
            </Row>
            <Row gap="4" vertical="center">
              {onMarkAllRead && unreadCount > 0 && (
                <Button
                  size="s"
                  variant="tertiary"
                  label={labels.markAllRead}
                  onPress={onMarkAllRead}
                />
              )}
              {sheet && (
                <IconButton
                  icon="close"
                  size="m"
                  variant="ghost"
                  aria-label={labels.close}
                  onPress={sheet.close}
                />
              )}
            </Row>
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
          onPress={
            onViewAll &&
            (() => {
              sheet?.close();
              onViewAll();
            })
          }
        />
      </Row>
    ) : null);

  const cap = maxHeight === undefined ? sheet?.maxHeight : theme.space(maxHeight);
  return (
    <Column fillWidth testID={testID}>
      {shownHeader}
      {cap === undefined ? (
        content
      ) : (
        <ScrollView
          nestedScrollEnabled
          style={{ maxHeight: cap, flexGrow: 0 }}
          testID={testID && `${testID}-list`}
        >
          {content}
        </ScrollView>
      )}
      {shownFooter}
    </Column>
  );
}

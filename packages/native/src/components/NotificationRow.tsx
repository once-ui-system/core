import type { ReactNode } from "react";
import { Linking, View } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Card } from "./Card";
import { Column, Row } from "./Flex";
import { Icon, type IconName } from "./Icon";
import { IconButton } from "./IconButton";
import { useNotificationSheet } from "./NotificationSheet";

import { Text } from "./Text";

export type NotificationTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface NotificationRowLabels {
  /** The archive button's name. Default "Archive". */
  archive: string;
  /** The restore button's name. Default "Restore". */
  restore: string;
  /** What the unread dot is read out as. Default "Unread". */
  unread: string;
}

export const NOTIFICATION_ROW_LABELS: NotificationRowLabels = {
  archive: "Archive",
  restore: "Restore",
  unread: "Unread",
};

export interface NotificationRowProps {
  icon: IconName;
  /** The icon's tint. Default `neutral`. */
  tone?: NotificationTone;
  title: ReactNode;
  /** One line of detail, only when the title does not say it: a message preview, a reason. */
  description?: ReactNode;
  /** When it came, already worded ("5 min ago"). */
  time: ReactNode;
  /** The full date, which a screen reader says in place of `time`. Core shows it on hover. */
  timeTitle?: string;
  unread?: boolean;
  /** How it was settled, such as a Tag that says Accepted. */
  status?: ReactNode;
  /** Buttons that answer it in place, such as Accept and Decline. */
  actions?: ReactNode;
  /**
   * Opening it: where it leads. The row reads as a button when set. In a
   * NotificationBell the sheet closes first, so the screen it opens is in view.
   */
  onOpen?: () => void;
  /** Opens this URL outside the app instead of `onOpen`. */
  href?: string;
  onArchive?: () => void;
  onRestore?: () => void;
  /** Divides it from the row above, in a list on one surface. */
  divided?: boolean;
  labels?: Partial<NotificationRowLabels>;
  /** Finds the row in end-to-end tests. */
  testID?: string;
}

/**
 * Core's `NotificationRow`: a tinted icon, what happened, when, and whether it
 * is still unread. Opening it is the whole row; archive and restore sit at its
 * end, and `actions` answer it in place. Same props as core.
 */
export function NotificationRow({
  icon,
  tone = "neutral",
  title,
  description,
  time,
  timeTitle,
  unread = false,
  status,
  actions,
  onOpen,
  href,
  onArchive,
  onRestore,
  divided = false,
  labels: labelsProp,
  testID,
}: NotificationRowProps) {
  const labels = useLabels("notificationPanel", NOTIFICATION_ROW_LABELS, labelsProp);
  const theme = useTheme();
  const sheet = useNotificationSheet();
  const opens = !!(onOpen || href);

  const body = (
    <Row flex={1} minWidth={0} gap="12" vertical="start">
      <Row
        padding="8"
        radius="full"
        background={`${tone}-alpha-weak`}
        border={`${tone}-alpha-weak`}
      >
        <Icon name={icon} size="s" onBackground={`${tone}-medium`} />
      </Row>
      <Column flex={1} minWidth={0} gap="4">
        <Text
          textVariant={unread ? "label-strong-s" : "label-default-s"}
          onBackground="neutral-strong"
        >
          {title}
        </Text>
        {description && (
          <Text textVariant="body-default-s" onBackground="neutral-weak" truncate>
            {description}
          </Text>
        )}
        <Row gap="8" vertical="center" wrap>
          <Text
            textVariant="label-default-xs"
            onBackground="neutral-weak"
            accessibilityLabel={timeTitle}
          >
            {time}
          </Text>
          {status}
        </Row>
      </Column>
    </Row>
  );

  return (
    <Column fillWidth gap="12" paddingX="12" paddingY="8" borderTop={divided} testID={testID}>
      <Row fillWidth gap="8" vertical="center">
        {opens ? (
          <Card
            flex={1}
            minWidth={0}
            radius="m"
            padding="4"
            background="transparent"
            border="transparent"
            accessibilityRole={href && !onOpen ? "link" : "button"}
            onPress={() => {
              sheet?.close();
              if (onOpen) onOpen();
              else if (href) void Linking.openURL(href).catch(() => {});
            }}
          >
            {body}
          </Card>
        ) : (
          <Row flex={1} minWidth={0} padding="4">
            {body}
          </Row>
        )}
        <Row gap="4" vertical="center">
          {unread && (
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel={labels.unread}
              style={{
                width: theme.space("8"),
                height: theme.space("8"),
                borderRadius: theme.radius("full"),
                backgroundColor: theme.color("brand-solid-strong"),
              }}
            />
          )}
          {onRestore ? (
            <IconButton
              icon="refresh"
              size="s"
              variant="ghost"
              aria-label={labels.restore}
              onPress={onRestore}
            />
          ) : onArchive ? (
            <IconButton
              icon="close"
              size="s"
              variant="ghost"
              aria-label={labels.archive}
              onPress={onArchive}
            />
          ) : null}
        </Row>
      </Row>
      {actions && (
        <Row gap="8" paddingLeft="56" wrap>
          {actions}
        </Row>
      )}
    </Column>
  );
}

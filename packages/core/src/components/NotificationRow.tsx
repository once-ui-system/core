"use client";

import type { ReactNode } from "react";
import type { IconName } from "../icons.js";
import { Card } from "./Card.js";
import { Column } from "./Column.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Row } from "./Row.js";
import { Text } from "./Text.js";

export type NotificationTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface NotificationRowLabels {
  /** The archive button's tooltip and name. Default "Archive". */
  archive: string;
  /** The restore button's tooltip and name. Default "Restore". */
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
  /** When it came, already worded ("5 min ago"); `timeTitle` is the full date on hover. */
  time: ReactNode;
  timeTitle?: string;
  unread?: boolean;
  /** How it was settled, such as a Tag that says Accepted. */
  status?: ReactNode;
  /** Buttons that answer it in place, such as Accept and Decline. */
  actions?: ReactNode;
  /** Opening it: where it leads. The row reads as a button when set. */
  onOpen?: () => void;
  /** Opening it as a link instead of `onOpen`. */
  href?: string;
  onArchive?: () => void;
  onRestore?: () => void;
  /** Divides it from the row above, in a list on one surface. */
  divided?: boolean;
  labels?: Partial<NotificationRowLabels>;
}

/**
 * One notification: a tinted icon, what happened, when, and whether it is
 * still unread. Opening it (`onOpen` or `href`) is the whole row; archive and
 * restore sit at its end, and `actions` (Accept, Decline) answer it in place.
 * It draws only what it is given: wording, icon and links are the app's.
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
}: NotificationRowProps) {
  const labels = { ...NOTIFICATION_ROW_LABELS, ...labelsProp };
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
      <Column flex={1} minWidth={0} gap="4" horizontal="start">
        <Text
          textVariant={unread ? "label-strong-s" : "label-default-s"}
          onBackground="neutral-strong"
          align="left"
        >
          {title}
        </Text>
        {description && (
          <Text
            textVariant="body-default-s"
            onBackground="neutral-weak"
            align="left"
            truncate
            style={{ maxWidth: "100%" }}
          >
            {description}
          </Text>
        )}
        <Row gap="8" vertical="center" wrap>
          <Text textVariant="label-default-xs" onBackground="neutral-weak" title={timeTitle}>
            {time}
          </Text>
          {status}
        </Row>
      </Column>
    </Row>
  );

  return (
    <Column
      fillWidth
      gap="12"
      paddingX="12"
      paddingY="8"
      borderTop={divided}
      data-unread={unread || undefined}
    >
      <Row fillWidth gap="8" vertical="center">
        {onOpen || href ? (
          <Card
            flex={1}
            minWidth={0}
            radius="m"
            padding="4"
            background="transparent"
            border="transparent"
            onClick={onOpen}
            href={href}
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
            <Row
              width="8"
              height="8"
              radius="full"
              solid="brand-strong"
              aria-label={labels.unread}
              role="img"
            />
          )}
          {onRestore ? (
            <IconButton
              type="button"
              icon="refresh"
              size="s"
              variant="ghost"
              tooltip={labels.restore}
              onClick={onRestore}
            />
          ) : onArchive ? (
            <IconButton
              type="button"
              icon="close"
              size="s"
              variant="ghost"
              tooltip={labels.archive}
              onClick={onArchive}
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

NotificationRow.displayName = "NotificationRow";

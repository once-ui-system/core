import type { ReactNode } from "react";
import { Column, type FlexProps, Row } from "./Flex";
import { Icon, type IconName } from "./Icon";
import { Heading, Text } from "./Text";

type EmptyStateSize = "s" | "m" | "l";

export interface EmptyStateProps extends Omit<FlexProps, "title" | "children"> {
  /** What sits above the title: a `Mascot`, an illustration. Wins over `icon`. */
  visual?: ReactNode;
  /** A plain icon above the title, when there is no `visual`. */
  icon?: IconName;
  /** What is empty, said plainly: "No bookings yet". */
  title: ReactNode;
  /** One sentence on what fills it, or what to do next. */
  description?: ReactNode;
  /** The one next step, usually the screen's primary button. */
  action?: ReactNode;
  /** A second, quieter step. */
  secondaryAction?: ReactNode;
  /** `s` inside a list, `m` (default) in a card or panel, `l` for a whole screen. */
  size?: EmptyStateSize;
}

const SIZES = {
  s: { paddingY: "24", gap: "12", icon: "l", title: "heading-strong-s", body: "body-default-s" },
  m: { paddingY: "48", gap: "16", icon: "l", title: "heading-strong-m", body: "body-default-m" },
  l: { paddingY: "80", gap: "20", icon: "xl", title: "heading-strong-l", body: "body-default-m" },
} as const;

/**
 * Core's `EmptyState`: what a screen, panel or list shows before it has
 * anything in it: a visual, a title, a line on what to do, and the action.
 */
export function EmptyState({
  visual,
  icon,
  title,
  description,
  action,
  secondaryAction,
  size = "m",
  ...rest
}: EmptyStateProps) {
  const s = SIZES[size];
  const art =
    visual ?? (icon ? <Icon name={icon} size={s.icon} onBackground="neutral-weak" /> : null);
  return (
    <Column
      fillWidth
      horizontal="center"
      gap={s.gap}
      paddingY={s.paddingY}
      paddingX={size === "s" ? "16" : "24"}
      {...rest}
    >
      {art && (
        <Row horizontal="center" importantForAccessibility="no-hide-descendants">
          {art}
        </Row>
      )}
      <Column
        horizontal="center"
        gap={size === "s" ? "4" : "8"}
        maxWidth={size === "s" ? 384 : 448}
      >
        <Heading textVariant={s.title} align="center">
          {title}
        </Heading>
        {description && (
          <Text textVariant={s.body} onBackground="neutral-weak" align="center">
            {description}
          </Text>
        )}
      </Column>
      {(action || secondaryAction) && (
        <Row gap="8" horizontal="center" wrap paddingTop={size === "s" ? undefined : "4"}>
          {action}
          {secondaryAction}
        </Row>
      )}
    </Column>
  );
}

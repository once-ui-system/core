"use client";

import {
  Column,
  Dropdown,
  Icon,
  IconButton,
  Option,
  type Placement,
  Row,
} from "@once-ui-system/core";
import type { ReactNode } from "react";
import { type AppShellLabels, defaultAppShellLabels } from "./labels.js";

export type HelpMenuLabels = Pick<AppShellLabels, "help" | "feedback" | "changelog" | "docs">;

export interface HelpMenuProps {
  /** Opens the feedback form (Chirio's widget, a drawer, a page). Left out, no Feedback row. */
  onFeedback?: () => void;
  /** Opens the changelog. Left out, no What's new row. */
  onChangelog?: () => void;
  /** There is news this person hasn't opened: a dot on the trigger and on What's new. */
  unread?: boolean;
  /** The app's docs or help centre. */
  docs?: string;
  /** More rows after the built-in ones: `Option`s (keyboard shortcuts, contact support). */
  children?: ReactNode;
  labels?: Partial<HelpMenuLabels>;
  /** "s" beside small toolbar buttons. */
  size?: "s" | "m";
  placement?: Placement;
}

function Dot({ inset }: { inset?: "2" | "4" }) {
  return (
    <Row
      position={inset ? "absolute" : undefined}
      top={inset}
      right={inset}
      width="8"
      height="8"
      radius="full"
      solid="brand-strong"
      pointerEvents="none"
      aria-hidden
    />
  );
}

/**
 * One Help button for an app's header in place of a row of unlabelled icons:
 * a dropdown with Send feedback, What's new and Docs, each named. A dot on
 * the button says there is news. Pair it with the app's own feedback widget:
 * `onFeedback` and `onChangelog` open it, `unread` comes from it.
 */
export function HelpMenu({
  onFeedback,
  onChangelog,
  unread = false,
  docs,
  children,
  labels: given,
  size = "m",
  placement = "bottom-end",
}: HelpMenuProps) {
  const labels = { ...defaultAppShellLabels, ...given };
  if (!onFeedback && !onChangelog && !docs && !children) return null;
  const name = unread ? `${labels.help} (${labels.changelog})` : labels.help;
  return (
    <Dropdown
      placement={placement}
      minWidth="14rem"
      trigger={
        <Row position="relative">
          <IconButton
            icon="help"
            size={size}
            variant="ghost"
            tooltip={labels.help}
            tooltipPosition="bottom"
            aria-label={name}
          />
          {unread ? <Dot inset={size === "s" ? "2" : "4"} /> : null}
        </Row>
      }
    >
      <Column padding="4" gap="2">
        {onFeedback ? (
          <Option
            value="feedback"
            label={labels.feedback}
            prefix={<Icon name="lightbulb" size="s" onBackground="neutral-weak" />}
            onClick={onFeedback}
          />
        ) : null}
        {onChangelog ? (
          <Option
            value="changelog"
            label={labels.changelog}
            prefix={<Icon name="megaphone" size="s" onBackground="neutral-weak" />}
            suffix={unread ? <Dot /> : undefined}
            onClick={onChangelog}
          />
        ) : null}
        {docs ? (
          <Option
            value="docs"
            label={labels.docs}
            href={docs}
            prefix={<Icon name="book" size="s" onBackground="neutral-weak" />}
          />
        ) : null}
        {children}
      </Column>
    </Dropdown>
  );
}

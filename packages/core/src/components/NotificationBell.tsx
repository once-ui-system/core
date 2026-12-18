"use client";

import type { ReactNode } from "react";
import { useIsPhone } from "../internal/usePhoneSheet.js";
import type { Placement } from "../types.js";
import { Dropdown } from "./Dropdown.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Row } from "./Row.js";

export interface NotificationBellProps {
  /** Unread notifications: a dot on the bell, and the count in its name. */
  unreadCount?: number;
  /** What opens: a NotificationPanel. */
  children: ReactNode;
  /** The bell's name and tooltip. Default "Notifications". */
  label?: string;
  /** How the count is read out, after the label. Default `${n} unread`. */
  unreadLabel?: (count: number) => string;
  /** Where the panel opens beside the bell on a wider screen. Default `bottom-end`. */
  placement?: Placement;
  /** The panel's width beside the bell. Default 22rem; a phone's sheet is full width. */
  width?: `${number}rem`;
  /** Changes the bell's icon to ring when it changes (the count went up). */
  ring?: number | string;
  variant?: "secondary" | "tertiary" | "ghost";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * A header's bell: an IconButton with an unread dot that opens its
 * NotificationPanel beside it, and on a phone as a bottom sheet that swipes
 * down to close (Dropdown's `sheet`).
 */
export function NotificationBell({
  unreadCount = 0,
  children,
  label = "Notifications",
  unreadLabel = (count) => `${count} unread`,
  placement = "bottom-end",
  width = "22rem",
  ring,
  variant = "secondary",
  open,
  onOpenChange,
}: NotificationBellProps) {
  // A phone opens the panel as a full-width sheet; beside the bell it keeps its width.
  const phone = useIsPhone();
  const name = unreadCount > 0 ? `${label}, ${unreadLabel(unreadCount)}` : label;
  return (
    <Dropdown
      placement={placement}
      // The panel holds rows, buttons and a link, not options: without this
      // Dropdown wraps it in a listbox with no option inside (axe
      // aria-required-children) and the bell announces a listbox. Off, the
      // bell says it opens a dialog and Tab moves through the panel.
      handleArrowNavigation={false}
      open={open}
      onOpenChange={onOpenChange}
      trigger={
        <Row>
          <IconButton variant={variant} aria-label={name} tooltip={name}>
            <Icon name="bell" size="s" replay={ring} />
          </IconButton>
          {unreadCount > 0 && (
            <Row
              position="absolute"
              top="2"
              right="2"
              width="8"
              height="8"
              radius="full"
              solid="brand-strong"
              aria-hidden="true"
              style={{ pointerEvents: "none" }}
            />
          )}
        </Row>
      }
    >
      <Row width={phone ? undefined : width} maxWidth="100%">
        {children}
      </Row>
    </Dropdown>
  );
}

NotificationBell.displayName = "NotificationBell";

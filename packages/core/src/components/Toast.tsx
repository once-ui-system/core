"use client";

import React, { useEffect, useRef, useState } from "react";
import { IconName } from "../icons.js";
import type { Tone } from "../types.js";
import classNames from "../utils/cx.js";
import { Flex } from "./Flex.js";
import { Icon } from "./Icon.js";
import { IconButton } from "./IconButton.js";
import { Row } from "./Row.js";
import styles from "./Toast.module.scss";

interface ToastProps {
  className?: string;
  /** The palette and its icon. */
  tone: Tone;
  showIcon?: boolean;
  onClose?: () => void;
  action?: React.ReactNode;
  children: React.ReactNode;
  /**
   * Milliseconds before the toast hides itself. Defaults to 6000. The
   * countdown pauses while the toast is hovered or holds focus; `Infinity`
   * keeps it up until it is closed.
   */
  duration?: number;
  /**
   * Make the toast its own live region. Toaster turns this off and announces
   * through regions that are already on the page, since a region inserted
   * together with its text is often not read at all.
   */
  announce?: boolean;
}

const iconMap: Partial<Record<Tone, IconName>> = {
  success: "checkCircle",
  danger: "danger",
  warning: "warning",
  info: "info",
};

// The default is a literal so the generated props spec (ai/) states it.
const Toast = ({
  ref,
  tone,
  className,
  showIcon = true,
  onClose,
  action,
  children,
  duration = 6000,
  announce = true,
}: ToastProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const [visible, setVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // What is left of the countdown. A pause keeps it rather than restarting
  // the full duration, so reading a toast never extends it past what the
  // caller asked for plus the time spent on it.
  const remaining = useRef(duration);

  useEffect(() => {
    remaining.current = duration;
  }, [duration]);

  // Paused while the pointer is on the toast or focus is inside it: someone
  // reading the message, or tabbing to its action, should not have it
  // disappear under them (WCAG 2.2.1).
  useEffect(() => {
    if (!visible || hovered || focused || !Number.isFinite(duration)) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => setVisible(false), Math.max(0, remaining.current));
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt;
    };
  }, [visible, hovered, focused, duration]);

  useEffect(() => {
    if (!visible && onClose) {
      onClose();
    }
  }, [visible, onClose]);

  return (
    <Flex
      ref={ref}
      fillWidth
      background="floating"
      radius="l"
      paddingY="12"
      paddingX="20"
      border="neutral-medium"
      // Only a danger toast interrupts. Everything else waits for the screen
      // reader to finish what it is saying: a "saved" confirmation announced
      // assertively cuts off whatever the user was listening to.
      role={announce ? (tone === "danger" ? "alert" : "status") : undefined}
      aria-live={announce ? (tone === "danger" ? "assertive" : "polite") : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event: React.FocusEvent<HTMLDivElement>) => {
        // Moving between the action and the close button stays inside.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      className={classNames(className, styles.toast, {
        [styles.visible]: visible,
        [styles.hidden]: !visible,
      })}
    >
      <Flex fillWidth vertical="center" gap="8">
        {showIcon && (
          <Icon size="s" onBackground={`${tone}-medium`} name={iconMap[tone] ?? "info"} />
        )}
        <Row fillWidth textVariant="body-default-s">
          {children}
        </Row>
        {action && action}
        {onClose && (
          <IconButton
            type="button"
            variant="ghost"
            icon="close"
            size="m"
            tooltip="Hide"
            tooltipPosition="top"
            onClick={() => setVisible(false)}
          />
        )}
      </Flex>
    </Flex>
  );
};

Toast.displayName = "Toast";

export { Toast };

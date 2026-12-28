"use client";

import type React from "react";
import { type ReactNode, type SyntheticEvent, useRef } from "react";
import { Column } from "../components/Column.js";
import { Row } from "../components/Row.js";
import styles from "./DropdownPanel.module.scss";
import { useHoverIndicator } from "./HoverIndicator.js";

interface DropdownPanelProps extends Omit<React.ComponentProps<typeof Row>, "onSelect"> {
  selectedOption?: string;
  children?: ReactNode;
  onEscape?: () => void;
  onSelect?: (event: string) => void;
  disabled?: boolean;
  /** The enabled item under the mouse, on every move over the list. */
  onPointerItem?: (item: HTMLElement) => void;
}

/**
 * The panel a Dropdown's content sits in: the bordered surface, and selection
 * read from the `data-value` of what was clicked. Internal since 3.0, when the
 * name `Dropdown` went to the trigger-and-panel component (2.x
 * DropdownWrapper). For a panel of your own, use a Column with
 * `border="neutral-alpha-weak"`, `background="floating"` and
 * `style={{ boxShadow: "var(--shadow-floating)" }}`.
 */
const DropdownPanel = ({
  ref,
  selectedOption,
  className,
  children,
  onEscape,
  onSelect,
  disabled = false,
  onKeyDown,
  onClickCapture,
  onPointerItem,
  ...flex
}: DropdownPanelProps) => {
  // One highlight slides to the option under the pointer.
  const listRef = useRef<HTMLDivElement | null>(null);
  const hover = useHoverIndicator(listRef, onPointerItem);
  const handleSelect = (event: SyntheticEvent<HTMLDivElement>) => {
    if (disabled) return;

    // Only handle clicks on elements that have a data-value attribute
    const target = event.target as HTMLElement;
    const value =
      target.getAttribute("data-value") ||
      target.closest("[data-value]")?.getAttribute("data-value");

    if (onSelect && value) {
      onSelect(value);
    }
  };

  return (
    <Row
      ref={ref}
      role="listbox"
      onClick={handleSelect}
      // A disabled dropdown prevents interaction, the options' own onClick
      // included: only `onSelect` was held back, so an Option given an
      // onClick (the documented pattern) still picked.
      onClickCapture={(event: React.MouseEvent<HTMLDivElement>) => {
        if (disabled) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(event);
      }}
      // `onEscape` was accepted and never called.
      onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && onEscape && !event.defaultPrevented) onEscape();
      }}
      border="neutral-alpha-weak"
      background="floating"
      // Clip to the rounded panel. The scrolling column inside clips only to
      // its square box, so a Background glow behind a menu's header painted
      // past the panel's rounded corners and over its border.
      overflow="hidden"
      // The caller's className was taken and dropped.
      className={[styles.panel, disabled && "cursor-not-allowed", className]
        .filter(Boolean)
        .join(" ")}
      style={{ opacity: disabled ? 0.6 : undefined }}
      // Only when it is: "false" is the default, and on a panel with no
      // role of its own (DropdownWrapper's is "none") the attribute would
      // still expose it, as an element the listbox around it cannot own.
      aria-disabled={disabled || undefined}
      {...flex}
    >
      <Column ref={listRef} flex={1} overflowY="auto" gap="2" {...hover.listProps}>
        {hover.indicator}
        {children}
      </Column>
    </Row>
  );
};

DropdownPanel.displayName = "DropdownPanel";

export type { DropdownPanelProps };
export { DropdownPanel };

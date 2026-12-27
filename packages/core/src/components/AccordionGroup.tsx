"use client";

import type React from "react";
import { useCallback, useState } from "react";
import type { CondensedTShirtSizes, TextVariant } from "../types.js";
import classNames from "../utils/cx.js";
import { Accordion } from "./Accordion.js";
import styles from "./AccordionGroup.module.scss";
import { Column } from "./Column.js";
import type { Flex } from "./Flex.js";

export type AccordionItem = {
  title: React.ReactNode;
  content: React.ReactNode;
  /** Starts open. With `autoCollapse`, only the first such item does. */
  defaultOpen?: boolean;
};

export interface AccordionGroupProps extends React.ComponentProps<typeof Flex> {
  items: AccordionItem[];
  /**
   * How the rows sit together. `split` (the default) is one joined panel whose
   * open row slides apart from the rest; `cards` gives every row its own card
   * and lifts the open one; `lines` has no box, only hairlines between rows;
   * `outline` is one bordered box with full lines, the look before 3.9.
   * `split` spaces its own rows, so `gap` does nothing there. A `background` or
   * `border` on the group is a tray behind the rows: give it `padding`.
   */
  variant?: "split" | "cards" | "lines" | "outline";
  /** Row height and padding. Defaults to `l`, or `m` with `variant="outline"`. */
  size?: CondensedTShirtSizes;
  autoCollapse?: boolean;
  /** Text style of every item's title, as on Accordion. Defaults to `heading-strong-s`. */
  titleVariant?: TextVariant;
  className?: string;
  style?: React.CSSProperties;
}

const AccordionGroup = ({
  ref,
  items,
  variant = "split",
  size = variant === "outline" ? "m" : "l",
  style,
  className,
  autoCollapse = true,
  titleVariant,
  textVariant = variant === "outline" ? undefined : "body-default-m",
  gap,
  ...rest
}: AccordionGroupProps) => {
  // The group owns which items are open: `split` shapes a row by its
  // neighbours, so it has to know about all of them.
  const [openItems, setOpenItems] = useState<number[]>(() => {
    const open = (items ?? []).flatMap((item, index) => (item.defaultOpen ? [index] : []));
    return autoCollapse ? open.slice(0, 1) : open;
  });

  const handleOpenChange = useCallback(
    (index: number, open: boolean) => {
      setOpenItems((current) => {
        const others = current.filter((item) => item !== index);
        if (!open) return others;
        return autoCollapse ? [index] : [...others, index];
      });
    },
    [autoCollapse],
  );

  if (!items || items.length === 0) {
    return null;
  }

  const last = items.length - 1;
  const isOpen = (index: number) => openItems.includes(index);

  const boxed = variant === "outline";
  const flush = variant === "lines";

  return (
    <Column
      fillWidth
      {...(boxed
        ? {
            radius: "m" as const,
            border: "neutral-alpha-medium" as const,
            overflow: "hidden" as const,
          }
        : flush
          ? {}
          : // A tray behind the rows follows their corners.
            { radius: "l" as const })}
      // Rows joined into one panel have no gap between them.
      gap={variant === "split" ? undefined : gap}
      textVariant={textVariant}
      style={style}
      className={className || ""}
      {...rest}
    >
      {items.map((item, index) => {
        const open = isOpen(index);
        // Two closed neighbours are joined; an open row stands on its own.
        const joinedTop = variant === "split" && index > 0 && !open && !isOpen(index - 1);
        const joinedBottom = variant === "split" && index < last && !open && !isOpen(index + 1);
        return (
          <Column
            key={index}
            fillWidth
            className={classNames(styles.item, styles[variant])}
            data-open={open ? "" : undefined}
            data-joined-top={joinedTop ? "" : undefined}
            data-joined-bottom={joinedBottom ? "" : undefined}
          >
            <Accordion
              title={item.title}
              size={size}
              titleVariant={titleVariant}
              icon={variant === "split" || flush ? "plus" : "chevronDown"}
              open={open}
              onOpenChange={(next) => handleOpenChange(index, next)}
              headerProps={{
                className: styles.header,
                // A long title never touches the icon.
                gap: "16",
                ...(flush ? { paddingX: "0" } : {}),
              }}
              contentProps={
                boxed
                  ? undefined
                  : {
                      onBackground: "neutral-weak",
                      paddingTop: "0",
                      paddingBottom: "20",
                      // Clear of the icon's column.
                      paddingRight: "48",
                      ...(flush ? { paddingLeft: "0" as const } : {}),
                    }
              }
            >
              {item.content}
            </Accordion>
          </Column>
        );
      })}
    </Column>
  );
};

AccordionGroup.displayName = "AccordionGroup";

export { AccordionGroup };

import { type ReactNode, useState } from "react";
import { useTheme } from "../theme/ThemeProvider";
import type { CondensedTShirtSizes } from "../types";
import { Accordion } from "./Accordion";
import { Column, type FlexProps } from "./Flex";
import { Text, type TextProps } from "./Text";

export type AccordionItem = {
  title: ReactNode;
  content: ReactNode;
  /** Starts open. With `autoCollapse`, only the first such item does. */
  defaultOpen?: boolean;
};

export interface AccordionGroupProps extends Omit<FlexProps, "children"> {
  items: AccordionItem[];
  /**
   * How the rows sit together. `split` (the default) is one joined panel whose
   * open row slides apart from the rest; `cards` gives every row its own card
   * and lifts the open one; `lines` has no box, only hairlines between rows;
   * `outline` is one bordered box with full lines. `split` spaces its own rows,
   * so `gap` does nothing there. A `background` or `border` on the group is a
   * tray behind the rows: give it `padding`.
   */
  variant?: "split" | "cards" | "lines" | "outline";
  /** Row height and padding. Defaults to `l`, or `m` with `variant="outline"`. */
  size?: CondensedTShirtSizes;
  /** Opening a row closes the others. On by default. */
  autoCollapse?: boolean;
  /** Text style of every item's title. Defaults to `heading-strong-s`. */
  titleVariant?: TextProps["textVariant"];
  /** Finds the group in end-to-end tests; a row's header is `${testID}-0`, `-1`, … */
  testID?: string;
}

/** Core's `AccordionGroup`: questions and answers, or any rows that open one at a time. */
export function AccordionGroup({
  items,
  variant = "split",
  size = variant === "outline" ? "m" : "l",
  autoCollapse = true,
  titleVariant,
  gap,
  testID,
  ...rest
}: AccordionGroupProps) {
  const theme = useTheme();
  // The group owns which items are open: `split` shapes a row by its neighbours.
  const [openItems, setOpenItems] = useState<number[]>(() => {
    const open = (items ?? []).flatMap((item, index) => (item.defaultOpen ? [index] : []));
    return autoCollapse ? open.slice(0, 1) : open;
  });
  if (!items || items.length === 0) return null;

  const change = (index: number, open: boolean) =>
    setOpenItems((current) => {
      const others = current.filter((item) => item !== index);
      if (!open) return others;
      return autoCollapse ? [index] : [...others, index];
    });
  const isOpen = (index: number) => openItems.includes(index);

  const last = items.length - 1;
  const boxed = variant === "outline";
  const flush = variant === "lines";
  const carded = variant === "split" || variant === "cards";

  return (
    <Column
      fillWidth
      {...(boxed
        ? { radius: "m", border: "neutral-alpha-medium", overflow: "hidden" }
        : flush
          ? {}
          : { radius: "l" })}
      // Rows joined into one panel have no gap between them.
      gap={variant === "split" ? undefined : (gap ?? (variant === "cards" ? "8" : undefined))}
      testID={testID}
      {...rest}
    >
      {items.map((item, index) => {
        const open = isOpen(index);
        // Two closed neighbours are joined; an open row stands on its own.
        const joinedTop = variant === "split" && index > 0 && !open && !isOpen(index - 1);
        const joinedBottom = variant === "split" && index < last && !open && !isOpen(index + 1);
        return (
          <Column
            // biome-ignore lint/suspicious/noArrayIndexKey: open state is kept by position, as in core
            key={index}
            fillWidth
            {...(carded
              ? {
                  background: "surface" as const,
                  border: "neutral-alpha-weak" as const,
                  radius: "l" as const,
                }
              : {
                  borderBottom:
                    index < last && (boxed ? "neutral-alpha-medium" : "neutral-alpha-weak"),
                })}
            style={{
              ...(variant === "split" &&
                index > 0 &&
                !joinedTop && { marginTop: theme.space("8") }),
              ...(joinedTop && {
                borderTopWidth: 0,
                borderTopLeftRadius: 0,
                borderTopRightRadius: 0,
              }),
              ...(joinedBottom && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }),
              ...(variant === "cards" && open && theme.shadow("l")),
            }}
          >
            <Accordion
              title={item.title}
              titleVariant={titleVariant}
              size={size}
              radius={carded ? "l" : "m"}
              icon={variant === "split" || flush ? "plus" : "chevronDown"}
              iconRotation={variant === "split" || flush ? 45 : undefined}
              open={open}
              onOpenChange={(next) => change(index, next)}
              // A long title never touches the icon.
              headerProps={{ gap: "16", ...(flush ? { paddingX: "0" } : {}) }}
              contentProps={
                boxed
                  ? undefined
                  : {
                      paddingTop: "0",
                      paddingBottom: "20",
                      // Clear of the icon's column.
                      paddingRight: "48",
                      ...(flush ? { paddingLeft: "0" } : {}),
                    }
              }
              testID={testID && `${testID}-${index}`}
            >
              {typeof item.content === "string" || typeof item.content === "number" ? (
                <Text textVariant="body-default-m" onBackground="neutral-weak">
                  {item.content}
                </Text>
              ) : (
                item.content
              )}
            </Accordion>
          </Column>
        );
      })}
    </Column>
  );
}

"use client";

import type React from "react";
import { useCallback, useEffect, useId, useImperativeHandle, useRef } from "react";
import { iconMotions } from "../icons/motion.js";
import type { IconName } from "../icons.js";
import { InsideControlContext } from "../internal/InsideControlContext.js";
import { useControllableState } from "../internal/useControllableState.js";
import type { RadiusSize, TextVariant, TShirtSizes } from "../types.js";
import classNames from "../utils/cx.js";
import styles from "./Accordion.module.scss";
import { Column } from "./Column.js";
import type { Flex } from "./Flex.js";
import { Grid } from "./Grid.js";
import { Icon } from "./Icon.js";
import { Row } from "./Row.js";

export interface AccordionHandle {
  toggle: () => void;
  open: () => void;
  close: () => void;
}

interface AccordionProps extends Omit<React.ComponentProps<typeof Flex>, "title"> {
  title: React.ReactNode;
  children: React.ReactNode;
  icon?: IconName;
  /**
   * Degrees the icon turns while open. Left out, an icon with its own open
   * motion uses it (`chevronDown` flips, `plus` turns into a cross, timed by
   * the theme's border shape); any other icon turns 180°.
   */
  iconRotation?: number;
  size?: TShirtSizes;
  /** Corner radius of the header. `none` for square corners, e.g. flush in a card. */
  radius?: RadiusSize;
  /** Text style of the title. Defaults to `heading-strong-s`; `body-default-m` for a FAQ in body copy. */
  titleVariant?: TextVariant;
  /** Open or not, controlled. Leave it out to let the accordion keep its own
   *  state, starting from `defaultOpen`. */
  open?: boolean;
  /** The starting state of an uncontrolled accordion (no `open`). */
  defaultOpen?: boolean;
  /** Called with the state the accordion moves to: `true` when it opens. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
  headerProps?: React.ComponentProps<typeof Row>;
  contentProps?: React.ComponentProps<typeof Column>;
  toggleOnHeaderClick?: boolean;
  /**
   * A control of the header's own, such as a "…" menu. It sits over the
   * header's end but outside its button, so a press on it does not toggle;
   * place it with `inset-inline-end`, clear of the icon.
   */
  action?: React.ReactNode;
}

// Paddings per size; s, m and l are 2.x's.
const HEADER_PADDING_Y = { xs: "4", s: "8", m: "12", l: "16", xl: "20" } as const;
const PADDING_X = { xs: "8", s: "12", m: "16", l: "20", xl: "24" } as const;

const Accordion = ({
  ref,
  title,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  iconRotation,
  radius = "m",
  titleVariant = "heading-strong-s",
  icon = "chevronDown",
  size = "m",
  className,
  style,
  headerProps,
  contentProps,
  toggleOnHeaderClick = true,
  action,
  ...rest
}: AccordionProps) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();
  // Controlled when `open` is set, whether or not a handler is passed.
  const [isAccordionOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  // aria-hidden alone leaves the links and buttons of a closed panel in the
  // tab order (axe: aria-hidden-focus). `inert` takes them out; it is set on
  // the node because React 18 and 19 disagree on how to pass it as a prop.
  useEffect(() => {
    if (contentRef.current) contentRef.current.inert = !isAccordionOpen;
  }, [isAccordionOpen]);

  // An icon with an open motion of its own (chevrons, plus) plays it; any
  // other icon, or a set rotation, turns.
  const ownMotion =
    iconRotation === undefined &&
    (iconMotions as Partial<Record<string, string>>)[icon] === "active";

  const toggleAccordion = useCallback(() => setOpen((prev) => !prev), [setOpen]);

  useImperativeHandle(ref, () => {
    const node = headerRef.current ?? document.createElement("div");
    return Object.assign(node, {
      toggle: toggleAccordion,
      open: () => setOpen(true),
      close: () => setOpen(false),
    }) as HTMLDivElement & AccordionHandle;
  }, [toggleAccordion, setOpen]);

  const {
    className: headerClassName,
    style: headerStyle,
    onClick: headerOnClick,
    onKeyDown: headerOnKeyDown,
    ref: headerPropsRef,
    ...headerRest
  } = headerProps ?? {};

  const { className: contentClassName, ...contentRest } = contentProps ?? {};

  const setHeaderRef = useCallback(
    (node: HTMLDivElement | null) => {
      headerRef.current = node;
      if (typeof headerPropsRef === "function") {
        headerPropsRef(node);
      } else if (headerPropsRef && "current" in headerPropsRef) {
        (headerPropsRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && "current" in ref) {
        ref.current = node;
      }
    },
    [headerPropsRef, ref],
  );

  const handleHeaderClick = (e: React.MouseEvent<HTMLDivElement>) => {
    headerOnClick?.(e);
    if (e.defaultPrevented || !toggleOnHeaderClick) return;
    toggleAccordion();
  };

  const handleHeaderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    headerOnKeyDown?.(e);
    if (e.defaultPrevented || !toggleOnHeaderClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleAccordion();
    }
  };

  const headerPaddingY = HEADER_PADDING_Y[size];
  const headerPaddingX = PADDING_X[size];
  const contentPaddingX = PADDING_X[size];

  const header = (
    <Row
      ref={setHeaderRef}
      tabIndex={headerRest.tabIndex ?? 0}
      className={classNames(styles.accordion, className, headerClassName)}
      style={{ ...style, ...headerStyle }}
      cursor="interactive"
      transition="macro-medium"
      paddingY={headerPaddingY}
      paddingX={headerPaddingX}
      vertical="center"
      horizontal="between"
      onClick={handleHeaderClick}
      onKeyDown={handleHeaderKeyDown}
      aria-expanded={isAccordionOpen}
      aria-controls={contentId}
      radius={radius}
      role="button"
      {...headerRest}
    >
      <Row fillWidth textVariant={titleVariant}>
        {/* The header is the control: a Button in the title only decorates it. */}
        <InsideControlContext.Provider value>{title}</InsideControlContext.Provider>
      </Row>
      <Icon
        name={icon}
        size={size === "s" || size === "xs" ? "xs" : "s"}
        onBackground={isAccordionOpen ? "neutral-strong" : "neutral-weak"}
        {...(ownMotion
          ? { active: isAccordionOpen }
          : {
              style: {
                display: "flex",
                transform: isAccordionOpen ? `rotate(${iconRotation ?? 180}deg)` : "rotate(0deg)",
                transition: "var(--transition-micro-medium)",
              },
            })}
      />
    </Row>
  );

  return (
    <Column fillWidth>
      {action ? (
        <Column fillWidth className={styles.withAction} data-row-host="">
          {header}
          {action}
        </Column>
      ) : (
        header
      )}
      <Grid
        ref={contentRef}
        id={contentId}
        fillWidth
        transition="macro-medium"
        style={{
          gridTemplateRows: isAccordionOpen ? "1fr" : "0fr",
        }}
        aria-hidden={!isAccordionOpen}
      >
        <Row fillWidth minHeight={0} overflow="hidden">
          <Column
            fillWidth
            className={contentClassName}
            paddingX={contentPaddingX}
            paddingTop="8"
            paddingBottom="16"
            {...contentRest}
            {...rest}
          >
            {children}
          </Column>
        </Row>
      </Grid>
    </Column>
  );
};

Accordion.displayName = "Accordion";

export { Accordion };

"use client";

import type React from "react";
import { type ReactNode, type RefObject, useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useScopeAttributes } from "../internal/scopeAttributes.js";
import { useOverlay } from "../internal/useOverlay.js";
import { useSwipeToClose } from "../internal/useSwipeToClose.js";
import classNames from "../utils/cx.js";
import { Column } from "./Column.js";
import styles from "./Drawer.module.scss";
import { Flex } from "./Flex.js";
import { FocusTrap } from "./FocusTrap.js";
import { Heading } from "./Heading.js";
import { IconButton } from "./IconButton.js";
import { Row } from "./Row.js";
import { ScrollLock } from "./ScrollLock.js";
import { Text } from "./Text.js";
import { VisuallyHidden } from "./VisuallyHidden.js";

// Written out on the props rather than as aliases, so the generated spec, the
// docs' props table and an agent all see the values.
type DrawerSide = NonNullable<DrawerProps["side"]>;
type DrawerSize = NonNullable<DrawerProps["size"]>;

/** How long the panel takes to slide out, matching the `macro-medium` transition. */
const EXIT_MS = 300;

/** Each side's off-screen transform, as Drawer.module.scss writes its closed state. */
const CLOSED_TRANSFORM: Record<"left" | "right" | "top" | "bottom", string> = {
  left: "translateX(calc(-100% - var(--drawer-inset-left)))",
  right: "translateX(calc(100% + var(--drawer-inset-right)))",
  top: "translateY(calc(-100% - var(--drawer-inset-top)))",
  bottom: "translateY(calc(100% + var(--drawer-inset-bottom)))",
};

interface DrawerProps extends Omit<React.ComponentProps<typeof Column>, "title"> {
  /** Whether the drawer is open. The drawer never closes itself: `onClose` asks. */
  open: boolean;
  /** Called on Escape, a click on the overlay, and the close button. */
  onClose: () => void;
  /** The edge the drawer slides in from. */
  side?: "left" | "right" | "top" | "bottom";
  /**
   * The drawer's extent from its edge: the width of a `left` or `right` drawer,
   * the maximum height of a `top` or `bottom` one (which is otherwise as tall
   * as its content). `full` covers the viewport, less the inset.
   */
  size?: "s" | "m" | "l" | "full";
  /**
   * The heading, and the dialog's accessible name. Without one, pass
   * `aria-label` so a screen reader can announce what opened.
   */
  title?: ReactNode;
  /** A line under the title, announced as the dialog's description. */
  description?: ReactNode;
  /** Actions pinned to the bottom of the drawer, below the scrolling content. */
  footer?: ReactNode;
  /** Show the close button in the corner. */
  showClose?: boolean;
  /** The close button's tooltip and accessible name. Default "Close"; set it for a non-English UI. */
  closeLabel?: string;
  /** Close when the overlay outside the drawer is clicked. */
  closeOnClickaway?: boolean;
  /**
   * No header and no padding: the children reach the edges, and the close
   * button floats in the corner. The title is still the dialog's name, kept for
   * screen readers only. For a navigation list or media.
   */
  flush?: boolean;
  /**
   * Dragging the panel toward its edge closes it, on a touch screen: it
   * follows the finger, and letting go past a third of its size or with a
   * flick closes it; otherwise it springs back. Scrolling content keeps the
   * drag until it is scrolled to its start. On by default for a `bottom`
   * drawer, as on a native sheet. Same name as native's Drawer.
   */
  swipeToClose?: boolean;
  /**
   * A grab bar at the top of a `bottom` drawer, saying it can be pulled down.
   * Shown by default when `swipeToClose` is on.
   */
  handle?: boolean;
  /** The element to focus on open, instead of the first focusable one. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** The element to focus on close, instead of the one that had focus before it opened. */
  returnFocusRef?: RefObject<HTMLElement | null>;
  children?: ReactNode;
}

/**
 * A panel that slides in from an edge of the viewport over an overlay: a
 * mobile navigation, a filter panel, a detail view beside a list.
 *
 * It is a modal dialog on the same overlay core as Dialog: rendered into a
 * portal, the rest of the page made inert, page scroll locked, Tab kept inside
 * by FocusTrap, Escape answered by the innermost overlay only, and focus
 * returned to where it came from on close.
 */
const Drawer = ({
  ref,
  open,
  onClose,
  side = "right",
  size = "m",
  title,
  description,
  footer,
  showClose = true,
  closeLabel = "Close",
  closeOnClickaway = true,
  flush = false,
  swipeToClose,
  handle,
  initialFocusRef,
  returnFocusRef,
  children,
  className,
  onKeyDown,
  ...rest
}: DrawerProps) => {
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const { mounted, visible, entered } = useOverlay({
    open,
    onClose,
    overlayRef,
    returnFocusRef,
    exitMs: EXIT_MS,
  });

  // Slide out toward the edge it came in from. A caller that resets `side`
  // along with `open` (one state for both) would otherwise send the closing
  // drawer off through its default edge.
  const openSide = useRef(side);
  if (open) openSide.current = side;
  const shownSide = openSide.current;

  const swipes = swipeToClose ?? shownSide === "bottom";
  const showHandle = (handle ?? swipes) && shownSide === "bottom";
  useSwipeToClose({
    ref: panelRef,
    edge: shownSide,
    enabled: swipes && entered,
    onClose,
    closedTransform: CLOSED_TRANSFORM[shownSide],
    exitMs: EXIT_MS,
  });

  // Chrome on iOS draws its bottom toolbar over the layout viewport (and the
  // on-screen keyboard covers it the same way), so a sheet pinned to the
  // bottom would run underneath. The visual viewport says how much is covered.
  const shown = mounted && visible;
  useEffect(() => {
    const viewport = typeof window !== "undefined" ? window.visualViewport : null;
    if (!shown || !viewport) return;
    const update = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const covered = Math.max(
        0,
        Math.round(document.documentElement.clientHeight - (viewport.height + viewport.offsetTop)),
      );
      if (covered > 0) panel.style.setProperty("--drawer-viewport-bottom", `${covered}px`);
      else panel.style.removeProperty("--drawer-viewport-bottom");
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [shown]);

  const setPanelRef = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // Where the drawer sits in the tree, so the portal keeps the look of the
  // StyleScope (or data-theme section) it was opened from.
  const markerRef = useRef<HTMLSpanElement | null>(null);
  const scope = useScopeAttributes(markerRef, mounted);
  const marker = <span ref={markerRef} hidden data-drawer-anchor="" />;

  if (!mounted || !visible) return marker;

  const titleNode =
    title === undefined ? null : typeof title === "string" ? (
      <Heading id={titleId} textVariant="heading-strong-l">
        {title}
      </Heading>
    ) : (
      <Flex id={titleId}>{title}</Flex>
    );

  const closeButton = showClose && (
    <IconButton
      type="button"
      icon="close"
      size="m"
      variant="tertiary"
      tooltip={closeLabel}
      onClick={onClose}
    />
  );

  const showHeader = !flush && (title !== undefined || description !== undefined || showClose);

  const portal = createPortal(
    <>
      <ScrollLock enabled={open} allowScrollInElement={panelRef} />
      <Flex
        {...scope}
        ref={overlayRef}
        position="fixed"
        top="0"
        left="0"
        right="0"
        bottom="0"
        zIndex={9}
        transition="macro-medium"
        className={classNames(styles.overlay, entered && styles.open)}
      >
        <Flex
          position="absolute"
          top="0"
          left="0"
          fill
          background="overlay"
          aria-hidden="true"
          data-drawer-overlay=""
          // Keep focus in the drawer when the overlay is clicked but stays open.
          onMouseDown={(event) => event.preventDefault()}
          onClick={closeOnClickaway ? onClose : undefined}
        />
        <Column
          aria-labelledby={title !== undefined ? titleId : undefined}
          aria-describedby={description !== undefined ? descriptionId : undefined}
          position="fixed"
          background="floating"
          border="neutral-medium"
          radius="xl"
          shadow="xl"
          transition="macro-medium"
          overflow="hidden"
          {...rest}
          ref={setPanelRef}
          role="dialog"
          aria-modal="true"
          data-side={shownSide}
          className={classNames(
            styles.panel,
            styles[shownSide],
            styles[size],
            entered && styles.open,
            className,
          )}
          onKeyDown={onKeyDown}
        >
          {showHandle && (
            <Row
              fillWidth
              horizontal="center"
              paddingTop="8"
              aria-hidden="true"
              data-drawer-handle=""
            >
              <Row width="40" height="4" radius="full" background="neutral-alpha-strong" />
            </Row>
          )}
          <FocusTrap
            active={open}
            initialFocusRef={initialFocusRef}
            restoreFocus={false}
            className={styles.trap}
          >
            {showHeader && (
              <Row
                as="header"
                fillWidth
                paddingX="24"
                paddingTop="20"
                paddingBottom="12"
                gap="8"
                horizontal="between"
                vertical="start"
              >
                <Column gap="4" minWidth={0}>
                  {titleNode}
                  {description !== undefined && (
                    <Text
                      id={descriptionId}
                      textVariant="body-default-s"
                      onBackground="neutral-weak"
                    >
                      {description}
                    </Text>
                  )}
                </Column>
                {closeButton}
              </Row>
            )}
            {flush && title !== undefined && <VisuallyHidden id={titleId}>{title}</VisuallyHidden>}
            {flush && description !== undefined && (
              <VisuallyHidden id={descriptionId}>{description}</VisuallyHidden>
            )}
            {flush && closeButton && (
              <Flex
                position="absolute"
                top="12"
                right="12"
                zIndex={1}
                radius="m"
                background="overlay"
                className={styles.flushClose}
              >
                {closeButton}
              </Flex>
            )}
            <Column
              fillWidth
              flex={1}
              overflowY="auto"
              paddingX={flush ? undefined : "24"}
              paddingTop={flush || showHeader ? undefined : "24"}
              paddingBottom={flush ? undefined : "24"}
              className={showHeader ? styles.body : undefined}
            >
              {children}
            </Column>
            {footer && (
              <Row
                as="footer"
                fillWidth
                borderTop="neutral-medium"
                horizontal="end"
                padding="12"
                gap="8"
              >
                {footer}
              </Row>
            )}
          </FocusTrap>
        </Column>
      </Flex>
    </>,
    document.body,
  );

  return (
    <>
      {marker}
      {portal}
    </>
  );
};

Drawer.displayName = "Drawer";

export type { DrawerProps, DrawerSide, DrawerSize };
export { Drawer };

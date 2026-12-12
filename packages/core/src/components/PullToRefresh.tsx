"use client";

import type React from "react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { haptic } from "../utils/haptic.js";
import { Column } from "./Column.js";
import { Icon } from "./Icon.js";
import { Row } from "./Row.js";
import { Spinner } from "./Spinner.js";
import { VisuallyHidden } from "./VisuallyHidden.js";

interface PullToRefreshProps extends Omit<React.ComponentProps<typeof Column>, "children"> {
  /**
   * Called when a pull passes the threshold and is let go. While the promise
   * it returns is pending, the spinner stays; a plain return ends it at once.
   * In a Next.js app, `router.refresh()` reloads the server components.
   */
  onRefresh: () => unknown;
  /** How far, in px, the content must be pulled before letting go refreshes. Default 64. */
  threshold?: number;
  disabled?: boolean;
  /** Read out while it refreshes. Default "Refreshing". */
  refreshingLabel?: string;
  children?: ReactNode;
}

/** The finger travels this many px for every px the content moves: a rubber band. */
const RESISTANCE = 2.2;
/** Where the content rests while the spinner turns. */
const HOLD = 48;

/** Whether the page and every box between the touch and it are scrolled to the top. */
function atTop(target: Element) {
  if (window.scrollY > 0) return false;
  for (let node: Element | null = target; node; node = node.parentElement) {
    const el = node as HTMLElement;
    if (el.scrollTop > 0 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return false;
  }
  return true;
}

/**
 * Pull the content down from the top to reload it, as a native list does: it
 * follows the finger with resistance, an arrow turns once letting go would
 * refresh (with a haptic tick), and a spinner holds the content down until
 * `onRefresh` settles. Touch only, and only when everything above the touch is
 * scrolled to the top; a mouse and a keyboard reload the page their own way.
 * An installed web app has no reload button, so a screen whose data goes stale
 * wants this. Same idea as native's `Scroller onRefresh`.
 */
function PullToRefresh({
  onRefresh,
  threshold = 64,
  disabled = false,
  refreshingLabel = "Refreshing",
  children,
  ...column
}: PullToRefreshProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef({ onRefresh, threshold, refreshing });
  latest.current = { onRefresh, threshold, refreshing };

  useEffect(() => {
    const root = rootRef.current;
    if (disabled || !root) return;
    let startY: number | null = null;
    let pulling = false;
    let pull = 0;
    let armed = false;

    const show = (px: number, animate: boolean) => {
      const content = contentRef.current;
      const indicator = indicatorRef.current;
      if (!content || !indicator) return;
      const transition = animate
        ? "transform var(--transition-duration-macro-medium) var(--transition-eased)"
        : "none";
      content.style.transition = transition;
      indicator.style.transition = `${transition}, opacity var(--transition-duration-micro-medium) var(--transition-eased)`;
      content.style.transform = px ? `translateY(${px}px)` : "";
      indicator.style.transform = `translateY(${px - HOLD}px)`;
      indicator.style.opacity = px ? String(Math.min(1, px / latest.current.threshold)) : "0";
    };

    const onStart = (event: TouchEvent) => {
      if (latest.current.refreshing || event.touches.length !== 1) return;
      if (!atTop(event.target as Element)) return;
      startY = event.touches[0].clientY;
      pulling = false;
      pull = 0;
      armed = false;
    };

    const onMove = (event: TouchEvent) => {
      if (startY === null) return;
      const dy = event.touches[0].clientY - startY;
      if (!pulling) {
        if (dy < 6) {
          if (dy < -6) startY = null;
          return;
        }
        pulling = true;
      }
      event.preventDefault();
      pull = Math.max(0, dy / RESISTANCE);
      const nowArmed = pull >= latest.current.threshold;
      if (nowArmed !== armed) {
        armed = nowArmed;
        if (armed) haptic("threshold");
        if (arrowRef.current) arrowRef.current.style.transform = armed ? "rotate(180deg)" : "";
      }
      show(pull, false);
    };

    const onEnd = async () => {
      if (startY === null) return;
      startY = null;
      if (!pulling) return;
      pulling = false;
      if (!armed) {
        show(0, true);
        return;
      }
      setRefreshing(true);
      show(HOLD, true);
      try {
        await latest.current.onRefresh();
      } finally {
        setRefreshing(false);
        show(0, true);
        if (arrowRef.current) arrowRef.current.style.transform = "";
      }
    };

    root.addEventListener("touchstart", onStart, { passive: true });
    // Not passive: while it pulls, the page must not scroll or bounce as well.
    root.addEventListener("touchmove", onMove, { passive: false });
    root.addEventListener("touchend", onEnd);
    root.addEventListener("touchcancel", onEnd);
    return () => {
      root.removeEventListener("touchstart", onStart);
      root.removeEventListener("touchmove", onMove);
      root.removeEventListener("touchend", onEnd);
      root.removeEventListener("touchcancel", onEnd);
    };
  }, [disabled]);

  return (
    <Column ref={rootRef} fillWidth {...column}>
      <Row
        ref={indicatorRef}
        position="absolute"
        top="0"
        left="0"
        right="0"
        horizontal="center"
        pointerEvents="none"
        aria-hidden="true"
        data-pull-indicator=""
        style={{ opacity: 0, transform: `translateY(${-HOLD}px)` }}
      >
        <Row
          width="32"
          height="32"
          radius="full"
          center
          background="surface"
          border="neutral-alpha-medium"
          shadow="s"
        >
          {refreshing ? (
            <Spinner size="s" />
          ) : (
            <Row
              ref={arrowRef}
              center
              style={{
                transition:
                  "transform var(--transition-duration-micro-medium) var(--transition-eased)",
              }}
            >
              <Icon name="arrowDown" size="xs" onBackground="neutral-medium" />
            </Row>
          )}
        </Row>
      </Row>
      <Column ref={contentRef} fillWidth>
        {children}
      </Column>
      <VisuallyHidden role="status">{refreshing ? refreshingLabel : ""}</VisuallyHidden>
    </Column>
  );
}

PullToRefresh.displayName = "PullToRefresh";

export type { PullToRefreshProps };
export { PullToRefresh };

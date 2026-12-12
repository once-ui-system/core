"use client";

import { type RefObject, useEffect, useRef } from "react";

/** The edge a sheet sits on, and so the way it is pushed to close. */
type SwipeEdge = "left" | "right" | "top" | "bottom";

interface SwipeToCloseOptions {
  /** The panel that follows the finger. */
  ref: RefObject<HTMLElement | null>;
  edge: SwipeEdge;
  enabled: boolean;
  onClose: () => void;
  /**
   * The transform that puts the panel off screen, as its stylesheet's closed
   * state does. Letting go past the threshold sends it there before
   * `onClose`, so it carries on from the finger instead of jumping back first.
   */
  closedTransform: string;
  /** How long the panel takes to slide out, to put it back if it stays open. */
  exitMs: number;
}

/** Past this share of the panel's size, letting go closes it. */
const DISTANCE_SHARE = 0.3;
/** A flick this fast (px per ms) toward the edge closes it at any distance. */
const FLICK_SPEED = 0.5;
/** Travel before a touch counts as a drag rather than a tap. */
const SLOP = 6;

const AXIS: Record<SwipeEdge, { axis: "x" | "y"; sign: 1 | -1 }> = {
  bottom: { axis: "y", sign: 1 },
  top: { axis: "y", sign: -1 },
  right: { axis: "x", sign: 1 },
  left: { axis: "x", sign: -1 },
};

/** Text, sliders and anything marked `data-no-swipe` keep their own drags. */
const keepsTouch = (target: Element) =>
  !!target.closest(
    'input, textarea, select, [contenteditable="true"], [role="slider"], [data-no-swipe]',
  );

/**
 * Whether every scrolling box between the touch and the panel is already at
 * the end the finger is pulling from, so the drag can move the panel instead
 * of scrolling the content. A bottom sheet pulled down moves only once its
 * content is scrolled to the top, as a native sheet does.
 */
function atScrollStart(target: Element, panel: HTMLElement, edge: SwipeEdge) {
  for (
    let node: Element | null = target;
    node && node !== panel.parentElement;
    node = node.parentElement
  ) {
    const el = node as HTMLElement;
    const style = getComputedStyle(el);
    if (AXIS[edge].axis === "y") {
      if (!/(auto|scroll)/.test(style.overflowY) || el.scrollHeight <= el.clientHeight) continue;
      if (edge === "bottom" && el.scrollTop > 0) return false;
      if (edge === "top" && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return false;
    } else {
      if (!/(auto|scroll)/.test(style.overflowX) || el.scrollWidth <= el.clientWidth) continue;
      // A box that scrolls sideways keeps sideways drags.
      return false;
    }
  }
  return true;
}

/**
 * Drag a sheet toward its edge to close it: the panel follows the finger,
 * and letting go past a third of its size, or with a flick, closes it;
 * otherwise it springs back. Touch only: a mouse has the close button,
 * the overlay and Escape. Content that scrolls keeps the drag until it is
 * scrolled to its start.
 */
export function useSwipeToClose({
  ref,
  edge,
  enabled,
  onClose,
  closedTransform,
  exitMs,
}: SwipeToCloseOptions) {
  // Read at release time, so the listeners don't re-bind on every render.
  const latest = useRef({ onClose, closedTransform, exitMs });
  latest.current = { onClose, closedTransform, exitMs };

  useEffect(() => {
    const panel = ref.current;
    if (!enabled || !panel) return;
    const { axis, sign } = AXIS[edge];
    let start: { x: number; y: number; t: number } | null = null;
    let dragging = false;
    let offset = 0;
    let samples: { at: number; t: number }[] = [];
    let restore: ReturnType<typeof setTimeout> | undefined;

    const at = (touch: Touch) => (axis === "y" ? touch.clientY : touch.clientX);
    const across = (touch: Touch) => (axis === "y" ? touch.clientX : touch.clientY);
    const translate = (px: number) =>
      axis === "y" ? `translateY(${px}px)` : `translateX(${px}px)`;

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || keepsTouch(event.target as Element)) {
        start = null;
        return;
      }
      const touch = event.touches[0];
      start = { x: touch.clientX, y: touch.clientY, t: event.timeStamp };
      dragging = false;
      offset = 0;
      samples = [];
    };

    const onMove = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.touches[0];
      const along = (at(touch) - (axis === "y" ? start.y : start.x)) * sign;
      const cross = across(touch) - (axis === "y" ? start.x : start.y);
      if (!dragging) {
        if (Math.abs(along) < SLOP && Math.abs(cross) < SLOP) return;
        // Across the closing axis, or away from the edge: not ours.
        if (along <= 0 || Math.abs(cross) > Math.abs(along)) {
          start = null;
          return;
        }
        if (!atScrollStart(event.target as Element, panel, edge)) {
          start = null;
          return;
        }
        dragging = true;
        panel.style.transition = "none";
      }
      event.preventDefault();
      offset = Math.max(0, along);
      samples.push({ at: offset, t: event.timeStamp });
      if (samples.length > 5) samples.shift();
      panel.style.transform = translate(offset * sign);
    };

    const onEnd = () => {
      if (!start) return;
      start = null;
      if (!dragging) return;
      dragging = false;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const speed =
        first && last && last.t > first.t ? (last.at - first.at) / (last.t - first.t) : 0;
      const size = axis === "y" ? panel.offsetHeight : panel.offsetWidth;
      panel.style.removeProperty("transition");
      if (offset > size * DISTANCE_SHARE || speed > FLICK_SPEED) {
        panel.style.transform = latest.current.closedTransform;
        latest.current.onClose();
        // Still here once the exit is over: the owner kept it open.
        restore = setTimeout(
          () => panel.style.removeProperty("transform"),
          latest.current.exitMs + 50,
        );
      } else {
        panel.style.removeProperty("transform");
      }
    };

    panel.addEventListener("touchstart", onStart, { passive: true });
    // Not passive: a drag that moves the panel stops the page from scrolling.
    panel.addEventListener("touchmove", onMove, { passive: false });
    panel.addEventListener("touchend", onEnd);
    panel.addEventListener("touchcancel", onEnd);
    return () => {
      clearTimeout(restore);
      panel.removeEventListener("touchstart", onStart);
      panel.removeEventListener("touchmove", onMove);
      panel.removeEventListener("touchend", onEnd);
      panel.removeEventListener("touchcancel", onEnd);
      panel.style.removeProperty("transition");
      panel.style.removeProperty("transform");
    };
  }, [ref, edge, enabled]);
}

export type { SwipeEdge, SwipeToCloseOptions };

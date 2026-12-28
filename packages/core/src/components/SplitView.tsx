"use client";

import type React from "react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { type BreakpointKey, useLayout } from "../contexts/LayoutProvider.js";
import { isRtl, readingKey } from "../internal/direction.js";
import { useScrollableTabStop } from "../internal/scrollableTabStop.js";
import classNames from "../utils/cx.js";
import { Column } from "./Column.js";
import { Row } from "./Row.js";
import { SegmentedControl } from "./SegmentedControl.js";
import styles from "./SplitView.module.scss";

interface SplitViewProps extends React.ComponentProps<typeof Row> {
  leftPanel: ReactNode;
  rightPanel: ReactNode;
  /**
   * Tab labels for the collapsed layout. Without them the split still
   * collapses, but the tabs read "1" and "2" — so pass these whenever
   * `collapseBelow` is in play.
   */
  labels?: { left: string; right: string };
  /**
   * At or below this breakpoint the split becomes tabs showing one panel at a
   * time. A drag-resizable split is a poor pattern on a phone whichever way it
   * is oriented: the panes are too small to be useful at any ratio, and a
   * drag handle competes with page scrolling. Pass `false` to keep the split
   * at every size.
   */
  collapseBelow?: BreakpointKey | false;
  /**
   * The tab shown first once the split has collapsed. An editor opens on its
   * canvas (`"right"`), so a phone shows the work, not the layer list.
   */
  defaultPanel?: "left" | "right";
  /** Starting ratio for the first panel, 0–1. */
  defaultSplit?: number;
  minSplit?: number;
  maxSplit?: number;
  /**
   * What separates the panels. `"line"` (the default) is a hairline over their
   * whole length, for panels that touch. `"gap"` is an 8px gap with a short
   * grip that shows on hover, on focus and while dragging, for panels that are
   * rounded cards: a line would run past their corners.
   */
  divider?: "line" | "gap";
}

/**
 * Drag state for the divider.
 *
 * Pointer events rather than mouse events: `mousedown`/`mousemove` never fire
 * for touch, which is why the divider could not be dragged on a touch device at
 * all. Pointer events cover mouse, touch and pen in one path, and pointer
 * capture keeps the drag alive when the finger or cursor leaves the handle.
 */
function useResizeHandle(
  containerRef: React.RefObject<HTMLDivElement | null>,
  direction: "row" | "column",
  {
    defaultSplit,
    minSplit,
    maxSplit,
  }: { defaultSplit: number; minSplit: number; maxSplit: number },
) {
  const [splitRatio, setSplitRatio] = useState(defaultSplit);
  const [isDragging, setIsDragging] = useState(false);

  const applyClientPosition = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      // The first pane is on the right in RTL, so its share is measured from there.
      const ratio =
        direction === "row"
          ? isRtl(container)
            ? (rect.right - clientX) / rect.width
            : (clientX - rect.left) / rect.width
          : (clientY - rect.top) / rect.height;
      if (!Number.isFinite(ratio)) return;
      setSplitRatio(Math.max(minSplit, Math.min(maxSplit, ratio)));
    },
    [containerRef, direction, minSplit, maxSplit],
  );

  useEffect(() => {
    if (!isDragging) return;

    const onMove = (e: PointerEvent) => applyClientPosition(e.clientX, e.clientY);
    const onUp = () => setIsDragging(false);

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
    const previousCursor = document.body.style.cursor;
    const previousSelect = document.body.style.userSelect;
    document.body.style.cursor = direction === "row" ? "col-resize" : "row-resize";
    document.body.style.userSelect = "none";

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousSelect;
    };
  }, [isDragging, direction, applyClientPosition]);

  return { splitRatio, setSplitRatio, isDragging, setIsDragging, applyClientPosition };
}

function SplitView({
  leftPanel,
  rightPanel,
  labels,
  collapseBelow = "s",
  defaultPanel = "left",
  defaultSplit = 0.3,
  minSplit = 0.2,
  maxSplit = 0.8,
  divider = "line",
  ...flex
}: SplitViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // A panel whose content overflows scrolls, so it has to take focus.
  const leftScrollRef = useScrollableTabStop<HTMLDivElement>();
  const rightScrollRef = useScrollableTabStop<HTMLDivElement>();
  // From the prop when there is one: the computed style is only right once
  // the stylesheet that sets it has loaded, which can be after mount.
  const directionProp = flex.direction;
  const [direction, setDirection] = useState<"row" | "column">(
    directionProp?.startsWith("column") ? "column" : "row",
  );
  const { maxWidth } = useLayout();
  const [activePanel, setActivePanel] = useState<"left" | "right">(defaultPanel);

  const { splitRatio, setSplitRatio, isDragging, setIsDragging, applyClientPosition } =
    useResizeHandle(containerRef, direction, { defaultSplit, minSplit, maxSplit });

  useEffect(() => {
    const updateDirection = () => {
      if (!containerRef.current) return;
      const style = window.getComputedStyle(containerRef.current);
      // Not a flex box yet: the layout classes have not loaded, so the
      // computed direction says nothing. Keep what the prop says.
      if (!style.display.includes("flex")) {
        setDirection(directionProp?.startsWith("column") ? "column" : "row");
        return;
      }
      setDirection(style.flexDirection.startsWith("column") ? "column" : "row");
    };
    updateDirection();
    window.addEventListener("resize", updateDirection);
    // A breakpoint or a late stylesheet changes the layout without a window
    // resize; the container's own size changes with it.
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateDirection);
    if (containerRef.current) observer?.observe(containerRef.current);
    return () => {
      window.removeEventListener("resize", updateDirection);
      observer?.disconnect();
    };
  }, [directionProp]);

  const collapsed = collapseBelow !== false && maxWidth(collapseBelow);

  if (collapsed) {
    const leftLabel = labels?.left ?? "1";
    const rightLabel = labels?.right ?? "2";
    return (
      <Column fill gap="12" {...flex}>
        <SegmentedControl
          fillWidth
          buttons={[
            { value: "left", label: leftLabel },
            { value: "right", label: rightLabel },
          ]}
          value={activePanel}
          onValueChange={(value) => setActivePanel(value === "right" ? "right" : "left")}
        />
        <Column fill overflowY="auto" minHeight={0}>
          {activePanel === "left" ? leftPanel : rightPanel}
        </Column>
      </Column>
    );
  }

  const isHorizontal = direction === "row";
  const step = 0.05;

  return (
    <Row ref={containerRef} fill {...flex}>
      <Column
        ref={leftScrollRef}
        fill
        className="focus-ring"
        style={{
          [isHorizontal ? "width" : "height"]: `${splitRatio * 100}%`,
          [isHorizontal ? "minWidth" : "minHeight"]: 0,
          overflow: "auto",
        }}
      >
        {leftPanel}
      </Column>

      <Row
        fillHeight={isHorizontal}
        fillWidth={!isHorizontal}
        className={classNames(
          styles.handle,
          isHorizontal ? styles.vertical : styles.horizontal,
          divider === "gap" && styles.gap,
        )}
        data-dragging={isDragging ? "" : undefined}
        // Keyboard-operable: a pointer-only divider is unreachable without one.
        role="separator"
        aria-orientation={isHorizontal ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(splitRatio * 100)}
        aria-valuemin={Math.round(minSplit * 100)}
        aria-valuemax={Math.round(maxSplit * 100)}
        aria-label="Resize panels"
        tabIndex={0}
        onPointerDown={(event: React.PointerEvent) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setIsDragging(true);
          applyClientPosition(event.clientX, event.clientY);
        }}
        onKeyDown={(event: React.KeyboardEvent) => {
          const back = isHorizontal ? "ArrowLeft" : "ArrowUp";
          const forward = isHorizontal ? "ArrowRight" : "ArrowDown";
          const key = readingKey(event.key, event.currentTarget);
          if (key !== back && key !== forward) return;
          event.preventDefault();
          const next = splitRatio + (key === forward ? step : -step);
          setSplitRatio(Math.max(minSplit, Math.min(maxSplit, next)));
        }}
      />

      <Column
        ref={rightScrollRef}
        fill
        className="focus-ring"
        style={{
          [isHorizontal ? "width" : "height"]: `${(1 - splitRatio) * 100}%`,
          [isHorizontal ? "minWidth" : "minHeight"]: 0,
          overflow: "auto",
        }}
      >
        {rightPanel}
      </Column>
    </Row>
  );
}

SplitView.displayName = "SplitView";

export type { SplitViewProps };
export { SplitView };

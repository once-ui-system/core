"use client";

import type React from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useDataTheme } from "../../contexts/DataThemeProvider.js";
import styles from "./Chart.module.css";
import { DataTooltip } from "./DataTooltip.js";
import { LinearGradient } from "./Gradient.js";
import type {
  ChartAnnotation,
  ChartProps,
  ChartThreshold,
  ChartVariant,
  CurveType,
  DataPoint,
  DateConfig,
} from "./interfaces.js";
import { Legend } from "./Legend.js";
import { rowsByX } from "./utils/chartSeries.js";
import { formatDate } from "./utils/formatDate.js";
import { annotationIndex, markStroke, thresholdValues } from "./utils/marks.js";
import { placeTooltip } from "./utils/placeTooltip.js";
import {
  areaPath,
  barSlots,
  curvePath,
  extent,
  fixedTicks,
  linearScale,
  niceTicks,
  type Point,
  roundedRect,
  stackSeries,
  textWidth,
  thinTicks,
} from "./utils/scale.js";

/**
 * The size a plot draws at before it is measured: on the server, and in the
 * browser until the first layout. About a chart's plot at the default height
 * in a half-width column; the SVG stretches to its real box until then.
 */
export const DEFAULT_PLOT_SIZE = { width: 640, height: 320 };

type PlotSize = { width: number; height: number };

/**
 * The last size each chart measured, by its id. A chart's plot unmounts while
 * it loads, so without it every load drew the plot twice: once at
 * `DEFAULT_PLOT_SIZE`, then again at the measured size. Bounded, oldest out.
 */
const plotSizes = new Map<string, PlotSize>();

function rememberPlotSize(key: string, size: PlotSize) {
  plotSizes.delete(key);
  plotSizes.set(key, size);
  if (plotSizes.size > 200) plotSizes.delete(plotSizes.keys().next().value as string);
}

/**
 * Measures `ref`'s box and follows it as it resizes, starting from the size
 * the chart `key` measured last (or `DEFAULT_PLOT_SIZE`).
 *
 * A ResizeObserver does the measuring: it reports after the browser's own
 * layout, so mounting a chart no longer forces a layout of the whole page
 * from inside React's commit. Its first report is applied synchronously, so
 * the plot is never painted at the wrong size.
 */
export function usePlotSize(ref: React.RefObject<HTMLElement | null>, key?: string) {
  const [size, setSize] = useState<PlotSize>(
    () => (key && plotSizes.get(key)) || DEFAULT_PLOT_SIZE,
  );
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Fractional, as the box really is: rounding moved the scale by a pixel.
    const apply = (width: number, height: number, sync: boolean) => {
      if (!(width > 0 && height > 0)) return;
      if (key) rememberPlotSize(key, { width, height });
      const update = () =>
        setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
      if (sync) flushSync(update);
      else update();
    };
    if (typeof ResizeObserver === "undefined") {
      const { width, height } = el.getBoundingClientRect();
      apply(width, height, false);
      return;
    }
    let first = true;
    const observer = new ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.borderBoxSize?.[0];
      const { width, height } = box
        ? { width: box.inlineSize, height: box.blockSize }
        : el.getBoundingClientRect();
      apply(width, height, first);
      first = false;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, key]);
  return size;
}

/**
 * An element's border-box height, followed with a ResizeObserver instead of
 * read on every render (which forced a layout each time the chart rendered,
 * a hover included): `fallback` until it is laid out. `on` is whether the
 * element is rendered.
 */
function useElementHeight(ref: React.RefObject<HTMLElement | null>, fallback: number, on: boolean) {
  const [height, setHeight] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!on || !el || typeof ResizeObserver === "undefined") return;
    let first = true;
    const observer = new ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.borderBoxSize?.[0];
      const next = box ? box.blockSize : el.getBoundingClientRect().height;
      const update = () => setHeight((h) => (next > 0 && h !== next ? next : h));
      // The first report lands before the first paint, as the old read did.
      if (first) flushSync(update);
      else update();
      first = false;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, on]);
  return height;
}

/** The CSS custom properties that time a chart's entry animation. */
export function animationStyle(
  begin?: number,
  duration?: number,
  easing?: unknown,
): React.CSSProperties {
  return {
    ...(begin !== undefined ? { "--chart-delay": `${begin}ms` } : {}),
    ...(duration !== undefined ? { "--chart-duration": `${duration}ms` } : {}),
    ...(typeof easing === "string" ? { "--chart-easing": easing } : {}),
  } as React.CSSProperties;
}

export interface PlotSeries {
  key: string;
  label: string;
  /** A CSS colour. */
  color: string;
  kind: "area" | "bar";
}

type Corners = [number, number, number, number];

export interface CartesianPlotProps {
  /** Scopes the gradient and clip ids. */
  id: string;
  rows: readonly DataPoint[];
  xKey: string;
  series: PlotSeries[];
  variant: ChartVariant;
  /**
   * The chart has no `variant` of its own (it follows `dataStyle`): bars
   * then fill solid inside `data-emphasis="solid"`.
   */
  followEmphasis?: boolean;
  axis: NonNullable<ChartProps["axis"]>;
  grid: NonNullable<ChartProps["grid"]>;
  legend: {
    display: boolean;
    position: NonNullable<NonNullable<ChartProps["legend"]>["position"]>;
    direction?: "row" | "column";
  };
  tooltip: boolean;
  date?: DateConfig;
  format: { axis?: (value: number) => string; tooltip?: (value: number, key?: string) => string };
  /** The value axis' width; the category axis' when the bars lie down. */
  axisWidth: number;
  categoryWidth?: number;
  stack?: boolean | "percent";
  horizontal?: boolean;
  reverseX?: boolean;
  reverseY?: boolean;
  curve?: CurveType;
  xType?: "number" | "category";
  xDomain?: [number, number];
  /** Bar thickness in px, or `"fill"` for the band. */
  barSize?: number | "fill";
  barRadius?: (topmost: boolean) => Corners;
  /** Room between a stack's segments, in px. Each segment then rounds on its own. */
  stackGap?: number;
  /** The category axis draws its line (the line and composed charts' x axis does). */
  categoryAxisLine?: boolean;
  /** The category x axis' height, and the room between it and its labels. */
  xAxisHeight?: number;
  xTickMargin?: number;
  /** Bar charts shade the hovered band; the others draw a line. */
  cursor?: "line" | "band" | "none";
  /** Category names start at this inset beside horizontal bars. */
  categoryInset?: number;
  animation?: boolean;
  animationStyle?: React.CSSProperties;
  /** The key DataTooltip reads a label from when it has none. */
  tooltipDataKey?: string;
  thresholds?: readonly ChartThreshold[];
  annotations?: readonly ChartAnnotation[];
  /** The value axis' range, in place of one from zero to the data's top. */
  yDomain?: [number, number];
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * The plot of LineChart, BarChart and LineBarChart: axes, grid, areas and
 * bars in one SVG, sized to its box. It draws on the server at
 * `DEFAULT_PLOT_SIZE`, stretched to the box, and at its measured size once
 * the browser has laid it out. Tick labels are HTML placed by percentage, so
 * they stay crisp and line up with the grid either way.
 */
export function CartesianPlot({
  id,
  rows,
  xKey,
  series: allSeries,
  variant,
  followEmphasis = false,
  axis,
  grid,
  legend,
  tooltip,
  date,
  format,
  axisWidth,
  categoryWidth = 64,
  stack = false,
  horizontal = false,
  reverseX = false,
  reverseY = false,
  curve = "linear",
  xType = "category",
  xDomain,
  barSize = 40,
  barRadius = () => [6, 6, 6, 6],
  stackGap = 2,
  categoryAxisLine = true,
  xAxisHeight = 32,
  xTickMargin = 6,
  cursor = "line",
  categoryInset = 20,
  animation = true,
  animationStyle: timing,
  tooltipDataKey,
  thresholds = [],
  annotations = [],
  yDomain,
}: CartesianPlotProps) {
  const {
    tick: { fill: tickFill, fontSize, line: tickLine },
    axis: { stroke: axisStroke },
  } = useDataTheme();
  const ref = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const { width: W, height: H } = usePlotSize(ref, id);
  const [hidden, setHidden] = useState<string[]>([]);
  const [active, setActive] = useState<{ index: number; y?: number } | null>(null);

  const series = allSeries.filter((s) => !hidden.includes(s.key));
  const hasBars = allSeries.some((s) => s.kind === "bar");
  const showX = axis === "x" || axis === "both";
  const showY = axis === "y" || axis === "both";
  const catShown = horizontal ? showY : showX;
  const valShown = horizontal ? showX : showY;
  const numericX = !horizontal && xType === "number";
  const rowsAtX = useMemo(() => rowsByX(rows, xKey), [rows, xKey]);
  const label = (value: unknown, row?: DataPoint) =>
    String(formatDate(value, date, row ?? rowsAtX.get(value)) ?? "");

  // The frame: axes take fixed room at the edges, a bottom legend 40px under them.
  const xAxisRoom = horizontal ? (valShown ? 32 : 0) : catShown ? xAxisHeight : 0;
  const yAxisRoom = horizontal ? (catShown ? categoryWidth : 0) : valShown ? axisWidth : 0;
  // A bottom legend keeps its wrapper's height clear: 40px of static space,
  // measured once laid out, as that space scales with the density.
  const legendRef = useRef<HTMLDivElement>(null);
  const legendRoom = useElementHeight(legendRef, 40, legend.display);
  const legendBottom = legend.display && legend.position.startsWith("bottom") ? legendRoom : 0;
  const left = reverseY ? 0 : yAxisRoom;
  const top = reverseX ? xAxisRoom : 0;
  const plot = {
    x: left,
    y: top,
    w: Math.max(1, W - yAxisRoom),
    h: Math.max(1, H - xAxisRoom - legendBottom),
  };
  // The top 40px stay clear for the legend, over a shown value axis (or any bars lying down).
  const padTop = horizontal ? (legend.display ? 40 : 0) : valShown ? 40 : 0;

  // Values: stacked bands, or each series from zero.
  const percent = stack === "percent";
  const bands = useMemo(
    () =>
      stack
        ? stackSeries(
            rows,
            series.map((s) => s.key),
            percent,
          )
        : series.map((s) =>
            rows.map((row): [number, number] => [
              0,
              isNum(row[s.key]) ? (row[s.key] as number) : NaN,
            ]),
          ),
    [rows, series, stack, percent],
  );
  // The value axis reaches every threshold too, so a limit is never off the plot.
  const limits = useMemo(() => thresholdValues(thresholds), [thresholds]);
  const ticks = useMemo(() => {
    if (percent) return niceTicks(0, 1);
    if (yDomain) return fixedTicks(yDomain[0], yDomain[1]);
    return niceTicks(...extent([...bands.flat(2), ...limits]));
  }, [bands, percent, limits, yDomain]);
  const domain: [number, number] = [ticks[0], ticks[ticks.length - 1]];
  const valueRange: [number, number] = horizontal
    ? [plot.x, plot.x + plot.w]
    : [plot.y + plot.h, plot.y + padTop];
  const value = linearScale(domain, valueRange);
  const base = value(Math.min(Math.max(0, domain[0]), domain[1]));

  // Categories: bands when there are bars, points otherwise, or a number line.
  const catStart = horizontal ? plot.y + padTop : plot.x;
  const catLength = horizontal ? plot.h - padTop : plot.w;
  const n = rows.length;
  const band = catLength / Math.max(1, n);
  const xValues = numericX ? rows.map((row) => Number(row[xKey])) : [];
  const xTicksNumeric = numericX
    ? xDomain
      ? fixedTicks(xDomain[0], xDomain[1])
      : niceTicks(Math.min(...xValues), Math.max(...xValues))
    : [];
  const xNum = numericX
    ? linearScale(xDomain ?? [xTicksNumeric[0], xTicksNumeric[xTicksNumeric.length - 1]], [
        plot.x,
        plot.x + plot.w,
      ])
    : undefined;
  const at = (i: number) =>
    xNum
      ? xNum(xValues[i])
      : hasBars
        ? catStart + band * (i + 0.5)
        : n > 1
          ? catStart + (i * catLength) / (n - 1)
          : catStart + catLength / 2;
  const centres = rows.map((_, i) => at(i));

  // Bars: a slot per series in each band, or one slot a stack shares.
  const bars = series.filter((s) => s.kind === "bar");
  const slots = barSlots(band, stack ? 1 : bars.length, barSize);

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const tickStyle: React.CSSProperties = { color: tickFill, fontSize };

  // Category labels, thinned to what fits, as recharts' `preserveEnd` does.
  // The grid's vertical lines follow the labels that are kept, as recharts' did.
  const catTicks = (() => {
    if (horizontal)
      return rows.map((row, i) => ({
        index: i,
        at: centres[i],
        line: centres[i],
        text: label(row[xKey], row),
      }));
    const values = numericX ? xTicksNumeric : rows.map((row) => row[xKey]);
    const coords = numericX
      ? xTicksNumeric.map((v) => (xNum as (v: number) => number)(v))
      : centres;
    const texts = values.map((v, i) => label(v, numericX ? undefined : rows[i]));
    return thinTicks(
      coords,
      texts.map((t) => textWidth(t, fontSize)),
      0,
      W,
    ).map((t) => ({ ...t, line: coords[t.index], text: texts[t.index] }));
  })();
  const catLabels = catShown ? catTicks : [];

  const plotBottom = plot.y + plot.h;
  const plotRight = plot.x + plot.w;
  const valueAxisAt = horizontal ? (reverseX ? plot.y : plotBottom) : reverseY ? plotRight : plot.x;
  const catAxisAt = horizontal ? (reverseY ? plotRight : plot.x) : reverseX ? plot.y : plotBottom;

  // Interaction: the row under the pointer, or the one the arrow keys reach.
  const indexAt = (pos: number) => {
    if (n === 0) return null;
    let best = 0;
    for (let i = 1; i < n; i++) {
      if (Math.abs(centres[i] - pos) < Math.abs(centres[best] - pos)) best = i;
    }
    return best;
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (!tooltip) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const y = ((event.clientY - box.top) / box.height) * H;
    const inside = x >= plot.x && x <= plotRight && y >= plot.y && y <= plotBottom;
    const index = inside ? indexAt(horizontal ? y : x) : null;
    setActive(index === null ? null : { index, y: horizontal ? x : y });
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!tooltip || n === 0) return;
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    const current = active?.index ?? (step > 0 ? -1 : n);
    let next: number | null = null;
    if (step) next = Math.min(n - 1, Math.max(0, current + step));
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    else if (event.key === "Escape") return setActive(null);
    if (next === null) return;
    event.preventDefault();
    setActive({ index: next });
  };

  const activeRow = active && active.index < n ? rows[active.index] : undefined;

  // Keep the tooltip inside the plot: beside the point, flipped at the edge.
  useLayoutEffect(() => {
    const el = tooltipRef.current;
    const box = ref.current;
    if (!el || !box || !active) return;
    const sx = box.clientWidth / W || 1;
    const sy = box.clientHeight / H || 1;
    const c = centres[active.index] ?? 0;
    const x = (horizontal ? (active.y ?? plot.x + plot.w / 2) : c) * sx;
    const y = (horizontal ? c : (active.y ?? plot.y + padTop)) * sy;
    placeTooltip(el, box, x, y);
  });

  const gradient = (i: number) => `barGradient${id}${i}`;
  const areaKeys = series.filter((s) => s.kind === "area");
  const dataSeries = allSeries.map((s, i) => ({ ...s, i }));
  const visible = dataSeries.filter((s) => !hidden.includes(s.key));
  const shift = "translate(0, -1)";
  const topmostBar = bars[bars.length - 1]?.key;

  const areaLayer = visible
    .filter((s) => s.kind === "area")
    .map((s) => {
      const b = bands[series.findIndex((x) => x.key === s.key)];
      // Runs of rows with a value; a missing one breaks the line, as recharts did.
      const runs: number[][] = [[]];
      rows.forEach((row, i) => {
        if (isNum(row[s.key])) runs[runs.length - 1].push(i);
        else if (runs[runs.length - 1].length) runs.push([]);
      });
      let fill = "";
      let line = "";
      for (const run of runs.filter((r) => r.length)) {
        const topPts: Point[] = run.map((i) => [centres[i], value(b[i][1])]);
        const basePts: Point[] = run.map((i) => [centres[i], stack ? value(b[i][0]) : base]);
        fill += areaPath(topPts, basePts, curve);
        line += curvePath(topPts, curve);
      }
      return (
        <g key={s.key} transform={shift}>
          {variant !== "outline" && (
            <path d={fill} fill={`url(#${gradient(s.i)})`} fillOpacity={0.6} stroke="none" />
          )}
          <path d={line} fill="none" stroke={s.color} strokeWidth={1} />
        </g>
      );
    });

  const barLayer = visible
    .filter((s) => s.kind === "bar")
    .map((s) => {
      const b = bands[series.findIndex((x) => x.key === s.key)];
      const slot = slots[stack ? 0 : bars.findIndex((x) => x.key === s.key)];
      const corners = barRadius(!stack || s.key === topmostBar);
      const segment = (i: number) => {
        const [v0, v1] = b[i];
        if (!isNum(v1) || v0 === v1 || !slot) return null;
        const from = catStart + band * i + slot.offset;
        if (!stack || stackGap <= 0) {
          const a = value(v0);
          const z = value(v1);
          return horizontal
            ? roundedRect(Math.min(a, z), from, Math.abs(z - a), slot.size, corners)
            : roundedRect(from, Math.min(a, z), slot.size, Math.abs(z - a), corners);
        }
        // A gapped stack: every segment is its own rounded bar. An end on the
        // baseline stays square; an end that meets another segment steps back
        // half the gap.
        const r = Math.max(...barRadius(true));
        const meets = (v: number) =>
          visible.some((o) => {
            if (o.key === s.key || o.kind !== "bar") return false;
            const [o0, o1] = bands[series.findIndex((x) => x.key === o.key)][i];
            return isNum(o1) && o0 !== o1 && (o0 === v || o1 === v);
          });
        const end = (v: number) => {
          const px = value(v);
          if (v === 0) return { px, r: 0 };
          return { px, r, inset: meets(v) ? stackGap / 2 : 0 };
        };
        const [p, q] = [end(v0), end(v1)].sort((x, y) => x.px - y.px);
        const lo = p.px + (p.inset ?? 0);
        const hi = q.px - (q.inset ?? 0);
        if (hi <= lo) return null;
        // p is the left (horizontal) or top (vertical) end on screen.
        return horizontal
          ? roundedRect(lo, from, hi - lo, slot.size, [p.r, q.r, q.r, p.r])
          : roundedRect(from, lo, slot.size, hi - lo, [p.r, p.r, q.r, q.r]);
      };
      return (
        <g key={s.key} transform={shift}>
          {rows.map((_, i) => {
            const d = segment(i);
            if (!d) return null;
            return (
              <path
                // biome-ignore lint/suspicious/noArrayIndexKey: a bar's place is its row.
                key={i}
                d={d}
                fill={`url(#${gradient(s.i)})`}
                stroke={s.color}
                strokeWidth={1}
              />
            );
          })}
        </g>
      );
    });

  const valueTickAt = (t: number) => value(t);
  const gridH = horizontal ? centres : ticks.map(valueTickAt);
  const gridV = horizontal ? ticks.map(valueTickAt) : catTicks.map((t) => t.line);
  // The vertical lines stop under a legend at the top, in the room kept clear
  // for it, so they never run through its words.
  const gridTop =
    legend.display && legend.position.startsWith("top") ? plot.y + padTop : plot.y;
  const valueLabel = (t: number) => (format.axis ? format.axis(t) : String(t));

  // Thresholds: bands behind the data, lines over it, each labelled in the plot.
  const valueLo = horizontal ? plot.x : plot.y + plot.h;
  const valueHi = horizontal ? plot.x + plot.w : plot.y + padTop;
  const clampValue = (v: number) => value(Math.min(domain[1], Math.max(domain[0], v)));
  type Mark = {
    i: number;
    t: ChartThreshold;
    stroke: ReturnType<typeof markStroke>;
    kind: "line" | "band";
    at: number;
    a: number;
    b: number;
  };
  const marks = thresholds.flatMap((t, i): Mark[] => {
    const stroke = markStroke(t.tone);
    if (isNum(t.value)) {
      return [{ i, t, stroke, kind: "line", at: value(t.value), a: 0, b: 0 }];
    }
    if (!isNum(t.from) && !isNum(t.to)) return [];
    const a = isNum(t.from) ? clampValue(t.from) : valueLo;
    const b = isNum(t.to) ? clampValue(t.to) : valueHi;
    return [{ i, t, stroke, kind: "band", at: b, a, b }];
  });
  const hatchId = (i: number) => `hatch${id}${i}`;
  const bandLayer = marks
    .filter((m) => m.kind === "band")
    .map((m) => {
      const lo = Math.min(m.a, m.b);
      const size = Math.abs(m.b - m.a);
      const rect = horizontal
        ? { x: lo, y: catStart, width: size, height: catLength }
        : { x: plot.x, y: lo, width: plot.w, height: size };
      return (
        <g key={`band${m.i}`} data-threshold={m.t.tone ?? "warning"}>
          <rect {...rect} fill={m.stroke.fill} />
          {m.stroke.hatch && <rect {...rect} fill={`url(#${hatchId(m.i)})`} />}
          {/* The band's edges, drawn as its tone's line. */}
          {[m.a, m.b].map((edge, k) =>
            (k === 0 ? isNum(m.t.from) : isNum(m.t.to)) ? (
              <line
                // biome-ignore lint/suspicious/noArrayIndexKey: the two edges are the lower and the upper.
                key={k}
                {...(horizontal
                  ? { x1: edge, x2: edge, y1: catStart, y2: catStart + catLength }
                  : { x1: plot.x, x2: plotRight, y1: edge, y2: edge })}
                stroke={m.stroke.color}
                strokeWidth={m.stroke.width}
                strokeDasharray={m.stroke.dash}
              />
            ) : null,
          )}
        </g>
      );
    });
  const lineLayer = marks
    .filter((m) => m.kind === "line")
    .map((m) => (
      <line
        key={`line${m.i}`}
        data-threshold={m.t.tone ?? "warning"}
        {...(horizontal
          ? { x1: m.at, x2: m.at, y1: catStart, y2: catStart + catLength }
          : { x1: plot.x, x2: plotRight, y1: m.at, y2: m.at })}
        stroke={m.stroke.color}
        strokeWidth={m.stroke.width}
        strokeDasharray={m.stroke.dash}
      />
    ));
  const notes = annotations.flatMap((a, i) => {
    const index = annotationIndex(rows, xKey, a);
    if (index < 0) return [];
    return [{ i, a, at: centres[index], stroke: markStroke(a.tone ?? "neutral") }];
  });
  const noteLayer = notes.map((n) => (
    <line
      key={`note${n.i}`}
      data-annotation={n.a.tone ?? "neutral"}
      {...(horizontal
        ? { x1: plot.x, x2: plotRight, y1: n.at, y2: n.at }
        : { x1: n.at, x2: n.at, y1: plot.y + padTop, y2: plotBottom })}
      stroke={n.stroke.color}
      strokeWidth={Math.max(1, n.stroke.width)}
      strokeDasharray={n.stroke.dash ?? "4 3"}
    />
  ));

  const activeAt = activeRow ? centres[active?.index ?? 0] : undefined;
  const legendTop = legend.position.startsWith("top");
  const legendCenter = legend.position.endsWith("center");

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys move the tooltip between rows.
    <div
      ref={ref}
      className={styles.plot}
      tabIndex={tooltip && n > 0 ? 0 : undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(null)}
    >
      <svg
        className={styles.svg}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {dataSeries.map((s) => (
            <LinearGradient
              key={s.key}
              id={gradient(s.i)}
              variant={variant}
              color={s.color}
              followEmphasis={followEmphasis && s.kind === "bar"}
            />
          ))}
          {marks.map((m) =>
            m.kind === "band" && m.stroke.hatch ? (
              <pattern
                key={m.i}
                id={hatchId(m.i)}
                width={m.stroke.hatch.gap}
                height={m.stroke.hatch.gap}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1={0}
                  x2={0}
                  y1={0}
                  y2={m.stroke.hatch.gap}
                  stroke={m.stroke.hatch.color}
                  strokeWidth={1.5}
                />
              </pattern>
            ) : null,
          )}
          <clipPath id={`plot${id}`}>
            <rect x={plot.x - 1} y={plot.y - 2} width={plot.w + 2} height={plot.h + 3} />
          </clipPath>
        </defs>
        <g stroke="var(--neutral-alpha-weak)">
          {(grid === "y" || grid === "both") &&
            gridH.map((y, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: grid lines have no id but their place.
              <line key={`h${i}`} x1={plot.x} x2={plotRight} y1={y} y2={y} />
            ))}
          {(grid === "x" || grid === "both") &&
            gridV.map((x, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: grid lines have no id but their place.
              <line key={`v${i}`} x1={x} x2={x} y1={gridTop} y2={plotBottom} />
            ))}
        </g>
        {bandLayer.length > 0 && <g clipPath={`url(#plot${id})`}>{bandLayer}</g>}
        {areaLayer.length > 0 && (
          <g clipPath={`url(#plot${id})`}>
            <g className={animation ? styles.reveal : undefined} style={timing}>
              {areaLayer}
            </g>
          </g>
        )}
        {activeAt !== undefined && cursor === "band" && (
          <rect
            x={horizontal ? plot.x : catStart + band * (active?.index ?? 0)}
            y={horizontal ? catStart + band * (active?.index ?? 0) : plot.y}
            width={horizontal ? plot.w : band}
            height={horizontal ? band : plot.h}
            fill="var(--neutral-alpha-weak)"
          />
        )}
        {barLayer.length > 0 && (
          <g clipPath={`url(#plot${id})`}>
            <g
              className={animation ? (horizontal ? styles.growX : styles.grow) : undefined}
              style={{ "--chart-duration": "400ms", ...timing } as React.CSSProperties}
            >
              {barLayer}
            </g>
          </g>
        )}
        {(lineLayer.length > 0 || noteLayer.length > 0) && (
          <g clipPath={`url(#plot${id})`}>
            {lineLayer}
            {noteLayer}
          </g>
        )}
        <g stroke={axisStroke} fill="none">
          {valShown &&
            (horizontal ? (
              <line x1={plot.x} x2={plotRight} y1={valueAxisAt} y2={valueAxisAt} />
            ) : (
              <line x1={valueAxisAt} x2={valueAxisAt} y1={plot.y} y2={plotBottom} />
            ))}
          {catShown && categoryAxisLine && !horizontal && (
            <line x1={plot.x} x2={plotRight} y1={catAxisAt} y2={catAxisAt} />
          )}
          {tickLine &&
            valShown &&
            ticks.map((t) => {
              const p = value(t);
              const o = horizontal ? (reverseX ? -6 : 6) : reverseY ? 6 : -6;
              return horizontal ? (
                <line key={t} x1={p} x2={p} y1={valueAxisAt} y2={valueAxisAt + o} />
              ) : (
                <line key={t} x1={valueAxisAt} x2={valueAxisAt + o} y1={p} y2={p} />
              );
            })}
        </g>
        {activeAt !== undefined && cursor === "line" && (
          <line
            x1={activeAt}
            x2={activeAt}
            y1={plot.y}
            y2={plotBottom}
            stroke="var(--neutral-border-strong)"
            strokeWidth={1}
          />
        )}
        {activeRow &&
          cursor === "line" &&
          areaKeys.map((s) => {
            const b = bands[series.indexOf(s)];
            const v = b?.[active?.index ?? 0]?.[1];
            if (!isNum(v)) return null;
            return (
              <circle
                key={s.key}
                cx={activeAt}
                cy={value(v) - 1}
                r={4}
                fill={s.color}
                stroke="var(--background)"
                strokeWidth={0}
              />
            );
          })}
      </svg>
      {valShown &&
        ticks.map((t) => {
          const p = value(t);
          const style: React.CSSProperties = horizontal
            ? {
                left: pct(p, W),
                transform: "translateX(-50%)",
                top: reverseX ? undefined : pct(valueAxisAt + 6 + 2 - 1, H),
                bottom: reverseX ? pct(H - (valueAxisAt - 8), H) : undefined,
              }
            : {
                top: pct(p, H),
                transform: "translateY(-50%)",
                ...(reverseY
                  ? { left: pct(valueAxisAt + 8, W) }
                  : { right: pct(W - (valueAxisAt - 8), W) }),
              };
          return (
            <span key={t} className={styles.tick} style={{ ...tickStyle, ...style }}>
              {valueLabel(t)}
            </span>
          );
        })}
      {catLabels.map(({ index, at: c, text }) => {
        const style: React.CSSProperties = horizontal
          ? {
              top: pct(c, H),
              transform: "translateY(-50%)",
              ...(reverseY ? { left: pct(catAxisAt + 8, W) } : { left: categoryInset }),
            }
          : {
              left: pct(c, W),
              transform: "translateX(-50%)",
              ...(reverseX
                ? { bottom: pct(H - (catAxisAt - 6 - xTickMargin), H) }
                : { top: pct(catAxisAt + 6 + xTickMargin - 1, H) }),
            };
        return (
          <span key={index} className={styles.tick} style={{ ...tickStyle, ...style }}>
            {text}
          </span>
        );
      })}
      {marks.map((m) => {
        // Inside the plot, at the far end of the value axis' cross line: just
        // over a line, just inside a band's upper edge.
        const style: React.CSSProperties = horizontal
          ? {
              left: pct(m.at, W),
              top: pct(catStart, H),
              transform: m.kind === "band" ? "translateX(calc(-100% - 4px))" : "translateX(4px)",
            }
          : {
              right: pct(W - plotRight + 4, W),
              top: pct(m.at, H),
              transform: m.kind === "band" ? "translateY(2px)" : "translateY(calc(-100% - 2px))",
            };
        return (
          <span
            key={`mark${m.i}`}
            className={styles.markLabel}
            data-tone={m.t.tone ?? "warning"}
            style={{ ...style, fontSize, color: m.stroke.text }}
          >
            {m.t.label}
          </span>
        );
      })}
      {notes.map((n) => {
        const style: React.CSSProperties = horizontal
          ? { right: pct(W - plotRight + 4, W), top: pct(n.at, H), transform: "translateY(-100%)" }
          : { left: pct(n.at + 4, W), top: pct(plot.y + padTop, H) };
        return (
          <span
            key={`noteLabel${n.i}`}
            className={styles.markLabel}
            data-tone={n.a.tone ?? "neutral"}
            style={{ ...style, fontSize, color: n.stroke.text }}
          >
            {n.a.label}
          </span>
        );
      })}
      {legend.display && (
        <div
          ref={legendRef}
          style={{
            position: "absolute",
            top: legendTop ? (reverseX ? 32 : 0) : undefined,
            bottom: legendTop ? undefined : 0,
            paddingBottom: legendTop ? undefined : "var(--static-space-40)",
            left: showY && legendCenter ? "var(--static-space-64)" : 0,
            right: 0,
          }}
        >
          <Legend
            axisWidth={horizontal ? categoryWidth : axisWidth}
            payload={allSeries.map((s) => ({ value: s.label, color: s.color }))}
            reverseY={reverseY}
            labels={axis}
            position={legend.position}
            direction={legend.direction}
            variant={variant}
            hidden={allSeries.map((s) => hidden.includes(s.key))}
            onHiddenChange={
              allSeries.length > 1
                ? (next) => setHidden(allSeries.filter((_, i) => next[i]).map((s) => s.key))
                : undefined
            }
          />
        </div>
      )}
      {tooltip && activeRow && (
        <div ref={tooltipRef} className={styles.tooltip}>
          <DataTooltip
            active
            label={activeRow[xKey] as string | number}
            payload={series.map((s) => ({
              name: s.label,
              value: activeRow[s.key],
              color: s.color,
              dataKey: s.key,
              payload: activeRow,
            }))}
            variant={variant}
            date={date}
            dataKey={tooltipDataKey}
            formatValue={format.tooltip}
          />
        </div>
      )}
    </div>
  );
}

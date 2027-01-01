import { useState } from "react";
import { View } from "react-native";
import Svg, { Defs, Path, RadialGradient, Stop } from "react-native-svg";
import { ChartFrame } from "./ChartFrame";
import { useDataColor } from "./colors";
import { DataTooltip } from "./DataTooltip";
import type { ChartProps, DataPoint, SeriesKey } from "./interfaces";
import { useGradientId } from "./Swatch";
import {
  filterByDate,
  getDistributedColor,
  roundedSectorPath,
  sectorPath,
  sliceSweeps,
} from "./scale";
import { chartFormatter } from "./valueFormat";

export interface PieChartProps<T extends object = DataPoint>
  extends Omit<ChartProps, "data" | "series" | "grid" | "axis"> {
  /** One row per slice. A row's `color` sets its slice's; without one it gets a distinct scheme. */
  data: readonly T[];
  /** The row key that sizes each slice. Default `"value"`. */
  dataKey?: SeriesKey<T>;
  /** The row key that names each slice. Default `"name"`. */
  nameKey?: SeriesKey<T>;
  /** The pie's radii, in percent of the largest circle that fits. `inner` above 0 makes a ring. */
  ring?: { inner: number; outer: number };
  /** The pie's middle, in percent of the plot. */
  origo?: { x: number; y: number };
  /** Room between a ring's slices, in points. A full pie ignores it. */
  gap?: number;
  /** How round a ring's slices are at their corners, in points. A full pie ignores it. */
  cornerRadius?: number;
  /** Draws the slices and the legend largest first. Each row keeps its colour. */
  sort?: boolean;
}

/** Recharts' margin round the pie. */
const MARGIN = 5;

/**
 * Core's `PieChart`: a slice per row, on a card with a header and a legend.
 * Tap a slice for its value; a screen reader hears every slice with its share.
 */
export function PieChart<T extends object = DataPoint>({
  title,
  description,
  data,
  date,
  emptyState,
  errorState,
  error = false,
  loading = false,
  tooltip = true,
  legend = {},
  variant = "gradient",
  ring = { inner: 0, outer: 80 },
  origo = { x: 50, y: 50 },
  gap = 2,
  cornerRadius = 4,
  sort = false,
  dataKey = "value" as SeriesKey<T>,
  nameKey = "name" as SeriesKey<T>,
  valueFormat,
  locale,
  "data-viz-style": mode,
  ...flex
}: PieChartProps<T>) {
  const toColor = useDataColor(mode);
  const gradientId = useGradientId("pie");
  const [selected, setSelected] = useState<number | null>(null);
  const write = chartFormatter(valueFormat, locale);
  const rows = filterByDate(data as readonly object[] as DataPoint[], "date", date);

  const parts = rows.map((row, i) => {
    const v = row[dataKey];
    return {
      name: String(row[nameKey] ?? ""),
      value: typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0,
      color: toColor(String(row.color || getDistributedColor(i, rows.length))),
    };
  });
  // After the colours are given out, so each row keeps its own.
  if (sort) parts.sort((a, b) => b.value - a.value);
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const spoken = parts
    .filter((s) => s.value > 0)
    .map((s) => `${s.name} ${write(s.value)}, ${Math.round((s.value / total) * 100)}%`)
    .join("; ");

  return (
    <ChartFrame
      title={title}
      description={description}
      legend={{ position: "bottom-center", ...legend }}
      legendItems={parts.map((s) => ({ value: s.name, color: s.color }))}
      variant={variant}
      loading={loading}
      error={error}
      empty={rows.length === 0}
      emptyState={emptyState}
      errorState={errorState}
      {...flex}
    >
      {({ width, height }) => {
        const cx = MARGIN + ((width - MARGIN * 2) * origo.x) / 100;
        const cy = MARGIN + ((height - MARGIN * 2) * origo.y) / 100;
        const max = Math.max(0, Math.min(width, height) - MARGIN * 2) / 2;
        const inner = (ring.inner / 100) * max;
        const outer = (ring.outer / 100) * max;
        // Wide enough for 2 points of slice beside its gap at a ring's inner edge.
        const across = inner > 0 ? gap / 2 + 1 : 1;
        const thinnest = (Math.asin(Math.min(1, across / (inner || outer || 1))) * 360) / Math.PI;
        const sweeps = sliceSweeps(
          parts.map((part) => part.value),
          thinnest,
        );
        let angle = 0;
        const slices = parts.map((part, i) => {
          const start = angle;
          angle += sweeps[i];
          return { ...part, start, sweep: sweeps[i] };
        });
        const shown = selected === null ? undefined : slices[selected];
        const middle = shown ? (-(shown.start + shown.sweep / 2) * Math.PI) / 180 : 0;
        const x = cx + ((inner + outer) / 2) * Math.cos(middle);
        const y = cy + ((inner + outer) / 2) * Math.sin(middle);
        return (
          <View accessible accessibilityRole="image" accessibilityLabel={spoken}>
            <Svg width={width} height={height}>
              <Defs>
                {slices.map((s, i) => (
                  <RadialGradient
                    // biome-ignore lint/suspicious/noArrayIndexKey: slices have no id but their place
                    key={i}
                    id={`${gradientId}${i}`}
                    gradientUnits="userSpaceOnUse"
                    cx={cx}
                    cy={cy}
                    r={(width + height) / 4}
                  >
                    <Stop offset="0" stopColor={s.color} stopOpacity={1} />
                    <Stop offset="1" stopColor={s.color} stopOpacity={0} />
                  </RadialGradient>
                ))}
              </Defs>
              {slices.map((s, i) =>
                s.sweep > 0 ? (
                  <Path
                    // biome-ignore lint/suspicious/noArrayIndexKey: slices have no id but their place
                    key={i}
                    testID={`slice-${i}`}
                    d={
                      inner > 0 && s.sweep < 360 && (gap > 0 || cornerRadius > 0)
                        ? roundedSectorPath(
                            cx,
                            cy,
                            inner,
                            outer,
                            s.start,
                            s.start + s.sweep,
                            gap,
                            cornerRadius,
                          )
                        : sectorPath(cx, cy, inner, outer, s.start, s.start + s.sweep)
                    }
                    // A see-through fill still takes the tap, which "none" would not.
                    fill={
                      variant === "outline"
                        ? "transparent"
                        : variant === "flat"
                          ? s.color
                          : `url(#${gradientId}${i})`
                    }
                    stroke={s.color}
                    strokeWidth={variant === "outline" || selected === i ? 2 : 1}
                    onPress={tooltip ? () => setSelected(selected === i ? null : i) : undefined}
                  />
                ) : null,
              )}
            </Svg>
            {tooltip && shown && shown.sweep > 0 && (
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  maxWidth: Math.max(160, width * 0.6),
                  // Beside the slice's middle, on the side with more room.
                  ...(x < width / 2 ? { left: x + 12 } : { right: width - x + 12 }),
                  ...(y < height / 2 ? { top: y + 4 } : { bottom: height - y + 4 }),
                }}
              >
                <DataTooltip
                  payload={[{ name: shown.name, value: shown.value, color: shown.color }]}
                  variant={variant}
                  formatValue={write}
                />
              </View>
            )}
          </View>
        );
      }}
    </ChartFrame>
  );
}

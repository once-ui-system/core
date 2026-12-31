import { useState } from "react";
import { type LayoutChangeEvent, View, type ViewProps } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useWords } from "../../labels/useLabels";
import type { ComponentWords } from "../../labels/words";
import { useTheme } from "../../theme/ThemeProvider";
import { useDataColor } from "./colors";
import type { SeriesKey, ValueFormat } from "./interfaces";
import { useGradientId } from "./Swatch";
import { curvePath } from "./scale";
import { makeValueFormatter } from "./valueFormat";

/** How a Sparkline joins its points. */
export type SparklineCurve = "linear" | "natural" | "monotone" | "step";

export interface SparklineProps<T extends object = Record<string, number>>
  extends Omit<ViewProps, "children" | "role" | "aria-label"> {
  /** The values, oldest first: numbers, or rows read by `valueKey`. */
  data: readonly number[] | readonly T[];
  /** The row key to plot when `data` is objects. Defaults to the first key holding a number. */
  valueKey?: SeriesKey<T>;
  /** A line, a line with a filled area under it, or one bar per value. */
  variant?: "line" | "area" | "bar";
  /** A chart colour (`"blue"`, `"emerald"`), a token or a raw colour. */
  color?: string;
  /** Points, or a share of the parent (`"50%"`). Fills its parent by default. */
  width?: number | `${number}%`;
  /** Points. Default 32. */
  height?: number;
  /** How the line joins its points. Ignored by bars. */
  curve?: SparklineCurve;
  /** Mark the last value: a dot on a line, the full colour on the last bar. */
  showLast?: boolean;
  /** The value at the bottom edge. Defaults to the lowest value (0 or lower for bars). */
  min?: number;
  /** The value at the top edge. Defaults to the highest value (0 or higher for bars). */
  max?: number;
  /** How values are written in the summary screen readers hear. */
  valueFormat?: ValueFormat;
  /** The BCP 47 locale the summary's numbers are written in. Defaults to `"en-US"`. */
  locale?: string;
  /**
   * What a screen reader hears. Without it, a summary of the data:
   * `"Trend from 120 to 340, high 360"`.
   */
  "aria-label"?: string;
}

function valuesOf(data: readonly unknown[], valueKey?: string): number[] {
  const out: number[] = [];
  for (const item of data ?? []) {
    let value = item;
    if (typeof item === "object" && item !== null) {
      const row = item as Record<string, unknown>;
      const key = valueKey ?? Object.keys(row).find((k) => typeof row[k] === "number");
      value = key === undefined ? undefined : row[key];
    }
    if (typeof value === "number" && Number.isFinite(value)) out.push(value);
  }
  return out;
}

function summary(
  values: number[],
  write: (value: number) => string,
  words: ComponentWords["charts"],
): string {
  if (values.length === 0) return words.noData;
  if (values.length === 1) return words.value(write(values[0]));
  const first = values[0];
  const last = values[values.length - 1];
  const low = Math.min(...values);
  return words.trend(
    write(first),
    write(last),
    write(Math.max(...values)),
    low < Math.min(first, last) ? write(low) : undefined,
  );
}

const STROKE = 1.5;
const DOT = 3;
const RING = 2;

/**
 * Core's `Sparkline`: a tiny trend line for a StatTile's `chart` or a list
 * row, with no axes, legend or card. One image to a screen reader, named by a
 * summary of its values.
 */
export function Sparkline<T extends object = Record<string, number>>({
  data,
  valueKey,
  variant = "line",
  color = "blue",
  width = "100%",
  height = 32,
  curve = "monotone",
  showLast = false,
  min,
  max,
  valueFormat,
  locale,
  "aria-label": ariaLabel,
  style,
  onLayout,
  ...rest
}: SparklineProps<T>) {
  const theme = useTheme();
  const words = useWords("charts");
  const paint = useDataColor()(color);
  const gradientId = useGradientId("sparkline");
  const [measured, setMeasured] = useState(0);
  const across = typeof width === "number" ? width : measured;
  const values = valuesOf(data, valueKey);

  const bars = variant === "bar";
  const dataLow = values.length ? Math.min(...values) : 0;
  const dataHigh = values.length ? Math.max(...values) : 0;
  const low = min ?? (bars ? Math.min(0, dataLow) : dataLow);
  const high = max ?? (bars ? Math.max(0, dataHigh) : dataHigh);
  const span = high - low;

  // Android clips an SVG at its box, so a line keeps half its width and the
  // last dot its radius inside it.
  const dot = showLast && !bars;
  const edge = bars ? 0 : dot ? DOT + RING : STROKE / 2;
  const top = edge;
  const bottom = height - edge;
  const right = across - edge;
  const y = (v: number) =>
    span ? bottom - ((v - low) / span) * (bottom - top) : (top + bottom) / 2;

  const draw = () => {
    if (bars) {
      const band = across / values.length;
      const base = Math.min(height, Math.max(0, y(Math.min(Math.max(0, low), high))));
      return values.map((v, i) => (
        <Rect
          // biome-ignore lint/suspicious/noArrayIndexKey: bars are positional
          key={i}
          x={i * band + band * 0.15}
          width={band * 0.7}
          y={Math.min(y(v), base)}
          height={Math.max(Math.abs(y(v) - base), 0.5)}
          fill={paint}
          fillOpacity={showLast && i !== values.length - 1 ? 0.4 : 1}
        />
      ));
    }
    const left = STROKE / 2;
    const points: [number, number][] =
      values.length === 1
        ? [
            [left, y(values[0])],
            [right, y(values[0])],
          ]
        : values.map((v, i) => [left + (i / (values.length - 1)) * (right - left), y(v)]);
    const line = curvePath(points, curve);
    const [lastX, lastY] = points[points.length - 1];
    return (
      <>
        {variant === "area" && (
          <>
            <Defs>
              <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={paint} stopOpacity={0.32} />
                <Stop offset="1" stopColor={paint} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path
              d={`${line}L${right},${height}L${left},${height}Z`}
              fill={`url(#${gradientId})`}
            />
          </>
        )}
        <Path
          d={line}
          fill="none"
          stroke={paint}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {dot && (
          <>
            <Circle cx={lastX} cy={lastY} r={DOT + RING} fill={theme.background("page")} />
            <Circle cx={lastX} cy={lastY} r={DOT} fill={paint} />
          </>
        )}
      </>
    );
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        ariaLabel ?? summary(values, makeValueFormatter(valueFormat, locale), words)
      }
      {...rest}
      onLayout={(event: LayoutChangeEvent) => {
        setMeasured(event.nativeEvent.layout.width);
        onLayout?.(event);
      }}
      style={[{ width, height }, style]}
    >
      {across > 0 && values.length > 0 && (
        <Svg width={across} height={height} style={{ overflow: "visible" }}>
          {draw()}
        </Svg>
      )}
    </View>
  );
}

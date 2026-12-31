import type { ReactNode } from "react";
import { View } from "react-native";
import Svg, { Line } from "react-native-svg";
import { useWords } from "../../labels/useLabels";
import { useTheme } from "../../theme/ThemeProvider";
import { Column, type FlexProps, Row } from "../Flex";
import { Text } from "../Text";
import { useDataColor } from "./colors";
import { type GaugeLine, type GaugeTone, hueAt, resolveHueRange, useLitTicks } from "./gauge";

export interface RadialGaugeProps
  extends Omit<FlexProps, "children" | "direction" | "width" | "height"> {
  /**
   * The drawing's width. The gauge scales to fill its parent, so this sets its
   * proportions only; put `maxWidth` on the gauge for its size.
   */
  width?: number;
  /** The drawing's height; see `width`. */
  height?: number;
  line?: GaugeLine;
  /** 0 to 100. */
  value?: number;
  /** After the value: `"%"`, `"bpm"`. */
  unit?: ReactNode;
  /** In degrees: 0 is the left, 90 the top, 180 the right. */
  angle?: { start: number; sweep: number };
  /** The way the arc runs. */
  direction?: "cw" | "ccw";
  /** How many ticks to leave out at both ends. */
  edgePad?: number;
  /** Replaces the value in the middle. */
  children?: ReactNode;
  /**
   * Colours the lit ticks on a hue ramp for the tone: `success` blue to green,
   * `warning` and `neutral` orange to yellow, `danger` red to orange.
   */
  tone?: GaugeTone;
  /** A hue ramp of your own, from start to end (0–360). Wins over `tone`. */
  hueRange?: [number, number];
  /** One colour for every lit tick: a data colour, a token or a raw colour. */
  color?: string;
  "aria-label"?: string;
}

const PAD = 4;

/** Core's `RadialGauge`: a ring or an arc of ticks, lit up to a value from 0 to 100. */
export function RadialGauge({
  width = 300,
  height = 300,
  line,
  value = 7,
  unit,
  angle = { start: 0, sweep: 360 },
  direction = "cw",
  edgePad = 0,
  children,
  tone,
  hueRange,
  color = "contrast",
  "aria-label": ariaLabel,
  ...flex
}: RadialGaugeProps) {
  const theme = useTheme();
  const words = useWords("charts");
  const paint = useDataColor()(color);
  const ramp = resolveHueRange(tone, hueRange);
  const ticks = Math.max(0, (line?.count ?? 48) - edgePad * 2);
  const lit = useLitTicks(value, ticks);

  // Up to half a turn spans the full width from the bottom edge, as in core.
  const arc = angle.sweep <= 180;
  const radius = (arc ? width / 2 : Math.min(width, height) / 2) - PAD * 2;
  const cx = width / 2;
  const cy = arc ? height : height / 2;
  const inner = radius - (line?.length ?? 40);
  const turn = direction === "cw" ? 1 : -1;

  return (
    <Column
      fillWidth
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={ariaLabel ?? words.gauge}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: value,
        text: typeof unit === "string" ? `${value}${unit}` : undefined,
      }}
      {...flex}
    >
      <View style={{ width: "100%", aspectRatio: width / height }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          {Array.from({ length: ticks }, (_, i) => {
            const t = ticks > 1 ? i / (ticks - 1) : 0;
            const rad = ((angle.start - 90 + turn * t * angle.sweep) * Math.PI) / 180;
            const on = i < lit;
            return (
              <Line
                // biome-ignore lint/suspicious/noArrayIndexKey: ticks are positional
                key={i}
                testID={on ? "tick-on" : "tick-off"}
                x1={cx + inner * Math.sin(rad)}
                y1={cy - inner * Math.cos(rad)}
                x2={cx + radius * Math.sin(rad)}
                y2={cy - radius * Math.cos(rad)}
                stroke={on ? (ramp ? hueAt(ramp, t) : paint) : theme.color("neutral-alpha-medium")}
                strokeOpacity={on ? 1 : 0.7}
                strokeWidth={line?.width ?? 3}
                strokeLinecap="round"
              />
            );
          })}
        </Svg>
        <View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {children ?? (
            <Row gap="4" vertical="start">
              <Text textVariant="display-strong-m" style={{ fontVariant: ["tabular-nums"] }}>
                {value}
              </Text>
              {typeof unit === "string" ? (
                <Text textVariant="label-default-xl" onBackground="neutral-weak">
                  {unit}
                </Text>
              ) : (
                unit
              )}
            </Row>
          )}
        </View>
      </View>
    </Column>
  );
}

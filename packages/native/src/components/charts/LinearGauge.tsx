import { useState } from "react";
import { View } from "react-native";
import Svg, { Line } from "react-native-svg";
import { useWords } from "../../labels/useLabels";
import { useTheme } from "../../theme/ThemeProvider";
import { Column, type FlexProps, Row } from "../Flex";
import { Text } from "../Text";
import { useDataColor } from "./colors";
import { type GaugeLine, type GaugeTone, hueAt, resolveHueRange, useLitTicks } from "./gauge";

export interface LinearGaugeProps extends Omit<FlexProps, "children" | "direction"> {
  /** The ticks: how many, how thick and how long, in points. */
  line?: GaugeLine;
  /** 0 to 100. */
  value?: number;
  /** A row over the ticks: every quarter as a percentage, or your own words. */
  labels?: "none" | "percentage" | string[];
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

/** Core's `LinearGauge`: a row of ticks, lit up to a value from 0 to 100. */
export function LinearGauge({
  line,
  value = 50,
  labels = "none",
  tone,
  hueRange,
  color = "contrast",
  "aria-label": ariaLabel,
  ...flex
}: LinearGaugeProps) {
  const theme = useTheme();
  const names = useWords("charts");
  const paint = useDataColor()(color);
  const ramp = resolveHueRange(tone, hueRange);
  const { count = 48, width: thickness = 3, length = 40 } = line ?? {};
  const lit = useLitTicks(value, count);
  const [across, setAcross] = useState(0);
  // Half a tick's width at every edge, so its round cap is not cut.
  const edge = thickness / 2;
  const step = count > 1 ? (across - thickness) / (count - 1) : 0;
  const words =
    labels === "percentage"
      ? ["0%", "25%", "50%", "75%", "100%"]
      : Array.isArray(labels)
        ? labels
        : [];

  return (
    <Column
      fillWidth
      gap="8"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={ariaLabel ?? names.gauge}
      accessibilityValue={{ min: 0, max: 100, now: value }}
      {...flex}
    >
      {words.length > 0 && (
        <Row fillWidth horizontal="between">
          {words.map((word, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: labels are positional
            <Text key={i} textVariant="label-default-s" onBackground="neutral-weak">
              {word}
            </Text>
          ))}
        </Row>
      )}
      <View
        testID="gauge-ticks"
        style={{ width: "100%", height: length }}
        onLayout={(event) => setAcross(event.nativeEvent.layout.width)}
      >
        {across > 0 && (
          <Svg width={across} height={length}>
            {Array.from({ length: count }, (_, i) => {
              const on = i < lit;
              const x = edge + i * step;
              return (
                <Line
                  // biome-ignore lint/suspicious/noArrayIndexKey: ticks are positional
                  key={i}
                  testID={on ? "tick-on" : "tick-off"}
                  x1={x}
                  x2={x}
                  y1={edge}
                  y2={length - edge}
                  stroke={
                    on
                      ? ramp
                        ? hueAt(ramp, count > 1 ? i / (count - 1) : 0)
                        : paint
                      : theme.color("neutral-alpha-medium")
                  }
                  strokeOpacity={on ? 1 : 0.7}
                  strokeWidth={thickness}
                  strokeLinecap="round"
                />
              );
            })}
          </Svg>
        )}
      </View>
    </Column>
  );
}

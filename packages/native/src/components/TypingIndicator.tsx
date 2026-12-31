import { type ReactNode, useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { type FlexProps, Row } from "./Flex";
import { nativeDriver, useReduceMotion } from "./motion";
import { Text } from "./Text";

export interface TypingIndicatorProps extends Omit<FlexProps, "children"> {
  /** Text next to the dots, such as "Ana is typing". */
  label?: ReactNode;
  /** What a screen reader announces when there is no `label`. Defaults to "Typing". */
  "aria-label"?: string;
  /** Draw the dots in a bubble, to stand in for the reply in a message list. */
  bubble?: boolean;
}

const DOT = 6;
const CYCLE = 1200;

function Dot({ index, still }: { index: number; still: boolean }) {
  const theme = useTheme();
  const pulse = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    if (still) {
      pulse.setValue(1);
      return;
    }
    // Each dot rises in turn, a third of the cycle after the one before.
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay((index * CYCLE) / 6),
        Animated.timing(pulse, {
          toValue: 1,
          duration: CYCLE / 4,
          easing: Easing.out(Easing.quad),
          useNativeDriver: nativeDriver,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: CYCLE / 4,
          easing: Easing.in(Easing.quad),
          useNativeDriver: nativeDriver,
        }),
        Animated.delay(CYCLE / 2 - (index * CYCLE) / 6),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [index, still, pulse]);
  return (
    <Animated.View
      style={{
        width: DOT,
        height: DOT,
        borderRadius: DOT / 2,
        backgroundColor: theme.color("neutral-on-background-weak"),
        opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
        transform: [
          { translateY: pulse.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) },
        ],
      }}
    />
  );
}

/**
 * Core's `TypingIndicator`: three pulsing dots that say someone is writing,
 * or that a reply is being generated. With reduce motion the dots hold still.
 */
export function TypingIndicator({
  label,
  "aria-label": ariaLabel,
  bubble = true,
  ...flex
}: TypingIndicatorProps) {
  const still = useReduceMotion();
  const words = useWords("chat");
  return (
    <Row
      gap="8"
      vertical="center"
      accessible
      accessibilityRole="text"
      accessibilityLabel={typeof label === "string" ? label : (ariaLabel ?? words.typing)}
      accessibilityLiveRegion="polite"
      {...flex}
    >
      <Row
        gap="4"
        vertical="center"
        paddingX={bubble ? "12" : undefined}
        paddingY={bubble ? "12" : undefined}
        radius={bubble ? "l" : undefined}
        background={bubble ? "neutral-alpha-weak" : undefined}
        border={bubble ? "neutral-alpha-weak" : undefined}
      >
        <Dot index={0} still={still} />
        <Dot index={1} still={still} />
        <Dot index={2} still={still} />
      </Row>
      {label != null && (
        <Text textVariant="body-default-xs" onBackground="neutral-weak">
          {label}
        </Text>
      )}
    </Row>
  );
}

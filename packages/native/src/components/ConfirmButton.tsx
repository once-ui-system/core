import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, View } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Button, type ButtonProps } from "./Button";
import { useOwnWidth } from "./Flex";
import { nativeDriver } from "./motion";
import { useControlledValue } from "./useControllable";
import { useReduceMotion } from "./useReduceMotion";

/** The words a ConfirmButton writes and says while it waits, for another language. */
export interface ConfirmButtonLabels {
  /** The armed label, in place of `label` (`"twice"`). */
  confirm: string;
  /** What a screen reader hears once armed. */
  armed: string;
  /** The label while held (`"hold"`). */
  holding: string;
  /** What a screen reader hears about a `"hold"` button; it gets the label. */
  hold: (label?: string) => string;
}

const defaultLabels: ConfirmButtonLabels = {
  confirm: "Press again to confirm",
  armed: "Press again to confirm.",
  holding: "Keep holding…",
  hold: (label) => `Hold to ${label ?? "confirm"}`,
};

export interface ConfirmButtonProps extends Omit<ButtonProps, "onPress" | "onClick" | "href"> {
  /** Runs once the press is confirmed: the second press, or the hold run to its end. */
  onConfirm: () => void;
  /**
   * `"twice"` (the default): the first press arms the button and its label
   * asks for a second; a second press within `timeout` runs `onConfirm`.
   * `"hold"`: hold the button for `holdDuration` while it fills; letting go
   * early cancels.
   */
  mode?: "twice" | "hold";
  labels?: Partial<ConfirmButtonLabels>;
  /** How long the button stays armed, in ms. Defaults to 4000. */
  timeout?: number;
  /** How long to hold, in ms. Defaults to 1500. */
  holdDuration?: number;
  /** Armed (`"twice"`), controlled. */
  armed?: boolean;
  defaultArmed?: boolean;
  onArmedChange?: (armed: boolean) => void;
  /** The tone the armed button turns to. Defaults to `"danger"`. */
  armedTone?: ButtonProps["tone"];
}

/**
 * Core's `ConfirmButton`: a button for an action that is hard to take back.
 * One press never does it. In `"twice"` mode the first press arms it (the
 * label changes, it turns `armedTone`, a bar runs down the time left) and a
 * second press does it; in `"hold"` mode a bar fills while it is held and it
 * acts when full. Every change is in the label, and the armed state is
 * announced, so nothing rests on the colour or the bar.
 */
export function ConfirmButton({
  onConfirm,
  mode = "twice",
  label,
  labels: labelsProp,
  timeout = 4000,
  holdDuration = 1500,
  armed: armedProp,
  defaultArmed = false,
  onArmedChange,
  armedTone = "danger",
  tone,
  variant = "secondary",
  disabled,
  fillWidth,
  onPressIn,
  onPressOut,
  ...rest
}: ConfirmButtonProps) {
  const theme = useTheme();
  const ownWidth = useOwnWidth();
  const reduceMotion = useReduceMotion();
  const labels = useLabels("confirmButton", defaultLabels, labelsProp);
  const [armed, setArmed] = useControlledValue(armedProp, defaultArmed, onArmedChange);
  // The setter changes every render; the timer reads the latest.
  const disarm = useRef(() => setArmed(false));
  disarm.current = () => setArmed(false);
  const [holding, setHolding] = useState(false);
  const armedAt = useRef(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // 1 is a full bar: the time left while armed, the hold so far while held.
  const bar = useRef(new Animated.Value(0)).current;

  // Armed, the time runs out on its own, and the bar runs down with it.
  useEffect(() => {
    if (!armed || mode !== "twice") return;
    armedAt.current = Date.now();
    AccessibilityInfo.announceForAccessibility(labels.armed);
    bar.setValue(1);
    const run = Animated.timing(bar, {
      toValue: 0,
      duration: timeout,
      easing: Easing.linear,
      useNativeDriver: nativeDriver,
    });
    if (!reduceMotion) run.start();
    const timer = setTimeout(() => disarm.current(), timeout);
    return () => {
      run.stop();
      clearTimeout(timer);
    };
  }, [armed, mode, timeout, bar, reduceMotion, labels.armed]);

  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const startHold = () => {
    if (disabled || holding) return;
    setHolding(true);
    bar.setValue(0);
    Animated.timing(bar, {
      toValue: 1,
      duration: holdDuration,
      easing: Easing.linear,
      useNativeDriver: nativeDriver,
    }).start();
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      setHolding(false);
      bar.setValue(0);
      onConfirm();
    }, holdDuration);
  };
  const stopHold = () => {
    clearTimeout(holdTimer.current);
    bar.stopAnimation();
    bar.setValue(0);
    setHolding(false);
  };

  const press = () => {
    if (mode !== "twice" || disabled) return;
    if (!armed) return setArmed(true);
    // A double tap's second press is not a confirmation.
    if (Date.now() - armedAt.current < 350) return;
    setArmed(false);
    onConfirm();
  };

  const hot = mode === "twice" ? armed : holding;
  const shown =
    mode === "twice" ? (armed ? labels.confirm : label) : holding ? labels.holding : label;
  const inset = theme.space("12");

  return (
    <View style={fillWidth ? { alignSelf: "stretch" } : ownWidth}>
      <Button
        {...rest}
        label={shown}
        variant={hot ? "primary" : variant}
        tone={hot ? armedTone : tone}
        disabled={disabled}
        fillWidth={fillWidth}
        accessibilityHint={mode === "hold" ? labels.hold(label) : undefined}
        onPress={press}
        onPressIn={(event) => {
          onPressIn?.(event);
          if (mode === "hold") startHold();
        }}
        onPressOut={(event) => {
          onPressOut?.(event);
          if (mode === "hold") stopHold();
        }}
      />
      {hot && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: inset,
            right: inset,
            bottom: theme.space("4"),
            height: 2,
            borderRadius: 1,
            overflow: "hidden",
          }}
        >
          <Animated.View
            style={{
              flex: 1,
              backgroundColor: theme.color(`${armedTone}-on-solid-strong`),
              opacity: 0.6,
              transformOrigin: "left",
              transform: [{ scaleX: bar }],
            }}
          />
        </View>
      )}
    </View>
  );
}

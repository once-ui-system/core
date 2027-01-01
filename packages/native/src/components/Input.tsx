import {
  forwardRef,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Pressable,
  TextInput,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import type { TShirtSizes } from "../types";
import { useControlRadius } from "./ControlContext";
import { Column, Row } from "./Flex";
import { FormCellContext, useFormFieldDefaults } from "./FormContext";
import { IconButton } from "./IconButton";
import { nativeDriver } from "./motion";
import type { RefComponent, TextInputRef } from "./refs";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { useReduceMotion } from "./useReduceMotion";

export interface InputProps extends Omit<TextInputProps, "style" | "editable"> {
  /** Floats above the value once the field is focused or filled. */
  label?: string;
  size?: TShirtSizes;
  error?: boolean;
  errorMessage?: ReactNode;
  description?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  variant?: "default" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  /**
   * Squares off the field's corners, as core's `corners`: `"top"` keeps the
   * top two round, `"none"` squares all four. A stacked `Form` sets these
   * for you.
   */
  corners?:
    | "none"
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "top-left"
    | "top-right"
    | "bottom-right"
    | "bottom-left";
  /** How many columns to take inside a `Form`; `Form` reads it. */
  span?: number;
  /** Shows how many characters are left; needs `maxLength`. */
  characterCount?: boolean;
  /**
   * Receives the field's text on every change, as core 3.0's `onValueChange`
   * (React Native's own `onChangeText` still works). The field is controlled
   * only when `value` is set.
   */
  onValueChange?: (value: string) => void;
  /**
   * Core's input `type`, mapped to the keyboard: `"password"` hides the text
   * (with a show/hide button, see `reveal`), `"email"`, `"tel"`, `"url"`,
   * `"number"` and `"search"` pick the matching keyboard.
   */
  type?: InputType;
  /**
   * With `type="password"`, an eye button after the field shows and hides
   * the text (2.x's PasswordInput). On by default; `reveal={false}` leaves a
   * plain password field, as in core 3.0.
   */
  reveal?: boolean;
  style?: ViewStyle;
  inputStyle?: TextStyle;
}

export type InputType = "text" | "password" | "email" | "tel" | "url" | "number" | "search";

const INPUT_MODE = {
  email: "email",
  tel: "tel",
  url: "url",
  number: "decimal",
  search: "search",
} as const;

const ALL = { tl: true, tr: true, bl: true, br: true };
const CORNERS = {
  none: { tl: false, tr: false, bl: false, br: false },
  top: { ...ALL, bl: false, br: false },
  bottom: { ...ALL, tl: false, tr: false },
  left: { ...ALL, tr: false, br: false },
  right: { ...ALL, tl: false, bl: false },
  "top-left": { tl: true, tr: false, bl: false, br: false },
  "top-right": { tl: false, tr: true, bl: false, br: false },
  "bottom-left": { tl: false, tr: false, bl: true, br: false },
  "bottom-right": { tl: false, tr: false, bl: false, br: true },
} as const;

// Input.module.scss field heights, in static spacing steps.
const HEIGHTS = { xs: "40", s: "48", m: "56", l: "64", xl: "72" } as const;

/** Core's `Input`: a bordered field with a floating label, error and description lines. */
export const Input: RefComponent<InputProps, TextInputRef> = forwardRef<TextInputRef, InputProps>(
  function Input(
    {
      label,
      size: ownSize,
      error = false,
      errorMessage,
      description,
      prefix,
      suffix,
      variant = "default",
      loading = false,
      disabled: ownDisabled,
      corners,
      span: _span,
      characterCount,
      onValueChange,
      type = "text",
      reveal = true,
      style,
      inputStyle,
      onFocus,
      onBlur,
      multiline,
      onChangeText,
      ...rest
    },
    ref,
  ) {
    const theme = useTheme();
    const words = useWords("input");
    const form = useFormFieldDefaults();
    const cell = useContext(FormCellContext);
    // In a pill Setting row a field rounds with the row, as on the web, and
    // takes its height: 40 inside the row's 48.
    const inPill = useControlRadius() === "full";
    const size = ownSize ?? form.size ?? (inPill ? "xs" : "m");
    const disabled = ownDisabled ?? form.disabled ?? false;
    const [focused, setFocused] = useState(false);
    // Kept here as well as handed on, so a tap anywhere on the field can focus it.
    const input = useRef<TextInputRef | null>(null);
    const setInput = useCallback(
      (node: TextInputRef | null) => {
        input.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    const [shown, setShown] = useState(false);
    const password = type === "password";
    const keyboard =
      type in INPUT_MODE ? { inputMode: INPUT_MODE[type as keyof typeof INPUT_MODE] } : {};
    const plain =
      password || type === "email" || type === "url"
        ? { autoCapitalize: "none" as const, autoCorrect: false }
        : {};
    // Tracked when uncontrolled too, so a typed value keeps the label floating after blur.
    const [typed, setTyped] = useState(rest.defaultValue ?? "");
    const value = rest.value ?? typed;
    // A multiline label stays on top: lying in the value's place, it would
    // take the control out of the flow and collapse the field to one line.
    const floating = focused || value !== "" || !!rest.placeholder || !!multiline;
    const ghost = variant === "ghost";
    // The label glides between the value's place and the top of the field, as
    // on the web, instead of snapping there and moving the text control with it.
    const reduceMotion = useReduceMotion();
    const lift = useRef(new Animated.Value(floating ? 1 : 0)).current;
    useEffect(() => {
      if (reduceMotion) {
        lift.setValue(floating ? 1 : 0);
        return;
      }
      Animated.timing(lift, {
        toValue: floating ? 1 : 0,
        duration: 150,
        useNativeDriver: nativeDriver,
      }).start();
    }, [floating, reduceMotion, lift]);
    const [boxHeight, setBoxHeight] = useState(0);
    // As core: on a light page a white field with a firmer edge, since a tinted
    // fill there reads as disabled.
    const light = theme.settings.theme === "light";
    const left = rest.maxLength !== undefined ? rest.maxLength - String(value).length : 0;
    const body = theme.text("body-default-m");
    const floatText = theme.text("label-default-s");
    const restText = theme.text("label-default-m");
    const floatSize = Number(floatText.fontSize ?? 12);
    const restSize = Number(restText.fontSize ?? 14);
    const floatLine = Number(floatText.lineHeight ?? floatSize * 1.4);
    const restLine = Number(restText.lineHeight ?? restSize * 1.4);
    const round = theme.radius(inPill ? "full" : "l");
    const keep = corners ? CORNERS[corners] : cell;
    const radii = keep
      ? {
          borderTopLeftRadius: keep.tl ? round : 0,
          borderTopRightRadius: keep.tr ? round : 0,
          borderBottomLeftRadius: keep.bl ? round : 0,
          borderBottomRightRadius: keep.br ? round : 0,
        }
      : {};

    return (
      <Column gap="8" fillWidth style={style}>
        {/* The text control is only as tall as a line of text, and on iOS a tap
            beside it reached nothing: the whole field focuses it. */}
        <Pressable accessible={false} disabled={disabled} onPress={() => input.current?.focus()}>
          <Row
            vertical={multiline ? "start" : "center"}
            radius={inPill ? "full" : "l"}
            border={
              ghost
                ? "transparent"
                : error
                  ? "danger-medium"
                  : light
                    ? "neutral-strong"
                    : "neutral-medium"
            }
            background={
              ghost
                ? "transparent"
                : error
                  ? "danger-medium"
                  : light
                    ? "neutral-weak"
                    : "neutral-alpha-weak"
            }
            style={{
              minHeight: theme.space(HEIGHTS[size]),
              opacity: disabled ? 0.5 : 1,
              ...radii,
              // A focused field in a stacked group paints its border over its neighbours'.
              ...(focused && cell ? { zIndex: 1 } : {}),
              ...(focused && !ghost ? { borderColor: theme.color("neutral-border-strong") } : {}),
            }}
          >
            {prefix && <Row paddingLeft="12">{prefix}</Row>}
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                paddingHorizontal: theme.space("16"),
                paddingVertical: theme.space("8"),
                // Room above the value for the floating label, held whether it floats or not.
                ...(label ? { paddingTop: theme.space("8") + floatLine } : {}),
              }}
              onLayout={(e) => setBoxHeight(e.nativeEvent.layout.height)}
            >
              {label && (
                <Animated.View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    top: theme.space("8"),
                    left: theme.space("16"),
                    right: theme.space("16"),
                    transformOrigin: "left top",
                    transform: [
                      {
                        // Resting, it sits centred where the value goes.
                        translateY: lift.interpolate({
                          inputRange: [0, 1],
                          outputRange: [
                            Math.max(0, (boxHeight - restLine) / 2 - theme.space("8")),
                            0,
                          ],
                        }),
                      },
                      {
                        scale: lift.interpolate({
                          inputRange: [0, 1],
                          outputRange: [restSize / floatSize, 1],
                        }),
                      },
                    ],
                  }}
                >
                  <Text
                    textVariant="label-default-s"
                    onBackground={error ? "danger-weak" : "neutral-medium"}
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                </Animated.View>
              )}
              <TextInput
                ref={setInput}
                accessibilityLabel={label}
                aria-disabled={disabled}
                editable={!disabled}
                multiline={multiline}
                placeholderTextColor={theme.color("neutral-on-background-weak")}
                onFocus={(e) => {
                  setFocused(true);
                  onFocus?.(e);
                }}
                onBlur={(e) => {
                  setFocused(false);
                  onBlur?.(e);
                }}
                onChangeText={(text) => {
                  setTyped(text);
                  onChangeText?.(text);
                  onValueChange?.(text);
                }}
                {...keyboard}
                {...plain}
                secureTextEntry={password && !shown}
                {...rest}
                style={[
                  {
                    fontSize: body.fontSize,
                    fontFamily: body.fontFamily,
                    color: theme.color("neutral-on-background-strong"),
                    padding: 0,
                    // The field's border already shows focus; a second ring around the
                    // text line (react-native-web draws the browser's) doubled it.
                    outlineWidth: 0,
                    outlineStyle: "solid",
                  },
                  inputStyle,
                ]}
              />
            </View>
            {characterCount && rest.maxLength !== undefined && (
              <Row paddingRight="12">
                <Text
                  textVariant="label-default-s"
                  onBackground={
                    left <= 5 ? "danger-weak" : left <= 10 ? "warning-weak" : "neutral-weak"
                  }
                >
                  {left}
                </Text>
              </Row>
            )}
            {loading && (
              <Row paddingRight="12">
                <Spinner size="s" />
              </Row>
            )}
            {suffix && !loading && <Row paddingRight="12">{suffix}</Row>}
            {password && reveal && (
              <Row paddingRight="12">
                <IconButton
                  icon={shown ? "eyeOff" : "eye"}
                  variant="ghost"
                  size="s"
                  aria-label={shown ? words.hidePassword : words.showPassword}
                  disabled={disabled}
                  onPress={() => setShown((v) => !v)}
                />
              </Row>
            )}
          </Row>
        </Pressable>
        {error && errorMessage && (
          <Text
            paddingX="16"
            textVariant="body-default-s"
            onBackground="danger-weak"
            accessibilityLiveRegion="polite"
          >
            {errorMessage}
          </Text>
        )}
        {description && (
          <Text paddingX="16" textVariant="body-default-s" onBackground="neutral-weak">
            {description}
          </Text>
        )}
      </Column>
    );
  },
);

export interface TextareaProps extends Omit<InputProps, "type" | "reveal"> {
  /**
   * How tall the field is, as on the web. `"auto"` (the default) grows with
   * the content; a number fixes that many lines and scrolls past them.
   */
  lines?: number | "auto";
}

/** Core's `Textarea`: an `Input` that takes several lines. */
export const Textarea: RefComponent<TextareaProps, TextInputRef> = forwardRef<
  TextInputRef,
  TextareaProps
>(function Textarea({ lines = "auto", inputStyle, ...props }, ref) {
  const theme = useTheme();
  const lineHeight = Number(theme.text("body-default-m").lineHeight);
  return (
    <Input
      ref={ref}
      multiline
      textAlignVertical="top"
      scrollEnabled={lines !== "auto"}
      inputStyle={{
        ...(lines === "auto" ? { minHeight: lineHeight } : { height: lineHeight * lines }),
        lineHeight,
        ...inputStyle,
      }}
      {...props}
    />
  );
});

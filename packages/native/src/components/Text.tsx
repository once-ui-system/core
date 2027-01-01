import { forwardRef } from "react";
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import type {
  ColorScheme,
  ColorWeight,
  LetterSpacing,
  SpacingToken,
  TextType,
  TextVariant,
  TextWeight,
} from "../types";
import type { RefComponent, TextRef, Writable } from "./refs";
import { type Length, type SpacingProps, spacingStyle, splitSpacing } from "./spacing";

export interface TextProps extends SpacingProps, Omit<RNTextProps, "style"> {
  /**
   * The typography preset, `${family}-${weight}-${size}` (`"body-default-m"`,
   * `"heading-strong-l"`), as in core 3.0 (2.x and the first native preview
   * called it `variant`). Defaults to `body-default-m`; React Native text
   * inherits nothing from the views around it.
   */
  textVariant?: TextVariant;
  /** Swaps the preset's family and keeps its size and weight, as in core. */
  family?: TextType;
  /** Swaps the preset's weight and keeps the rest, as in core. */
  weight?: TextWeight;
  onBackground?: `${ColorScheme}-${ColorWeight}`;
  onSolid?: `${ColorScheme}-${ColorWeight}`;
  /**
   * Space between the letters: a step (`"tight"`, `"wide"`) or a length, best
   * in `em` (`"0.08em"`). Unset, the text style's own.
   */
  letterSpacing?: LetterSpacing | `${number}em` | Length;
  /** Set in capitals; the text itself stays as written. */
  uppercase?: boolean;
  /**
   * The longest a line gets: a token, points or a length. In `ch` it counts
   * characters, `"65ch"`, by an average digit's width.
   */
  maxWidth?: number | SpacingToken | Length | `${number}ch`;
  align?: "left" | "center" | "right" | "justify";
  /** One line, ending in an ellipsis. */
  truncate?: boolean;
  style?: TextStyle | TextStyle[];
}

/** A digit over the text size in Inter and the phones' own fonts: what `ch` measures. */
const DIGIT_WIDTH = 0.62;

/** A preset with its family and weight swapped, as core's `family` and `weight` classes do. */
export function withOverrides(
  textVariant: TextVariant,
  family?: TextType,
  weight?: TextWeight,
): TextVariant {
  if (!family && !weight) return textVariant;
  const parts = textVariant.split("-");
  const size = parts.pop() as string;
  const presetWeight = parts.pop() as string;
  return `${family ?? parts.join("-")}-${weight ?? presetWeight}-${size}` as TextVariant;
}

export const Text: RefComponent<TextProps, TextRef> = forwardRef<TextRef, TextProps>(function Text(
  {
    textVariant = "body-default-m",
    family,
    weight,
    onBackground,
    onSolid,
    align,
    letterSpacing,
    uppercase,
    maxWidth,
    truncate,
    style,
    numberOfLines,
    children,
    ...rest
  },
  ref,
) {
  const theme = useTheme();
  const [spacing, other] = splitSpacing(rest);
  const color = onSolid
    ? theme.onSolid(onSolid)
    : theme.onBackground(onBackground ?? "neutral-strong");

  const preset = theme.text(withOverrides(textVariant, family, weight));
  const fontSize = Number(preset.fontSize);
  const own: Writable<TextStyle> = { color };
  if (align) own.textAlign = align;
  if (letterSpacing) own.letterSpacing = theme.letterSpacing(letterSpacing, fontSize);
  if (uppercase) own.textTransform = "uppercase";
  if (maxWidth !== undefined) {
    own.maxWidth =
      typeof maxWidth === "string" && maxWidth.endsWith("ch")
        ? Number.parseFloat(maxWidth) * fontSize * DIGIT_WIDTH
        : theme.space(maxWidth as SpacingToken | number | Length);
  }

  return (
    <RNText
      ref={ref}
      numberOfLines={truncate ? 1 : numberOfLines}
      {...other}
      style={[preset, own, spacingStyle(theme, spacing), style]}
    >
      {children}
    </RNText>
  );
});

export interface HeadingProps extends TextProps {}

/** Core's `Heading`: `heading-strong-l` by default, announced as a header. */
export const Heading: RefComponent<HeadingProps, TextRef> = forwardRef<TextRef, HeadingProps>(
  function Heading({ textVariant = "heading-strong-l", ...props }, ref) {
    return <Text ref={ref} accessibilityRole="header" textVariant={textVariant} {...props} />;
  },
);

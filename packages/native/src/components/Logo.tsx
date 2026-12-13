import { useEffect, useState } from "react";
import {
  type GestureResponderEvent,
  Image,
  type ImageSourcePropType,
  Pressable,
  Text as RNText,
  View,
  type ViewStyle,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme } from "../theme/ThemeProvider";
import type { Tone, TShirtSizes } from "../types";
import { pressHandler } from "./Button";
import { Icon, type IconName } from "./Icon";

/** An image: a `require()`d asset or a URL. */
type Source = ImageSourcePropType | string;
/** One source, or one per theme. */
export type LogoSource = Source | { light: Source; dark: Source };

// Logo.module.scss heights, in static spacing steps.
const SIZES = { xs: "20", s: "24", m: "32", l: "40", xl: "48" } as const;

// Core's monogram shapes on a 24-unit grid, the same path data.
const SHAPES = [
  "M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20Zm2.5 4.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9Z",
  "M2 2H12A10 10 0 1 1 2 12Z",
  "M12 2a5 5 0 0 1 5 5a5 5 0 0 1 0 10a5 5 0 0 1-10 0a5 5 0 0 1 0-10a5 5 0 0 1 5-5Z",
  "M11 2v20A10 10 0 0 1 11 2ZM13 2a10 10 0 0 1 0 20Z",
  "M2 22V12a10 10 0 0 1 20 0v10h-6V12a4 4 0 0 0-8 0v10Z",
];

/** Core's hash: one name always draws the same shape, on the web and here. */
export function monogramShape(text: string | undefined): string {
  let hash = 0;
  for (const char of (text ?? "").trim().toLowerCase()) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return SHAPES[hash % SHAPES.length];
}

export interface LogoProps {
  size?: TShirtSizes;
  /** The brand's mark: a `require()`d image or a URL, or `{ light, dark }`. */
  icon?: LogoSource;
  /** The brand's wordmark image, after the icon. */
  wordmark?: LogoSource;
  /** A text wordmark: the name in the heading font at the logo's height. */
  text?: string;
  /**
   * A built-in mark for a brand with no icon yet: `true` picks one of core's
   * shapes from a hash of `text`; a string draws those characters. `icon` wins.
   */
  monogram?: boolean | string;
  /** A symbol from the icon set as the mark, in the monogram's place. `icon` wins. */
  symbol?: IconName;
  /** Draws the monogram or symbol on an app-icon tile in this palette. */
  tone?: Tone;
  /** Opens this URL with `Linking` when there is no `onPress`. */
  href?: string;
  /** Makes the logo pressable: home, say. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Shows the logo only in one theme. */
  showIn?: "dark" | "light";
  /**
   * The name a screen reader hears when the logo shows no `text`, usually the
   * brand's. Defaults to "Trademark"; `""` makes the logo decoration.
   */
  alt?: string;
  style?: ViewStyle;
  testID?: string;
}

/** An image at the logo's height, as wide as its own proportions make it. */
function LogoImage({ source, height }: { source: Source; height: number }) {
  const resolved: ImageSourcePropType = typeof source === "string" ? { uri: source } : source;
  const [ratio, setRatio] = useState(() => {
    const asset = typeof source === "number" ? Image.resolveAssetSource?.(source) : undefined;
    return asset?.width && asset.height ? asset.width / asset.height : 1;
  });
  useEffect(() => {
    if (typeof source !== "string") return;
    let live = true;
    Image.getSize?.(
      source,
      (w, h) => live && h > 0 && setRatio(w / h),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [source]);
  return (
    <Image
      source={resolved}
      accessible={false}
      resizeMode="contain"
      style={{ height, width: height * ratio }}
    />
  );
}

/**
 * Core's `Logo`: the brand's icon and wordmark images, or a text wordmark
 * with a built-in mark (a shape, letters or a symbol, bare or on a `tone`
 * tile) for a brand with no files yet. A `{ light, dark }` source follows the
 * theme. With `href` or `onPress` it is pressable.
 */
export function Logo({
  size = "m",
  icon,
  wordmark,
  text,
  monogram,
  symbol,
  tone,
  href,
  onPress,
  showIn,
  alt,
  style,
  testID,
}: LogoProps) {
  const theme = useTheme();
  const height = theme.space(SIZES[size]);
  const dark = theme.settings.theme === "dark";
  if (showIn && (showIn === "dark") !== dark) return null;

  const pick = (source: LogoSource | undefined): Source | undefined =>
    source && typeof source === "object" && "light" in source && "dark" in source
      ? dark
        ? source.dark
        : source.light
      : (source as Source | undefined);

  const mark = icon || !monogram ? undefined : monogram;
  const letters = typeof mark === "string" ? mark.trim() : "";
  const symbolMark = icon ? undefined : symbol;
  const hasMark = mark === true || letters !== "" || Boolean(symbolMark);
  const name = text ? text : (alt ?? "Trademark") || undefined;
  const inset = tone ? 0.62 : 1;
  const markColor = tone
    ? theme.color(`${tone}-on-solid-strong`)
    : theme.color("neutral-on-background-strong");
  const heading = theme.text("heading-strong-m");

  const iconSource = pick(icon);
  const wordmarkSource = pick(wordmark);

  const markView = hasMark && (
    <View
      style={{
        height,
        minWidth: height,
        alignItems: "center",
        justifyContent: "center",
        ...(tone && {
          backgroundColor: theme.color(`${tone}-solid-strong`),
          borderRadius: height * 0.28,
        }),
      }}
    >
      {symbolMark ? (
        <Icon
          name={symbolMark}
          size={size}
          color={markColor}
          decorative
          style={{ transform: [{ scale: inset }] }}
        />
      ) : letters ? (
        <RNText
          style={{
            fontFamily: heading.fontFamily,
            fontSize:
              height *
              (Array.from(letters).length === 1 ? 1 : letters.length === 2 ? 0.72 : 0.52) *
              inset *
              0.8,
            fontWeight: "800",
            letterSpacing: -0.04 * height,
            color: markColor,
          }}
        >
          {letters}
        </RNText>
      ) : (
        <Svg width={height * inset} height={height * inset} viewBox="0 0 24 24">
          <Path fillRule="evenodd" d={monogramShape(text)} fill={markColor} />
        </Svg>
      )}
    </View>
  );

  const content = (
    <>
      {iconSource !== undefined && <LogoImage source={iconSource} height={height} />}
      {markView}
      {wordmarkSource !== undefined && <LogoImage source={wordmarkSource} height={height} />}
      {text && (
        <RNText
          numberOfLines={1}
          style={{
            fontFamily: heading.fontFamily,
            fontWeight: heading.fontWeight,
            fontSize: height * 0.75,
            letterSpacing: -0.02 * height * 0.75,
            color: theme.color("neutral-on-background-strong"),
            marginLeft: iconSource !== undefined || hasMark ? height * 0.25 : 0,
          }}
        >
          {text}
        </RNText>
      )}
    </>
  );

  const box: ViewStyle = { flexDirection: "row", alignItems: "center", alignSelf: "flex-start" };
  const a11y = name
    ? { accessible: true, accessibilityLabel: name }
    : { accessible: false, importantForAccessibility: "no-hide-descendants" as const };
  const handler = pressHandler(onPress, undefined, href);

  return handler ? (
    <Pressable
      accessibilityRole="link"
      {...a11y}
      onPress={handler}
      testID={testID}
      style={({ pressed }) => [box, { opacity: pressed ? 0.7 : 1 }, style]}
    >
      {content}
    </Pressable>
  ) : (
    <View accessibilityRole="image" {...a11y} testID={testID} style={[box, style]}>
      {content}
    </View>
  );
}

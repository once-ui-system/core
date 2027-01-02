import type { TextStyle, ViewStyle } from "react-native";
import type { Length } from "../components/spacing";
import type {
  ColorScheme,
  Colors,
  ColorWeight,
  RadiusSize,
  ShadowSize,
  SpacingToken,
  TextVariant,
} from "../types";
import {
  DENSITIES,
  remFor,
  resolveTokens,
  type ShadowLayer,
  type StyleSettings,
  type TokenValue,
  tokens as tokenFile,
  toPx,
} from "./resolve";
import {
  cssLength,
  mergeTypography,
  type ResolvedTypography,
  resolveTypography,
  type TypographyConfig,
} from "./typography";

/** Font families per text type, as loaded in the app (expo-font or native assets). */
export interface FontFamilies {
  heading?: string;
  body?: string;
  label?: string;
  code?: string;
}

/** Safe-area insets in points, as `useSafeAreaInsets()` returns them. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

/** Max-widths of core's breakpoints, as `LayoutProvider`'s `DEFAULT_BREAKPOINTS`. */
export interface Breakpoints {
  xs: number;
  s: number;
  m: number;
  l: number;
  xl: number;
}

/** Everything a component reads from the theme, in React Native units. */
export interface OnceTheme {
  settings: StyleSettings;
  /** The screen width in points this theme was resolved for. */
  width: number;
  /**
   * Max-width of each breakpoint, from the token export. `xl` is `Infinity`:
   * core's `xl` object applies at every width, under the smaller ones.
   */
  breakpoints: Breakpoints;
  /** Safe-area insets passed to `ThemeProvider`; zeros when none were. */
  insets: Insets;
  /** The size a control takes when given none: the density's (m when normal). */
  controlSize: "s" | "m" | "l";
  /** px per rem for this screen: 16 on phones and tablets by default, as on the web (`mobileSize`, `tabletSize`). */
  rem: number;
  /** Every resolved token, by its CSS name without `--`. */
  tokens: Record<string, TokenValue>;
  /** The fonts this theme was made with, for a StyleScope to build on. */
  fonts: FontFamilies;
  /** The extra tokens (custom schemes) this theme was made with, for a StyleScope to build on. */
  extraTokens: Record<string, TokenValue>;
  /** The type scale this theme was made with, for a StyleScope to build on. */
  typography: ResolvedTypography;
  /** A length token (`"radius-l-nest-4"`, `"solid-border-width"`) in points. */
  px: (name: string) => number;
  /** A colour token: `"brand-solid-strong"`, `"neutral-alpha-weak"`, `"page-background"`. */
  color: (name: string) => string;
  /** A `background`/`border` prop value (`"neutral-medium"`, `"surface"`) as a colour. */
  background: (value: Colors | "surface" | "page" | "overlay" | "transparent") => string;
  border: (value: Colors | "surface" | "transparent") => string;
  /** `on-background` / `on-solid` text colour for a `"brand-strong"`-style value. */
  onBackground: (value: `${ColorScheme}-${ColorWeight}`) => string;
  onSolid: (value: `${ColorScheme}-${ColorWeight}`) => string;
  /**
   * A spacing token (`"16"`, `"m"`), a number of points (px, as a number is
   * in core 3.0), or a `"24px"` / `"1.5rem"` string, in points.
   */
  space: (value: SpacingToken | number | Length) => number;
  radius: (size: RadiusSize) => number;
  shadow: (size: ShadowSize) => ViewStyle;
  text: (variant: TextVariant) => TextStyle;
  /** Letter spacing (a step such as `"wide"`, or `"0.08em"`) in points, at a text size. */
  letterSpacing: (value: string, fontSize: number) => number | undefined;
}

export function createTheme(
  settings: StyleSettings,
  width: number,
  fonts: FontFamilies = {},
  insets: Insets = NO_INSETS,
  /** Extra tokens, such as `customSchemeTokens()` for a `"custom"` scheme. */
  extra: Record<string, TokenValue> = {},
  /** The type scale, over the one `around` it. */
  typography?: TypographyConfig,
  around: ResolvedTypography = { styles: {}, weights: {} },
): OnceTheme {
  const tokens = resolveTokens(settings, width, tokenFile, extra);
  const rem = remFor(tokens, width);
  const px = (name: string, fallback = 0) => toPx(tokens[name], rem) ?? fallback;

  const color = (name: string) => {
    const value = tokens[name];
    return typeof value === "string" && value.startsWith("#") ? value : "transparent";
  };

  const schemeColor = (value: string, kind: "background" | "border") => {
    if (value === "transparent") return "transparent";
    if (value === "surface")
      return color(kind === "border" ? "surface-border" : "surface-background");
    if (value === "page") return color("page-background");
    if (value === "overlay") return color("backdrop");
    const alpha = value.match(/^(\w+)-alpha-(\w+)$/);
    if (alpha) return color(`${alpha[1]}-alpha-${alpha[2]}`);
    const [scheme, weight] = value.split("-");
    return color(`${scheme}-${kind}-${weight}`);
  };

  const space = (value: SpacingToken | number | Length) => {
    // 3.0: a number is px (density-independent points here), never rem.
    if (typeof value === "number") return value;
    if (/^\d+$/.test(value)) return px(`static-space-${value}`);
    const length = toPx(value, rem);
    if (length !== undefined) return length;
    return px(`responsive-space-${value}`);
  };

  const radius = (size: RadiusSize) => {
    if (size === "none") return 0;
    if (size === "full") return 9999;
    return px(`radius-${size}`);
  };

  const shadow = (size: ShadowSize): ViewStyle => {
    const layers = tokens[`shadow-${size}`] as ShadowLayer[] | undefined;
    if (!Array.isArray(layers)) return {};
    // `boxShadow` takes every layer on the New Architecture (RN 0.76+); the
    // `shadow*` and `elevation` fallbacks carry the largest one elsewhere.
    const last = layers[layers.length - 1];
    return {
      boxShadow: layers
        .map((l) => `${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${l.color}`)
        .join(", "),
      shadowColor: "#000000",
      shadowOffset: { width: last.x, height: last.y },
      shadowOpacity: 0.16,
      shadowRadius: last.blur / 2,
      elevation: Math.round(last.blur / 3),
    };
  };

  const letterSpacing = (value: string, fontSize: number) =>
    cssLength(tokens[`letter-spacing-${value}`] ?? value, { rem, width, em: fontSize });

  const scale = mergeTypography(
    around,
    resolveTypography(
      typography,
      { rem, width },
      { m: tokenFile.breakpoints.m, s: tokenFile.breakpoints.s },
      (style) => around.styles[style]?.size ?? px(`font-size-${style}`, 16),
    ),
  );

  const text = (variant: TextVariant): TextStyle => {
    const parts = variant.split("-");
    const size = parts.pop() as string;
    const weight = parts.pop() as string;
    const type = parts.join("-");
    const sizeMultiplier = Number(tokens[`font-size-${type}-multiplier`] ?? 1);
    const lineMultiplier = Number(tokens[`line-height-${type}-multiplier`] ?? 1);
    const own = scale.styles[`${type}-${size}`];
    const fontSize = (own?.size ?? px(`font-size-${type}-${size}`, 16)) * sizeMultiplier;
    // Core's weight classes read the display weights for every type.
    const fontWeight =
      scale.weights[`${type}-${weight}`] ?? String(tokens[`font-weight-display-${weight}`] ?? 400);
    const family = type === "display" ? fonts.heading : fonts[type as keyof FontFamilies];
    const spacing = letterSpacing(own?.letterSpacing ?? `${type}-${size}`, fontSize);
    return {
      fontSize,
      lineHeight:
        (own?.lineHeight ?? px(`line-height-${type}-${size}`, fontSize * 1.5)) * lineMultiplier,
      fontWeight: fontWeight as TextStyle["fontWeight"],
      ...(family ? { fontFamily: family } : {}),
      ...(spacing ? { letterSpacing: spacing } : {}),
    };
  };

  const { xs, s, m, l } = tokenFile.breakpoints;

  return {
    settings,
    width,
    breakpoints: { xs, s, m, l, xl: Number.POSITIVE_INFINITY },
    insets,
    controlSize: DENSITIES[settings.density ?? "normal"]?.size ?? "m",
    rem,
    tokens,
    fonts,
    extraTokens: extra,
    typography: scale,
    px: (name) => px(name),
    color,
    background: (value) => schemeColor(value, "background"),
    border: (value) => schemeColor(value, "border"),
    onBackground: (value) => {
      const [scheme, weight] = value.split("-");
      return color(`${scheme}-on-background-${weight}`);
    },
    onSolid: (value) => {
      const [scheme, weight] = value.split("-");
      return color(`${scheme}-on-solid-${weight}`);
    },
    space,
    radius,
    shadow,
    text,
    letterSpacing,
  };
}

import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { Platform, useColorScheme, useWindowDimensions } from "react-native";
import type {
  BodyLineHeight,
  BodySize,
  BorderStyle,
  Density,
  DeviceFontSize,
  NeutralColor,
  ScalingSize,
  Schemes,
  SolidStyle,
  SolidType,
  SurfaceStyle,
  Theme,
} from "../types";
import { customSchemeTokens, type SchemeScale } from "./colorScheme";
import { DENSITIES, defaultSettings } from "./resolve";
import { createTheme, type FontFamilies, type Insets, NO_INSETS, type OnceTheme } from "./theme";
import type { TypographyConfig } from "./typography";

export interface ThemeProviderProps {
  /**
   * `"system"` follows the device's appearance. The provider keeps the theme
   * a `ThemeSwitcher` (or `useThemeChoice().setTheme`) picks; a new value
   * here replaces that choice.
   */
  theme?: Theme;
  /**
   * Called with the theme a person picks, so the app can store it (in
   * AsyncStorage, say) and pass it back as `theme` on the next launch: a
   * phone has no `localStorage` for the provider to keep it in, as the web's does.
   */
  onThemeChange?: (theme: Theme) => void;
  /**
   * The theme `"system"` falls back to when the device reports no appearance.
   * Taken so a web app's `once-ui.config` style spreads in unchanged; on the
   * web it is the theme a first visit sees.
   */
  defaultTheme?: Theme;
  /**
   * Web only: taken so a web app's `once-ui.config` style spreads in
   * unchanged, and otherwise ignored.
   */
  transition?: "all" | "micro" | "macro";
  /** `"custom"` reads `brandSeed` or `brandScale`, as `data-brand="custom"` does on the web. */
  brand?: Schemes | "custom";
  accent?: Schemes | "custom";
  neutral?: NeutralColor | "custom";
  /**
   * A colour to generate the brand scheme from (hex, `rgb()` or `oklch()`), for
   * `brand: "custom"`, which it implies when `brand` is not set. As core's `brandSeed`.
   */
  brandSeed?: string;
  /** As `brandSeed`, for `accent: "custom"`. */
  accentSeed?: string;
  /** As `brandSeed`, for `neutral: "custom"`. */
  neutralSeed?: string;
  /**
   * The brand scheme step by step (`100`…`1200`), the native side of the
   * `--scheme-brand-*` properties a web app sets in its own CSS. Wins over
   * `brandSeed`, and also implies `brand: "custom"`.
   */
  brandScale?: SchemeScale;
  /** As `brandScale`, for `accent: "custom"`. */
  accentScale?: SchemeScale;
  /** As `brandScale`, for `neutral: "custom"`. */
  neutralScale?: SchemeScale;
  solid?: SolidType;
  solidStyle?: SolidStyle;
  border?: BorderStyle;
  /** `glass` looks like `translucent` here: native has no liquid glass panels. */
  surface?: SurfaceStyle;
  /** Left out, `density` picks it: compact 95, normal 100, spacious 105. */
  scaling?: ScalingSize;
  /**
   * The size Button, IconButton, Tag, Checkbox, Switch and RadioGroup take
   * when given none: s when `"compact"`, m when `"normal"` (the default), l
   * when `"spacious"`. A `size` on the control always wins.
   */
  density?: Density;
  bodySize?: BodySize;
  bodyLineHeight?: BodyLineHeight;
  desktopSize?: DeviceFontSize;
  tabletSize?: DeviceFontSize;
  mobileSize?: DeviceFontSize;
  /**
   * Your own type scale, in the shape of core's `style.typography`: weight,
   * size, line height and letter spacing per text style.
   */
  typography?: TypographyConfig;
  /** Font families the app has loaded; the platform font is used for any left out. */
  fonts?: FontFamilies;
  /**
   * Safe-area insets in points, for `Dialog`, toasts and `Flex`'s `safeArea`.
   * React Native has no cross-platform API for them, so pass
   * `useSafeAreaInsets()` from react-native-safe-area-context.
   */
  insets?: Insets;
  children: ReactNode;
}

const ThemeContext = createContext<OnceTheme | null>(null);

export interface ThemeChoice {
  /** The theme picked: `"system"`, `"dark"` or `"light"`. */
  theme: Theme;
  /** What it resolves to on this device now. */
  resolvedTheme: "dark" | "light";
  /** Picks a theme, as core's `useTheme().setTheme`. */
  setTheme: (theme: Theme) => void;
}

const ThemeChoiceContext = createContext<ThemeChoice | null>(null);

/**
 * Takes the style options of core's `ThemeProvider` (same names, same
 * defaults) and resolves them against the shared token export, so a native
 * screen and a web page with the same options get the same colours, spacing,
 * radii and type.
 */
export function ThemeProvider({
  theme: themeProp = "system",
  onThemeChange,
  defaultTheme = "dark",
  transition: _transition,
  fonts,
  insets = NO_INSETS,
  brandSeed,
  accentSeed,
  neutralSeed,
  brandScale,
  accentScale,
  neutralScale,
  typography,
  children,
  ...options
}: ThemeProviderProps) {
  // The provider owns the choice, so a ThemeSwitcher works with nothing else
  // wired; a different `theme` from the app replaces it.
  const [theme, setChoice] = useState<Theme>(themeProp);
  const [lastProp, setLastProp] = useState<Theme>(themeProp);
  if (themeProp !== lastProp) {
    setLastProp(themeProp);
    setChoice(themeProp);
  }
  const deviceScheme = useColorScheme();
  // A web build rendered on the server (Expo Router's static or server output)
  // can't know the visitor's appearance, and React keeps the server's styles
  // when it hydrates. So the first render on the web uses `defaultTheme`, as the
  // server did, and the device's appearance takes over right after.
  const [mounted, setMounted] = useState(Platform.OS !== "web");
  useEffect(() => setMounted(true), []);
  const scheme = mounted ? deviceScheme : null;
  const { width } = useWindowDimensions();
  const fallback = defaultTheme === "light" ? "light" : "dark";
  const resolvedTheme =
    theme === "system" ? (scheme === "light" || scheme === "dark" ? scheme : fallback) : theme;
  // Insets by value too: `useSafeAreaInsets()` returns a new object on every render.
  const seeds = { brand: brandSeed, accent: accentSeed, neutral: neutralSeed };
  const scales = { brand: brandScale, accent: accentScale, neutral: neutralScale };
  const key = JSON.stringify([resolvedTheme, options, fonts, insets, seeds, scales, typography]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` carries everything else by value.
  const value = useMemo(() => {
    const density = options.density ?? defaultSettings.density;
    // A scaling of its own wins; without one the density picks it.
    const scaling = options.scaling ?? DENSITIES[density].scaling;
    // A seed or scale picks "custom" for its scheme unless the scheme is set, as in core.
    const custom = {
      ...((brandSeed || brandScale) && { brand: "custom" as const }),
      ...((accentSeed || accentScale) && { accent: "custom" as const }),
      ...((neutralSeed || neutralScale) && { neutral: "custom" as const }),
    };
    return createTheme(
      { ...defaultSettings, ...custom, ...options, density, scaling, theme: resolvedTheme },
      width,
      fonts,
      insets,
      customSchemeTokens(seeds, scales),
      typography,
    );
  }, [key, width]);
  const choice = useMemo<ThemeChoice>(
    () => ({
      theme,
      resolvedTheme,
      setTheme: (next) => {
        setChoice(next);
        onThemeChange?.(next);
      },
    }),
    [theme, resolvedTheme, onThemeChange],
  );
  return (
    <ThemeChoiceContext.Provider value={choice}>
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    </ThemeChoiceContext.Provider>
  );
}

/**
 * The theme picked and a way to change it: the native side of core's
 * `useTheme()` (`theme`, `setTheme`), which on native is taken by the
 * resolved theme object. Outside a `ThemeProvider`, dark and a no-op.
 */
export function useThemeChoice(): ThemeChoice {
  return (
    useContext(ThemeChoiceContext) ?? { theme: "dark", resolvedTheme: "dark", setTheme: () => {} }
  );
}

/** Puts a theme made from the one around it (a StyleScope) under `children`. */
export function ThemeScope({ value, children }: { value: OnceTheme; children: ReactNode }) {
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** The resolved theme. Outside a `ThemeProvider`, core's defaults in dark. */
export function useTheme(): OnceTheme {
  const context = useContext(ThemeContext);
  const { width } = useWindowDimensions();
  return useMemo(
    () => context ?? createTheme({ ...defaultSettings, theme: "dark" }, width),
    [context, width],
  );
}

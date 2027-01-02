import { type ReactNode, useMemo } from "react";
import { customSchemeTokens, type SchemeScale } from "../theme/colorScheme";
import type { StyleSettings } from "../theme/resolve";
import { ThemeScope, useTheme } from "../theme/ThemeProvider";
import { createTheme, type FontFamilies } from "../theme/theme";
import type { TypographyConfig } from "../theme/typography";
import { Column, type FlexProps } from "./Flex";

/**
 * The part of the style a subtree can take on its own, as core's
 * `StyleScopeConfig`: colours, theme, solids, border and surface. Root-only
 * settings (scaling, density, body size) stay with the app.
 */
export interface StyleScopeConfig {
  brand?: StyleSettings["brand"];
  accent?: StyleSettings["accent"];
  neutral?: StyleSettings["neutral"];
  solid?: StyleSettings["solid"];
  solidStyle?: StyleSettings["solidStyle"];
  border?: StyleSettings["border"];
  surface?: StyleSettings["surface"];
  /** Generates the brand scheme from a colour (hex, `rgb()` or `oklch()`), as `brand: "custom"`. */
  brandSeed?: string;
  accentSeed?: string;
  neutralSeed?: string;
  brandScale?: SchemeScale;
  accentScale?: SchemeScale;
  neutralScale?: SchemeScale;
  /**
   * `"light"` or `"dark"` pins the subtree's theme; `"invert"` takes the
   * opposite of the theme around it; unset or `"system"`, it follows the app.
   */
  theme?: "light" | "dark" | "invert" | "system";
  /** Accepted for core's config; on a phone the page and surface colours come from `neutral` and `surface`. */
  pageBackground?: string;
  /** Accepted for core's config. */
  surfaceBackground?: string;
  /** Accepted for core's config. */
  ink?: { light?: string; dark?: string };
  /** The subtree's own type scale. What it leaves out keeps the app's. */
  typography?: TypographyConfig;
  /** Accepted for core's config. */
  tint?: string;
  /** Accepted for core's config. */
  emphasis?: string;
}

/** A font per role; unset roles keep the app's. */
export type StyleScopeFonts = Partial<Record<"heading" | "body" | "label" | "code", string>>;

export interface StyleScopeProps extends FlexProps {
  /** The subtree's style, in the shape of `once-ui.config`'s `style`. */
  config?: StyleScopeConfig;
  /** Font families the app has loaded, for this subtree. */
  fonts?: StyleScopeFonts;
  children?: ReactNode;
}

/**
 * Core's `StyleScope`: one look inside another screen, such as a venue's
 * brand on its booking card or a dark hero on a light screen. It builds a
 * theme from the one around it with `config` laid over, and every component
 * inside reads that theme. Two scopes with different brands sit side by side.
 *
 * ```tsx
 * <StyleScope config={{ brandSeed: "#0B6E4F", theme: "light" }} padding="16" radius="l">
 *   <Button>Book a table</Button>
 * </StyleScope>
 * ```
 */
export function StyleScope({ config = {}, fonts, children, ...flex }: StyleScopeProps) {
  const parent = useTheme();
  const key = JSON.stringify([config, fonts]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` carries config and fonts by value.
  const theme = useMemo(() => {
    const {
      theme: mode,
      brandSeed,
      accentSeed,
      neutralSeed,
      brandScale,
      accentScale,
      neutralScale,
      pageBackground: _page,
      surfaceBackground: _surface,
      ink: _ink,
      typography,
      tint: _tint,
      emphasis: _emphasis,
      ...style
    } = config;
    const resolved =
      mode === "invert"
        ? parent.settings.theme === "dark"
          ? "light"
          : "dark"
        : mode === "light" || mode === "dark"
          ? mode
          : parent.settings.theme;
    // A seed or scale picks "custom" for its scheme unless the scheme is set, as in core.
    const custom = {
      ...((brandSeed || brandScale) && { brand: "custom" as const }),
      ...((accentSeed || accentScale) && { accent: "custom" as const }),
      ...((neutralSeed || neutralScale) && { neutral: "custom" as const }),
    };
    const settings: StyleSettings = { ...parent.settings, ...custom, ...style, theme: resolved };
    const extra = {
      ...parent.extraTokens,
      ...customSchemeTokens(
        { brand: brandSeed, accent: accentSeed, neutral: neutralSeed },
        { brand: brandScale, accent: accentScale, neutral: neutralScale },
      ),
    };
    const families: FontFamilies = { ...parent.fonts, ...fonts };
    return createTheme(
      settings,
      parent.width,
      families,
      parent.insets,
      extra,
      typography,
      parent.typography,
    );
  }, [parent, key]);

  return (
    <ThemeScope value={theme}>
      <Column {...flex}>{children}</Column>
    </ThemeScope>
  );
}

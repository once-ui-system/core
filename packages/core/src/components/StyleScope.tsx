import { useId } from "react";
import type { EmphasisStyle, OnceUIStyleConfig, TintStyle } from "../contexts/ThemeProvider.js";
import { cssColor } from "../internal/cssColor.js";
import {
  type CustomScheme,
  type CustomSchemeSeeds,
  type CustomSchemeThemedScales,
  customSchemeThemeProperties,
  type ThemedSchemeScale,
} from "../utils/colorScheme.js";
import {
  hasInk,
  inkProperties,
  type ThemeColor,
  themeCssBlock,
  themeCssValue,
  themeSelector,
} from "../utils/themeCss.js";
import { typographyCss } from "../utils/typography.js";
import { Flex } from "./Flex.js";

/** A font per role, as a CSS `font-family` value or a `var(--…)` from next/font. */
export type StyleScopeFonts = Partial<Record<"heading" | "body" | "label" | "code", string>>;

/**
 * The part of `once-ui.config`'s `style` that a subtree can take on its own:
 * colours, theme, solids, border, surface and type scale. Root-only settings (scaling,
 * device font sizes, transitions) stay with the page.
 */
export type StyleScopeConfig = Pick<
  OnceUIStyleConfig,
  | "brand"
  | "accent"
  | "neutral"
  | "solid"
  | "solidStyle"
  | "border"
  | "surface"
  | "brandSeed"
  | "accentSeed"
  | "neutralSeed"
  | "brandScale"
  | "accentScale"
  | "neutralScale"
  | "pageBackground"
  | "surfaceBackground"
  | "ink"
  | "typography"
> & {
  /**
   * `"light"` or `"dark"` pins the subtree's theme; `"invert"` takes the
   * opposite of the theme around it (light on a dark page, dark on a light
   * one); unset, it follows the page.
   */
  theme?: "light" | "dark" | "invert" | "system";
  /**
   * The colour selected and filled controls take inside (ToggleButton's
   * selected state, the nav's current row, SegmentedControl's pill, the row
   * Slider), set as `data-tint`. Unset, the page's; a control's own `tone`
   * still wins.
   */
  tint?: TintStyle;
  /** How those controls carry it, `soft` or `solid`, set as `data-emphasis`. Unset, the page's. */
  emphasis?: EmphasisStyle;
};

export interface StyleScopeProps extends Omit<React.ComponentProps<typeof Flex>, "style"> {
  /** The subtree's style, in the shape of `once-ui.config`'s `style`. */
  config?: StyleScopeConfig;
  /** Fonts for this subtree; unset roles keep the page's. */
  fonts?: StyleScopeFonts;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const THEMES = ["light", "dark"] as const;
const SCHEMES = ["brand", "accent", "neutral"] as const;
/** The strong text that is white on dark, and takes the ink with it. */
const INK_TONES = ["brand", "accent", "neutral", "info", "warning", "danger", "success"];
const STEPS = [
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "1000",
  "1100",
  "1200",
  "600-15",
  "600-30",
  "600-50",
  // A light seed's own solids and on-solid text (customSchemeProperties).
  "solid-strong",
  "solid-medium",
  "on-solid-strong",
  "on-solid-medium",
  "on-solid-weak",
];

const ATTRIBUTES = [
  "brand",
  "accent",
  "neutral",
  "solid",
  "solidStyle",
  "border",
  "surface",
  "tint",
  "emphasis",
] as const;

const toKebab = (key: string) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const colorFor = (color: ThemeColor | undefined, theme: "light" | "dark") => {
  const safe = themeCssValue(typeof color === "string" ? color : color?.[theme]);
  return safe ? cssColor(safe.replace(/^--/, "")) : null;
};

/**
 * One site's look inside another page: a site builder's preview, a tenant's
 * page on a shared app, a block that keeps its client's brand. Writes the
 * config's `data-*` attributes on its own element and generates any custom
 * scheme (a seed colour, exact scales) for that element only, so two scopes
 * with different brands sit side by side.
 *
 * Server-safe: the scheme is in the HTML, so the first paint is already right.
 *
 * ```tsx
 * <StyleScope config={{ brandSeed: "#0B6E4F", theme: "light", border: "playful" }}
 *   fonts={{ heading: "var(--font-serif)" }}>
 *   <HeroSection title="Fresh bread every morning" />
 * </StyleScope>
 * ```
 */
const StyleScope = ({ ref, config = {}, fonts, style, children, ...rest }: StyleScopeProps) => {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const scope = `[data-style-scope="${id}"]`;
  // ThemeInit writes the app's own backgrounds and scales on `html:root` with a
  // `[data-surface][data-theme]` branch, which outranks one attribute. Repeated,
  // the scope's selector wins over the app's inside it, as the nearest should.
  const strong = scope.repeat(3);

  const seeds: CustomSchemeSeeds = {
    brand: config.brandSeed,
    accent: config.accentSeed,
    neutral: config.neutralSeed,
  };
  const scales: CustomSchemeThemedScales = {
    brand: config.brandScale as ThemedSchemeScale | undefined,
    accent: config.accentScale as ThemedSchemeScale | undefined,
    neutral: config.neutralScale as ThemedSchemeScale | undefined,
  };
  const { root, light, dark, byTheme } = customSchemeThemeProperties(seeds, scales);
  const perTheme = { light, dark };

  const schemes: CustomScheme[] = SCHEMES.filter(
    (scheme) => root[`--scheme-${scheme}-600`] || byTheme.includes(scheme),
  );

  const attributes: Record<string, string> = {};
  for (const key of ATTRIBUTES) {
    const value = config[key];
    if (typeof value === "string" && value) attributes[`data-${toKebab(key)}`] = value;
  }
  // A seed or scale implies "custom" when the scheme is not named.
  for (const scheme of schemes) {
    if (!attributes[`data-${scheme}`]) attributes[`data-${scheme}`] = "custom";
  }
  if (config.theme === "light" || config.theme === "dark" || config.theme === "invert") {
    attributes["data-theme"] = config.theme;
  }
  // Foundations resolves the contrast solid and the text colour again here.
  if (hasInk(config.ink)) attributes["data-ink"] = "custom";

  // Flat schemes and fonts go on the scope's own rule rather than an inline
  // style, which would turn the Flex into a client component; foundations'
  // `[data-brand="custom"]` reads them on this element.
  const inline: Record<string, string> = {};
  for (const [role, family] of Object.entries(fonts ?? {})) {
    if (family) inline[`--font-${role}`] = family;
  }

  // Per-theme scales and backgrounds key off the theme the scope is in: its
  // own `data-theme`, or the page's when it has none.
  const rules: string[] = [themeCssBlock(scope, inline), themeCssBlock(strong, root)];
  for (const theme of THEMES) {
    const properties: Record<string, string> = { ...perTheme[theme] };
    const page = colorFor(config.pageBackground, theme);
    if (page) properties["--page-background"] = page;
    const surface = colorFor(config.surfaceBackground, theme);
    if (surface) properties["--surface-background"] = surface;
    const ink = inkProperties(config.ink, theme);
    Object.assign(properties, ink);
    // A scope without a theme or a scheme of its own inherits the text
    // tokens already resolved, so they are pointed at the ink here.
    if (ink["--neutral-ink"]) {
      for (const tone of theme === "dark" ? INK_TONES : ["neutral"]) {
        properties[`--${tone}-on-background-strong`] = "var(--neutral-ink)";
      }
    }
    rules.push(
      themeCssBlock(
        `${strong}${themeSelector(theme)},:root[data-theme="${theme}"] ${scope}:not([data-theme]),${strong} ${themeSelector(theme)}`,
        properties,
      ),
    );
    // The other theme nested in the scope goes back to its default.
    if (hasInk(config.ink) && !ink["--neutral-ink"]) {
      rules.push(
        themeCssBlock(`${strong} ${themeSelector(theme)}`, inkProperties(undefined, theme, true)),
      );
    }
  }
  // A nested `data-theme` re-resolves the function steps from foundations'
  // palette; point them back at this scope's custom ramp.
  for (const scheme of schemes) {
    const remap: Record<string, string> = {};
    for (const step of STEPS) {
      remap[`--function-${scheme}-${step}`] = `var(--scheme-${scheme}-${step})`;
    }
    rules.push(themeCssBlock(`${scope} [data-theme]`, remap));
  }
  rules.push(typographyCss(scope, config.typography));
  const css = rules.join("");

  return (
    <Flex
      ref={ref}
      direction="column"
      data-style-scope={id}
      {...attributes}
      style={style}
      {...rest}
    >
      {css && (
        <style
          // biome-ignore lint/security/noDangerouslySetInnerHtml: generated scheme values and config colours that themeCssValue has checked
          dangerouslySetInnerHTML={{ __html: css }}
        />
      )}
      {children}
    </Flex>
  );
};

StyleScope.displayName = "StyleScope";

export { StyleScope };

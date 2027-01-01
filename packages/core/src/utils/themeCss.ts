import { cssColor } from "../internal/cssColor.js";
import {
  type CustomScheme,
  type CustomSchemeSeeds,
  type CustomSchemeThemedScales,
  customSchemeThemeProperties,
} from "./colorScheme.js";

/**
 * A colour for both themes, or one per theme: a token name
 * (`"neutral-background-weak"`, `"--my-page"`) or any CSS colour (`"#F7F5EF"`,
 * `"oklch(0.98 0.01 90)"`). A theme left out keeps the stylesheet's value.
 */
export type ThemeColor = string | { light?: string; dark?: string };

/**
 * The strongest text colour, per theme: a token name or any CSS colour. A
 * theme left out keeps the default, white on dark and the darkest neutral on
 * light.
 */
export interface ThemeInk {
  light?: string;
  dark?: string;
}

/**
 * What `ink` sets in `theme`. The contrast solid is the ink itself, and its
 * hover and pressed steps are the ink moved towards the page, at about the
 * distance the default's steps have. Without an ink, `reset` gives the theme
 * its defaults back, for one nested in the theme that has one.
 */
export function inkProperties(
  ink: ThemeInk | undefined,
  theme: "light" | "dark",
  reset = false,
): Record<string, string> {
  const color = colorValue(ink?.[theme]);
  if (!color) {
    return reset
      ? {
          "--neutral-ink": "initial",
          "--neutral-ink-strong": "initial",
          "--neutral-ink-weak": "initial",
        }
      : {};
  }
  const [strong, weak, toward] = theme === "dark" ? [94, 90, "black"] : [80, 70, "white"];
  return {
    "--neutral-ink": color,
    "--neutral-ink-strong": `color-mix(in oklab, ${color} ${strong}%, ${toward})`,
    "--neutral-ink-weak": `color-mix(in oklab, ${color} ${weak}%, ${toward})`,
  };
}

/** Whether `ink` holds a colour that can be written, for either theme. */
export const hasInk = (ink: ThemeInk | undefined): ink is ThemeInk =>
  Boolean(colorValue(ink?.light) || colorValue(ink?.dark));

export interface ThemeStyleInput {
  seeds: CustomSchemeSeeds;
  scales: CustomSchemeThemedScales;
  pageBackground?: ThemeColor;
  surfaceBackground?: ThemeColor;
  ink?: ThemeInk;
}

const THEMES = ["light", "dark"] as const;

/**
 * An element in `theme`: `data-theme` set to it, or `data-theme="invert"`
 * whose nearest themed ancestor is the other theme. Foundations' shipped CSS
 * spells every `[data-theme=…]` this way (scripts/theme-invert.cjs); rules
 * built at runtime use it so custom scales and backgrounds follow an invert
 * subtree too. `:where()` weighs nothing and `:is()` takes its heaviest
 * branch, so it has the specificity of `[data-theme="dark"]`.
 */
export function themeSelector(theme: "light" | "dark"): string {
  const other = theme === "dark" ? "light" : "dark";
  return (
    `:is([data-theme="${theme}"],[data-theme="invert"]` +
    `:where([data-theme="${other}"] *)` +
    `:not(:where([data-theme="${other}"] [data-theme="${theme}"] *)))`
  );
}

/** The steps `data-<scheme>="custom"` maps, as foundations' function.scss does. */
const SCHEME_STEPS = [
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

/**
 * A config value as something safe to write into a declaration, or `null`.
 * Nothing that could close the declaration or the rule gets through, so a
 * value cannot add CSS of its own.
 */
export function themeCssValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || /[;{}<>\\\n\r]/.test(trimmed)) return null;
  return trimmed;
}

/** A {@link ThemeColor} entry as a CSS value: tokens become `var(--…)`. */
function colorValue(value: string | undefined): string | null {
  const safe = themeCssValue(value);
  if (!safe) return null;
  return cssColor(safe.replace(/^--/, ""));
}

const forTheme = (color: ThemeColor | undefined, theme: "light" | "dark") =>
  colorValue(typeof color === "string" ? color : color?.[theme]);

/**
 * Declarations for custom properties. A name can come from a config's own keys
 * (a font role, a scale's step), so it is checked as the values are: only
 * plain `--name` properties are written.
 */
export const themeCssDeclarations = (properties: Record<string, unknown>): string =>
  Object.entries(properties)
    .map(([property, value]) => {
      const safe = /^--[\w-]+$/.test(property) ? themeCssValue(value) : null;
      return safe ? `${property}:${safe};` : "";
    })
    .join("");

/** A rule holding {@link themeCssDeclarations}, or nothing when none is left. */
export const themeCssBlock = (selector: string, properties: Record<string, unknown>): string => {
  const body = themeCssDeclarations(properties);
  return body ? `${selector}{${body}}` : "";
};

/**
 * The theme-dependent half of `ThemeInit`'s stylesheet: per-theme scheme
 * scales, the page and surface backgrounds and the ink. Each rule matches `<html>` in
 * that theme and any `data-theme` subtree, so a dark hero on a light page gets
 * the dark values too.
 *
 * `html:root` outranks foundations' `[data-theme]` and
 * `[data-surface][data-theme]` rules whatever order the stylesheets load in.
 *
 * Returns `root` (properties for both themes, as `customSchemeProperties`
 * gives them), `css` (the per-theme rules, empty when there are none) and
 * `schemes` (every custom scheme that produced steps, which implies
 * `"custom"`).
 */
export function themeStyle({
  seeds,
  scales,
  pageBackground,
  surfaceBackground,
  ink,
}: ThemeStyleInput): {
  root: Record<string, string>;
  css: string;
  schemes: CustomScheme[];
} {
  const { root, light, dark, byTheme } = customSchemeThemeProperties(seeds, scales);
  const byThemeProperties = { light, dark };
  const rules: string[] = [];

  for (const theme of THEMES) {
    const properties: Record<string, string> = { ...byThemeProperties[theme] };
    const page = forTheme(pageBackground, theme);
    if (page) properties["--page-background"] = page;
    // Both themes, or a light card in a dark section would keep dark's ink.
    Object.assign(properties, inkProperties(ink, theme, hasInk(ink)));
    rules.push(
      themeCssBlock(
        `html:root[data-theme="${theme}"],html:root ${themeSelector(theme)}`,
        properties,
      ),
    );
  }

  // The filled surface only: translucent is a different material (a tint and
  // a blur), and keeps its own.
  for (const theme of THEMES) {
    const surface = forTheme(surfaceBackground, theme);
    if (!surface) continue;
    rules.push(
      themeCssBlock(
        `html:root[data-surface="filled"][data-theme="${theme}"],html:root[data-surface="filled"] ${themeSelector(theme)}`,
        { "--surface-background": surface },
      ),
    );
  }

  // `--function-<scheme>-*` resolve on <html>, so a subtree that redeclares
  // the scheme's steps still inherits <html>'s ramp. Remapping them on the
  // subtree is what lets a dark hero read its own steps.
  for (const scheme of byTheme) {
    const remap: Record<string, string> = {};
    for (const step of SCHEME_STEPS) {
      remap[`--function-${scheme}-${step}`] = `var(--scheme-${scheme}-${step})`;
    }
    rules.push(themeCssBlock(`html:root[data-${scheme}="custom"] [data-theme]`, remap));
  }

  const schemes = (["brand", "accent", "neutral"] as const).filter(
    (scheme) => root[`--scheme-${scheme}-600`] || byTheme.includes(scheme),
  );
  return { root, css: rules.join(""), schemes };
}

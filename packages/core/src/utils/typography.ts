import { themeCssBlock } from "./themeCss.js";

export type TypographyFamily = "display" | "heading" | "body" | "label" | "code";
export type TypographySize = "xl" | "l" | "m" | "s" | "xs";
export type TypographyWeight = "default" | "normal" | "medium" | "strong";

/** The measures of one text style. */
export interface TypographyMeasures {
  /** A number is px at the default root size (`18` is 1.125rem); a string is any CSS length, `clamp()` included. */
  size?: number | string;
  /** A number is a multiple of the size (`1.1`); a string is a CSS length. Unset with a `size`, the style's usual ratio. */
  lineHeight?: number | string;
  /** A CSS length, best in `em` so it follows the size: `"-0.03em"`. */
  letterSpacing?: string;
}

/**
 * One text style (`display.xl`, `body.m`). Its measures hold at every width;
 * `m` and `s` change them from 1024px and from 768px down.
 */
export interface TypographyStyle extends TypographyMeasures {
  m?: TypographyMeasures;
  s?: TypographyMeasures;
}

/** One family's text styles, by size, and what they share. */
export interface TypographyFamilyConfig {
  xl?: TypographyStyle;
  l?: TypographyStyle;
  m?: TypographyStyle;
  s?: TypographyStyle;
  xs?: TypographyStyle;
  /** The font weight behind each weight name, for this family alone: `{ strong: 700 }`. */
  weight?: Partial<Record<TypographyWeight, number | string>>;
  /** Every size's line height, unless the size sets its own. */
  lineHeight?: number | string;
  /** Every size's letter spacing, unless the size sets its own. */
  letterSpacing?: string;
}

/**
 * The type scale, family by family: `{ display: { weight: { strong: 700 }, xl:
 * { size: 72, letterSpacing: "-0.03em" } } }`. Whatever is left out keeps its
 * default.
 */
export type TypographyConfig = Partial<Record<TypographyFamily, TypographyFamilyConfig>>;

const FAMILIES = ["display", "heading", "body", "label", "code"] as const;
const SIZES = ["xl", "l", "m", "s", "xs"] as const;
const WEIGHTS = ["default", "normal", "medium", "strong"] as const;
/** Foundations' `m` and `s` breakpoints, widest first so the narrower one wins. */
const BREAKPOINTS = [
  ["m", 1024],
  ["s", 768],
] as const;

/** Line height over size in foundations' own scale, `xl` to `xs`; `code` measures as `label`. */
const RATIOS: Record<TypographyFamily, readonly number[]> = {
  display: [1, 1.06, 1.08, 1.2, 1.25],
  heading: [1.33, 1.32, 1.2, 1.33, 1.25],
  body: [1.4, 1.33, 1.5, 1.29, 1.33],
  label: [1.33, 1.25, 1.35, 1.21, 1.17],
  code: [1.33, 1.25, 1.35, 1.21, 1.17],
};

const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

const text = (value: unknown) => (finite(value) ? String(value) : value);

/** A size's name, as a `var()`; `code` falls back to the label scale foundations gives it. */
const sizeRef = (family: TypographyFamily, size: TypographySize) =>
  family === "code"
    ? `var(--font-size-code-${size}, var(--font-size-label-${size}))`
    : `var(--font-size-${family}-${size})`;

function measures(
  family: TypographyFamily,
  size: TypographySize,
  { size: fontSize, lineHeight, letterSpacing }: TypographyMeasures,
  /** The base rule already sets a line height, which follows the size by itself. */
  hasHeight = false,
): Record<string, unknown> {
  const style = `${family}-${size}`;
  const properties: Record<string, unknown> = {};
  if (fontSize !== undefined) {
    properties[`--font-size-${style}`] = finite(fontSize) ? `${fontSize / 16}rem` : fontSize;
  }
  // A new size on the old line height would overlap its own lines or gape.
  const height =
    lineHeight ??
    (fontSize !== undefined && !hasHeight ? RATIOS[family][SIZES.indexOf(size)] : undefined);
  if (height !== undefined) {
    // Written as a length, not a bare ratio: field and editor styles add to it.
    properties[`--line-height-${style}`] = finite(height)
      ? `calc(${sizeRef(family, size)} * ${height})`
      : height;
  }
  if (letterSpacing !== undefined) properties[`--letter-spacing-${style}`] = letterSpacing;
  return properties;
}

/**
 * A {@link TypographyConfig} as rules for `selector` that set the custom
 * properties foundations' text classes read, breakpoints included. Only known
 * families, sizes and weights are read, and every value passes
 * `themeCssValue`, so a config from a database cannot add CSS of its own.
 */
export function typographyCss(selector: string, config: TypographyConfig | undefined): string {
  if (!config) return "";
  const base: Record<string, unknown> = {};
  const narrow: Record<"m" | "s", Record<string, unknown>> = { m: {}, s: {} };

  for (const family of FAMILIES) {
    const styles = config[family];
    if (!styles) continue;
    for (const weight of WEIGHTS) {
      const value = text(styles.weight?.[weight]);
      if (value === undefined) continue;
      base[`--font-${family}-weight-${weight}`] = value;
      // The plain value a few component styles read. Display's is every
      // family's fallback, so it stays.
      if (family !== "display" && (weight === "default" || weight === "strong")) {
        base[`--font-weight-${family}-${weight}`] = value;
      }
    }
    for (const size of SIZES) {
      const { m, s, ...own }: TypographyStyle = styles[size] ?? {};
      const lineHeight = own.lineHeight ?? styles.lineHeight;
      const letterSpacing = own.letterSpacing ?? styles.letterSpacing;
      Object.assign(base, measures(family, size, { ...own, lineHeight, letterSpacing }));
      for (const [key, at] of [
        ["m", m],
        ["s", s],
      ] as const) {
        if (!at) continue;
        const hasHeight = `--line-height-${family}-${size}` in base;
        Object.assign(narrow[key], measures(family, size, at, hasHeight));
      }
    }
  }

  return (
    themeCssBlock(selector, base) +
    BREAKPOINTS.map(([key, width]) => {
      const rule = themeCssBlock(selector, narrow[key]);
      return rule && `@media (max-width: ${width}px){${rule}}`;
    }).join("")
  );
}

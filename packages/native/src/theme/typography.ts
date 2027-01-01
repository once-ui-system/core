import type { TextSize, TextType, TextWeight } from "../types";
import type { TokenValue } from "./resolve";

/** The measures of one text style, as core's `TypographyMeasures`. */
export interface TypographyMeasures {
  /** A number is px at the default root size; a string is `"1.5rem"`, `"24px"` or a `clamp()` of those and `vw`. */
  size?: number | string;
  /** A number is a multiple of the size (`1.1`); a string is a length. Unset with a `size`, the style's usual ratio. */
  lineHeight?: number | string;
  /** A length, best in `em` so it follows the size: `"-0.03em"`. */
  letterSpacing?: string;
}

/**
 * One text style (`display.xl`, `body.m`). Its measures hold at every width;
 * `m` and `s` change them from 1024 and from 768 points down, so a phone reads `s`.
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
  weight?: Partial<Record<TextWeight, number | string>>;
  /** Every size's line height, unless the size sets its own. */
  lineHeight?: number | string;
  /** Every size's letter spacing, unless the size sets its own. */
  letterSpacing?: string;
}

/**
 * The type scale, family by family, in the shape of core's `style.typography`:
 * `{ display: { weight: { strong: 700 }, xl: { size: 72, s: { size: 44 } } } }`.
 * Whatever is left out keeps its default.
 */
export type TypographyConfig = Partial<Record<TextType, TypographyFamilyConfig>>;

/** A config resolved for one screen, in points: `"display-xl"` measures and `"display-strong"` weights. */
export interface ResolvedTypography {
  styles: Record<string, { size?: number; lineHeight?: number; letterSpacing?: string }>;
  weights: Record<string, string>;
}

const SIZES: readonly TextSize[] = ["xl", "l", "m", "s", "xs"];

/** Line height over size in foundations' own scale, `xl` to `xs`, as in core. */
const RATIOS: Record<TextType, readonly number[]> = {
  display: [1, 1.06, 1.08, 1.2, 1.25],
  heading: [1.33, 1.32, 1.2, 1.33, 1.25],
  body: [1.4, 1.33, 1.5, 1.29, 1.33],
  label: [1.33, 1.25, 1.35, 1.21, 1.17],
  code: [1.33, 1.25, 1.35, 1.21, 1.17],
};

export interface LengthContext {
  rem: number;
  /** The screen's width, for `vw`. */
  width: number;
  /** The text's size, for `em`. */
  em?: number;
}

/** Splits at the commas outside brackets. */
function args(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === "(") depth++;
    else if (list[i] === ")") depth--;
    else if (list[i] === "," && depth === 0) {
      parts.push(list.slice(start, i));
      start = i + 1;
    }
  }
  return [...parts, list.slice(start)];
}

/**
 * A CSS length in points: `px`, `rem`, `em` and `vw`, sums of them, and
 * `clamp()`, `min()` and `max()`. Anything else is `undefined`, and the
 * default stays.
 */
export function cssLength(
  value: TokenValue | undefined,
  context: LengthContext,
): number | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  const call = text.match(/^(clamp|min|max|calc)\((.*)\)$/);
  if (call) {
    const parts = args(call[2]).map((part) => cssLength(part, context));
    if (!parts.every((part): part is number => part !== undefined)) return undefined;
    if (call[1] === "min") return Math.min(...parts);
    if (call[1] === "max") return Math.max(...parts);
    if (call[1] === "calc") return parts.length === 1 ? parts[0] : undefined;
    return parts.length === 3 ? Math.max(parts[0], Math.min(parts[1], parts[2])) : undefined;
  }
  const units: Record<string, number | undefined> = {
    px: 1,
    rem: context.rem,
    em: context.em,
    vw: context.width / 100,
  };
  const TERM = /([+-]?)\s*(\d*\.?\d+)(px|rem|em|vw)\s*/y;
  let total = 0;
  for (let at = 0; at < text.length; at = TERM.lastIndex) {
    TERM.lastIndex = at;
    const term = TERM.exec(text);
    const unit = units[term?.[3] ?? ""];
    // Two terms need a sign between them.
    if (!term || unit === undefined || (at > 0 && !term[1])) return undefined;
    total += (term[1] === "-" ? -1 : 1) * Number(term[2]) * unit;
  }
  return text ? total : undefined;
}

const positive = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

/**
 * A config resolved for a screen `width`: the native side of core's
 * `typographyCss`. `defaultSize` gives a style's own size, for a line height
 * set without one.
 */
export function resolveTypography(
  config: TypographyConfig | undefined,
  context: LengthContext,
  breakpoints: { m: number; s: number },
  defaultSize: (style: string) => number,
): ResolvedTypography {
  const resolved: ResolvedTypography = { styles: {}, weights: {} };
  for (const family of Object.keys(RATIOS) as TextType[]) {
    const shared = config?.[family];
    if (!shared) continue;
    for (const [weight, value] of Object.entries(shared.weight ?? {})) {
      if (positive(value) || typeof value === "string")
        resolved.weights[`${family}-${weight}`] = String(value);
    }
    SIZES.forEach((size, at) => {
      const { m, s, ...own }: TypographyStyle = shared[size] ?? {};
      const set: TypographyMeasures = {
        lineHeight: own.lineHeight ?? shared.lineHeight,
        letterSpacing: own.letterSpacing ?? shared.letterSpacing,
        size: own.size,
      };
      for (const narrow of [
        context.width <= breakpoints.m ? m : undefined,
        context.width <= breakpoints.s ? s : undefined,
      ]) {
        for (const key of ["size", "lineHeight", "letterSpacing"] as const) {
          if (narrow?.[key] !== undefined) set[key] = narrow[key] as never;
        }
      }
      const style = `${family}-${size}`;
      const points = positive(set.size)
        ? (set.size / 16) * context.rem
        : cssLength(set.size, context);
      // A new size on the old line height would overlap its own lines or gape.
      const height = set.lineHeight ?? (points === undefined ? undefined : RATIOS[family][at]);
      const em = points ?? defaultSize(style);
      const lineHeight = positive(height) ? em * height : cssLength(height, { ...context, em });
      const measures = {
        ...(points !== undefined && { size: points }),
        ...(lineHeight !== undefined && { lineHeight }),
        ...(set.letterSpacing !== undefined && { letterSpacing: set.letterSpacing }),
      };
      if (Object.keys(measures).length > 0) resolved.styles[style] = measures;
    });
  }
  return resolved;
}

/** A scope's type scale over the one around it, measure by measure, as custom properties inherit. */
export function mergeTypography(
  parent: ResolvedTypography,
  own: ResolvedTypography,
): ResolvedTypography {
  const styles = { ...parent.styles };
  for (const [style, measures] of Object.entries(own.styles))
    styles[style] = { ...styles[style], ...measures };
  return { styles, weights: { ...parent.weights, ...own.weights } };
}

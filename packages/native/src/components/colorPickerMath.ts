/**
 * Colour math for ColorPicker, the same as core's: HSV, which the area and
 * the hue track are laid out in, and the three formats it reads and writes
 * (hex, rgb, oklch). React Native draws hex and rgb; oklch is converted.
 */

export type Rgb = { r: number; g: number; b: number; a: number };
export type Hsva = { h: number; s: number; v: number; a: number };
export type ColorFormat = "hex" | "rgb" | "oklch";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function fromLinear(x: number) {
  const c = clamp01(x);
  return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
}

/** OKLCH (L from 0 to 1, chroma, hue in degrees) to sRGB from 0 to 255. */
export function oklchToRgb(l: number, c: number, h: number, alpha = 1): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: fromLinear(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
    g: fromLinear(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
    b: fromLinear(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_),
    a: alpha,
  };
}

function number(token: string, scale = 1) {
  return token.endsWith("%") ? (Number.parseFloat(token) / 100) * scale : Number.parseFloat(token);
}

/** A hex, `rgb()`/`rgba()` or `oklch()` color, or `undefined` for anything else. */
export function parseColor(input: string | undefined): Rgb | undefined {
  if (!input) return undefined;
  const value = input.trim().toLowerCase();
  const hex = value.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = [...digits].map((d) => d + d).join("");
    }
    if (digits.length !== 6 && digits.length !== 8) return undefined;
    const n = (i: number) => Number.parseInt(digits.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: digits.length === 8 ? n(6) / 255 : 1 };
  }
  const fn = value.match(/^(rgba?|oklch)\(([^)]+)\)$/);
  if (!fn) return undefined;
  const parts = fn[2].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3 || parts.some((p) => Number.isNaN(Number.parseFloat(p)))) return undefined;
  const alpha = parts[3] !== undefined ? number(parts[3]) : 1;
  if (fn[1] === "oklch") {
    return oklchToRgb(number(parts[0]), number(parts[1], 0.4), Number.parseFloat(parts[2]), alpha);
  }
  return {
    r: number(parts[0], 255),
    g: number(parts[1], 255),
    b: number(parts[2], 255),
    a: alpha,
  };
}

const hex2 = (value: number) =>
  Math.round(Math.min(255, Math.max(0, value)))
    .toString(16)
    .padStart(2, "0");

/** `#rrggbb`, or `#rrggbbaa` when the color is not opaque. */
export function toHex(color: Rgb) {
  const base = `#${hex2(color.r)}${hex2(color.g)}${hex2(color.b)}`;
  return color.a < 1 ? `${base}${hex2(color.a * 255)}` : base;
}

const round = (n: number, digits = 0) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

export function hsvToRgb({ h, s, v, a }: Hsva): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255, a };
}

/** HSV for an RGB colour. Grey has no hue, so `keepHue` is kept for it. */
export function rgbToHsv({ r, g, b, a }: Rgb, keepHue = 0): Hsva {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb);
  const d = max - Math.min(rr, gg, bb);
  let h = keepHue;
  if (d > 0) {
    if (max === rr) h = 60 * (((gg - bb) / d + 6) % 6);
    else if (max === gg) h = 60 * ((bb - rr) / d + 2);
    else h = 60 * ((rr - gg) / d + 4);
  }
  return { h, s: max === 0 ? 0 : d / max, v: max, a };
}

const toLinear = (c: number) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};

function rgbToOklch({ r, g, b }: Rgb) {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  const H = C < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return { L, C, H };
}

/** The colour as text in one of the picker's formats. */
export function formatColor(hsva: Hsva, format: ColorFormat): string {
  const rgb = hsvToRgb(hsva);
  const a = round(hsva.a, 2);
  if (format === "hex") return toHex({ ...rgb, a });
  if (format === "rgb") {
    const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((n) => Math.round(n));
    return a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
  }
  const { L, C, H } = rgbToOklch(rgb);
  const body = `${round(L * 100, 1)}% ${round(C, 3)} ${round(H, 1)}`;
  return a < 1 ? `oklch(${body} / ${a})` : `oklch(${body})`;
}

/** HSV for any colour `parseColor` reads, or undefined. */
export function parseHsva(input: string | undefined, keepHue = 0): Hsva | undefined {
  const rgb = parseColor(input);
  return rgb ? rgbToHsv(rgb, keepHue) : undefined;
}

/** Which format a typed or passed value is written in. */
export function detectFormat(input: string | undefined): ColorFormat | undefined {
  const value = input?.trim().toLowerCase() ?? "";
  if (value.startsWith("#")) return "hex";
  if (value.startsWith("rgb")) return "rgb";
  if (value.startsWith("oklch")) return "oklch";
  return undefined;
}

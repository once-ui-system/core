/**
 * Colour math for ColorPicker: HSV, which the picker's area and hue track are
 * laid out in, and the three formats it writes (hex, rgb, oklch). Parsing goes
 * through `parseColor`, which reads all three.
 */
import { parseColor, type Rgb, toHex } from "../utils/colorMath.js";

export type Hsva = { h: number; s: number; v: number; a: number };
export type ColorFormat = "hex" | "rgb" | "oklch";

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

import type { ValueFormat } from "./interfaces";
import { formatNumber } from "./scale";

const STEPS: [number, string][] = [
  [1e12, "T"],
  [1e9, "B"],
  [1e6, "M"],
  [1e3, "K"],
];

/** `12.4K` where the engine's `Intl` cannot write a compact number. */
function compact(value: number): string {
  const size = Math.abs(value);
  let at = STEPS.findIndex(([step]) => size >= step);
  if (at < 0) return String(Math.round(value * 10) / 10);
  // 999,960 rounds up to the next step: 1M, not 1000K.
  if (at > 0 && Math.round((size / STEPS[at][0]) * 10) / 10 >= 1000) at -= 1;
  const [step, unit] = STEPS[at];
  return `${Math.round((value / step) * 10) / 10}${unit}`;
}

/**
 * Core's `makeValueFormatter`: writes a number as `format` says, in `locale`
 * (`"en-US"` unless set). Hermes writes most of `Intl` with the phone's own
 * formatter; what it cannot write falls back to plain digits.
 */
export function makeValueFormatter(
  format: ValueFormat | undefined,
  locale = "en-US",
): (value: number) => string {
  if (typeof format === "function") return format;
  const options: Intl.NumberFormatOptions =
    format === "compact"
      ? { notation: "compact", maximumFractionDigits: 1 }
      : format === "percent"
        ? { style: "percent", maximumFractionDigits: 1 }
        : format && format !== "number"
          ? format
          : { maximumFractionDigits: 2 };
  const make = (tag: string) => {
    try {
      return new Intl.NumberFormat(tag, options);
    } catch {
      return undefined;
    }
  };
  const intl = make(locale) ?? make("en-US");
  if (format === "compact" && intl?.resolvedOptions().notation !== "compact") return compact;
  if (intl) return (value) => intl.format(value);
  return format === "percent"
    ? (value) => `${formatNumber(Math.round(value * 1000) / 10)}%`
    : formatNumber;
}

/** A chart's writer: plain grouped digits until `valueFormat` or `locale` is set. */
export const chartFormatter = (format?: ValueFormat, locale?: string) =>
  format === undefined && locale === undefined ? formatNumber : makeValueFormatter(format, locale);

"use client";

import type React from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { LeafProps } from "../interfaces.js";
import {
  type ColorFormat,
  detectFormat,
  formatColor,
  type Hsva,
  hsvToRgb,
  parseHsva,
  rgbToHsv,
} from "../internal/colorPickerMath.js";
import { useLabels } from "../internal/localeLabels.js";
import { toHex } from "../utils/colorMath.js";
import classNames from "../utils/cx.js";
import { takeLeafProps } from "../utils/leafLayout.js";
import styles from "./ColorPicker.module.scss";
import { Column } from "./Column.js";
import { Flex } from "./Flex.js";
import { Grid } from "./Grid.js";
import { IconButton } from "./IconButton.js";
import { Input } from "./Input.js";
import { Row } from "./Row.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { Text } from "./Text.js";

interface ColorPickerLabels {
  /** The saturation and brightness area. Defaults to `"Saturation and brightness"`. */
  area?: string;
  /** Defaults to `"Hue"`. */
  hue?: string;
  /** Defaults to `"Opacity"`. */
  alpha?: string;
  /** The eyedropper button. Defaults to `"Pick a colour from the screen"`. */
  eyeDropper?: string;
  /** The format switch. Defaults to `"Format"`. */
  format?: string;
  /** The RGB channel fields. Default to `"Red"`, `"Green"`, `"Blue"`. */
  red?: string;
  green?: string;
  blue?: string;
  /** The swatch row. Defaults to `"Swatches"`. */
  swatches?: string;
  /** The theme swatches' names. */
  brand?: string;
  accent?: string;
  neutral?: string;
}

const DEFAULT_LABELS: Required<ColorPickerLabels> = {
  area: "Saturation and brightness",
  hue: "Hue",
  alpha: "Opacity",
  eyeDropper: "Pick a colour from the screen",
  format: "Format",
  red: "Red",
  green: "Green",
  blue: "Blue",
  swatches: "Swatches",
  brand: "Brand",
  accent: "Accent",
  neutral: "Neutral",
};

const FORMATS: { label: string; value: ColorFormat }[] = [
  { label: "HEX", value: "hex" },
  { label: "RGB", value: "rgb" },
  { label: "OKLCH", value: "oklch" },
];

/** The theme's colours offered as swatches: read from the page when picked. */
const THEME_SWATCHES = ["brand", "accent", "neutral"] as const;

interface ColorPickerProps extends LeafProps {
  /** The colour, controlled: hex, `rgb()`/`rgba()` or `oklch()`. */
  value?: string;
  /** The starting colour when the picker keeps its own. Defaults to `#808080`. */
  defaultValue?: string;
  /** Every change, while dragging too, written in the current `format`. */
  onValueChange?: (value: string) => void;
  /** Once a change is done: on pointer release, a key, a swatch, a typed value. */
  onValueCommit?: (value: string) => void;
  /** Show the opacity track and keep the alpha in the value. */
  supportAlpha?: boolean;
  /** The format the value is written in and the field shows. Defaults to the format of `value`, else hex. */
  format?: ColorFormat;
  /** Called when the person switches format. Without `format`, the picker keeps the choice itself. */
  onFormatChange?: (format: ColorFormat) => void;
  /** Colours offered in the swatch row, after the theme's own. */
  swatches?: string[];
  /** Offer the theme's brand, accent and neutral colours as swatches. Defaults to true. */
  themeSwatches?: boolean;
  /** Show the eyedropper where the browser has one (Chromium). Defaults to true. */
  eyeDropper?: boolean;
  disabled?: boolean;
  /** The picker's text, for a translated interface. */
  labels?: ColorPickerLabels;
}

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };
const eyeDropperApi = (): EyeDropperCtor | undefined =>
  typeof window === "undefined"
    ? undefined
    : (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;

/** A CSS colour the page resolves (a token) as one `parseColor` reads. */
function resolveCss(el: HTMLElement): string {
  const css = getComputedStyle(el).backgroundColor;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return css;
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return toHex({ r, g, b, a: a / 255 });
  } catch {
    return css;
  }
}

/**
 * A colour picker drawn by Once UI, the same on every browser: a saturation
 * and brightness area, a hue track, an opacity track, a field that reads and
 * writes hex, RGB or OKLCH, the theme's colours and your own as swatches, and
 * the browser's eyedropper where there is one. Every track is a slider for
 * the keyboard (arrows, Shift for larger steps, Home and End).
 *
 * `ColorInput` opens it in a dropdown; use it on its own in a panel.
 */
/**
 * One number of the colour (a channel), as a compact field: its letter in
 * front, typed digits taken on Enter or blur, arrow keys step it (Shift by 10).
 */
const ChannelField = ({
  id,
  letter,
  label,
  value,
  max,
  disabled,
  onCommit,
}: {
  id: string;
  letter: string;
  label: string;
  value: number;
  max: number;
  disabled: boolean;
  onCommit: (value: number) => void;
}) => {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (raw: string | null) => {
    setDraft(null);
    if (raw === null) return;
    const n = Number.parseFloat(raw);
    if (Number.isFinite(n)) onCommit(Math.min(max, Math.max(0, Math.round(n))));
  };
  return (
    <Input
      id={id}
      size="xxs"
      label={label}
      inputMode="numeric"
      autoComplete="off"
      // Shrink to the grid cell: a text input is ~20 characters wide by default.
      style={{ minWidth: 0 }}
      value={draft ?? String(value)}
      disabled={disabled}
      prefix={
        <Text variant="label-default-s" onBackground="neutral-weak" aria-hidden="true">
          {letter}
        </Text>
      }
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => commit(draft)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit(draft);
        } else if (e.key === "Escape" && draft !== null) {
          e.stopPropagation();
          setDraft(null);
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          const step = (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1);
          commit(String(value + step));
        }
      }}
    />
  );
};

const ColorPicker = ({
  value,
  defaultValue = "#808080",
  onValueChange,
  onValueCommit,
  supportAlpha = false,
  format: formatProp,
  onFormatChange,
  swatches,
  themeSwatches = true,
  eyeDropper = true,
  disabled = false,
  labels,
  ...rest
}: ColorPickerProps) => {
  const text = useLabels("colorPicker", DEFAULT_LABELS, labels);
  const [leaf, { className, style }] = takeLeafProps(rest);
  const id = useId();

  const [hsva, setHsva] = useState<Hsva>(
    () => parseHsva(value ?? defaultValue) ?? { h: 0, s: 0, v: 0.5, a: 1 },
  );
  const [ownFormat, setOwnFormat] = useState<ColorFormat>(
    () => detectFormat(value ?? defaultValue) ?? "hex",
  );
  const format = formatProp ?? ownFormat;
  const shown = formatColor(supportAlpha ? hsva : { ...hsva, a: 1 }, format);
  const [draft, setDraft] = useState<string | null>(null);

  // Follow a CHANGED `value` (a reset, an undo), keeping the hue on greys.
  const lastEmitted = useRef<string | undefined>(undefined);
  const [followed, setFollowed] = useState(value);
  if (value !== followed) {
    setFollowed(value);
    if (value !== lastEmitted.current) {
      const next = parseHsva(value, hsva.h);
      if (next) setHsva(next);
    }
  }

  const emit = useCallback(
    (next: Hsva, commit: boolean) => {
      setHsva(next);
      const out = formatColor(supportAlpha ? next : { ...next, a: 1 }, format);
      lastEmitted.current = out;
      onValueChange?.(out);
      if (commit) onValueCommit?.(out);
    },
    [format, supportAlpha, onValueChange, onValueCommit],
  );

  // Pointer dragging on the area and the tracks.
  const drag = (
    e: React.PointerEvent<HTMLDivElement>,
    apply: (x: number, y: number) => Hsva,
    phase: "down" | "move" | "up",
  ) => {
    if (disabled) return;
    const el = e.currentTarget;
    if (phase === "down") {
      el.setPointerCapture?.(e.pointerId);
      el.focus();
    } else if (!el.hasPointerCapture?.(e.pointerId)) return;
    const rect = el.getBoundingClientRect();
    const x = clamp((e.clientX - rect.left) / (rect.width || 1));
    const y = clamp((e.clientY - rect.top) / (rect.height || 1));
    emit(apply(x, y), phase === "up");
  };
  const handlers = (apply: (x: number, y: number) => Hsva) => ({
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => drag(e, apply, "down"),
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => drag(e, apply, "move"),
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => drag(e, apply, "up"),
  });

  /** Arrow keys, Home and End: on the area (`"both"`) or one track. */
  const keys =
    (axis: "x" | "both", step: number, big: number, track: "hue" | "alpha" = "hue") =>
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      const d = e.shiftKey ? big : step;
      let next: Hsva | undefined;
      const k = e.key;
      if (k === "ArrowLeft" || k === "ArrowRight") {
        const sign = k === "ArrowRight" ? 1 : -1;
        next = axis === "both" ? { ...hsva, s: clamp(hsva.s + sign * d) } : xStep(track, sign * d);
      } else if (axis === "both" && (k === "ArrowUp" || k === "ArrowDown")) {
        next = { ...hsva, v: clamp(hsva.v + (k === "ArrowUp" ? d : -d)) };
      } else if (axis === "x" && (k === "ArrowUp" || k === "ArrowDown")) {
        next = xStep(track, k === "ArrowUp" ? d : -d);
      } else if (k === "Home" || k === "End") {
        next = edge(axis, track, k === "End");
      }
      if (next) {
        e.preventDefault();
        emit(next, true);
      }
    };

  const xStep = (track: "hue" | "alpha", delta: number): Hsva =>
    track === "hue"
      ? { ...hsva, h: (hsva.h + delta * 360 + 360) % 360 }
      : { ...hsva, a: clamp(hsva.a + delta) };
  const edge = (axis: "x" | "both", track: "hue" | "alpha", end: boolean): Hsva =>
    axis === "both"
      ? { ...hsva, s: end ? 1 : 0 }
      : track === "hue"
        ? { ...hsva, h: end ? 359 : 0 }
        : { ...hsva, a: end ? 1 : 0 };

  const commitDraft = () => {
    if (draft === null) return;
    const next = parseHsva(draft, hsva.h);
    setDraft(null);
    if (next) emit(supportAlpha ? next : { ...next, a: 1 }, true);
  };

  const pick = (color: string) => {
    const next = parseHsva(color, hsva.h);
    if (next) emit(supportAlpha ? next : { ...next, a: 1 }, true);
  };

  const [hasEyeDropper, setHasEyeDropper] = useState(false);
  useEffect(() => setHasEyeDropper(Boolean(eyeDropperApi())), []);
  const openEyeDropper = async () => {
    const Api = eyeDropperApi();
    if (!Api) return;
    try {
      const { sRGBHex } = await new Api().open();
      pick(sRGBHex);
    } catch {
      // Escape closes the eyedropper without a colour.
    }
  };

  const rgb = hsvToRgb({ ...hsva, a: 1 });
  const opaque = `rgb(${Math.round(rgb.r)} ${Math.round(rgb.g)} ${Math.round(rgb.b)})`;
  const current = supportAlpha ? `rgb(${opaque.slice(4, -1)} / ${hsva.a})` : opaque;
  const vars = {
    "--picker-hue": `hsl(${hsva.h} 100% 50%)`,
    "--picker-color": opaque,
    "--picker-current": current,
  } as React.CSSProperties;

  const pct = (n: number) => Math.round(n * 100);

  return (
    <Column
      {...leaf}
      gap="12"
      className={classNames(styles.picker, disabled && styles.disabled, className)}
      style={{ ...vars, ...style }}
      aria-disabled={disabled || undefined}
    >
      <div
        className={styles.area}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={text.area}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct(hsva.s)}
        aria-valuetext={`${pct(hsva.s)}%, ${pct(hsva.v)}%`}
        aria-disabled={disabled || undefined}
        onKeyDown={keys("both", 0.01, 0.1)}
        {...handlers((x, y) => ({ ...hsva, s: x, v: 1 - y }))}
      >
        <span
          className={styles.thumb}
          style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%` }}
        />
      </div>

      <Row gap="12" vertical="center">
        <span className={styles.preview} aria-hidden="true" />
        <Column flex={1} gap="12">
          <div
            className={classNames(styles.track, styles.hue)}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={text.hue}
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={Math.round(hsva.h)}
            aria-disabled={disabled || undefined}
            onKeyDown={keys("x", 1 / 360, 15 / 360)}
            {...handlers((x) => ({ ...hsva, h: Math.min(359.9, x * 360) }))}
          >
            <span className={styles.trackThumb} style={{ left: `${(hsva.h / 360) * 100}%` }} />
          </div>
          {supportAlpha && (
            <div
              className={classNames(styles.track, styles.alpha)}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={text.alpha}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct(hsva.a)}
              aria-valuetext={`${pct(hsva.a)}%`}
              aria-disabled={disabled || undefined}
              onKeyDown={keys("x", 0.01, 0.1, "alpha")}
              {...handlers((x) => ({ ...hsva, a: Math.round(x * 100) / 100 }))}
            >
              <span className={styles.trackThumb} style={{ left: `${hsva.a * 100}%` }} />
            </div>
          )}
        </Column>
        {eyeDropper && hasEyeDropper && (
          <IconButton
            type="button"
            icon="eyeDropper"
            variant="secondary"
            size="m"
            tooltip={text.eyeDropper}
            disabled={disabled}
            onClick={openEyeDropper}
          />
        )}
      </Row>

      <SegmentedControl
        aria-label={text.format}
        buttons={FORMATS.map((f) => ({ ...f, size: "s" as const, disabled }))}
        value={format}
        onValueChange={(v) => {
          const next = v as ColorFormat;
          setDraft(null);
          if (!formatProp) setOwnFormat(next);
          onFormatChange?.(next);
          const out = formatColor(supportAlpha ? hsva : { ...hsva, a: 1 }, next);
          lastEmitted.current = out;
          onValueChange?.(out);
        }}
      />
      {format === "rgb" ? (
        <Grid
          columns={supportAlpha ? 4 : 3}
          gap="4"
          role="group"
          aria-label="RGB"
          // Sized by the rest of the picker, not by its inputs' default
          // ~20-character width, which made RGB mode twice as wide.
          style={{ contain: "inline-size" }}
        >
          {(["r", "g", "b"] as const).map((c) => (
            <ChannelField
              key={c}
              id={`${id}-${c}`}
              letter={c.toUpperCase()}
              label={text[c === "r" ? "red" : c === "g" ? "green" : "blue"]}
              value={Math.round(rgb[c])}
              max={255}
              disabled={disabled}
              onCommit={(n) => emit(rgbToHsv({ ...rgb, [c]: n, a: hsva.a }, hsva.h), true)}
            />
          ))}
          {supportAlpha && (
            <ChannelField
              id={`${id}-a`}
              letter="A"
              label={text.alpha}
              value={Math.round(hsva.a * 100)}
              max={100}
              disabled={disabled}
              onCommit={(n) => emit({ ...hsva, a: n / 100 }, true)}
            />
          )}
        </Grid>
      ) : (
        <Input
          id={`${id}-value`}
          // Compact: the format switch above already says what this holds, so
          // the label (still the field's name) only shows while it is empty.
          size="xxs"
          label={FORMATS.find((f) => f.value === format)?.label ?? format}
          value={draft ?? shown}
          disabled={disabled}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitDraft();
            } else if (e.key === "Escape" && draft !== null) {
              e.stopPropagation();
              setDraft(null);
            }
          }}
        />
      )}

      {(themeSwatches || (swatches && swatches.length > 0)) && (
        <Flex wrap gap="8" role="group" aria-label={text.swatches}>
          {themeSwatches &&
            THEME_SWATCHES.map((scheme) => (
              <Flex
                key={scheme}
                as="button"
                type="button"
                disabled={disabled}
                className={styles.swatch}
                aria-label={text[scheme]}
                title={text[scheme]}
                style={{ background: `var(--${scheme}-solid-strong)` }}
                onClick={(e: React.MouseEvent<HTMLElement>) => pick(resolveCss(e.currentTarget))}
              />
            ))}
          {swatches?.map((color) => (
            <Flex
              key={color}
              as="button"
              type="button"
              disabled={disabled}
              className={classNames(styles.swatch, styles.checker)}
              aria-label={color}
              title={color}
              onClick={() => pick(color)}
            >
              <span className={styles.swatchFill} style={{ background: color }} />
            </Flex>
          ))}
        </Flex>
      )}
    </Column>
  );
};
ColorPicker.displayName = "ColorPicker";

export type { ColorFormat, ColorPickerLabels, ColorPickerProps };
export { ColorPicker };

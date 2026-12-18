"use client";

import React, { type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { FlexLayoutProps, LeafProps } from "../interfaces.js";
import { useAgentControl } from "../internal/agentRegistry.js";
import type { ChangeDetails } from "../internal/changeDetails.js";
import { RangeSlider, type RangeSliderProps } from "../internal/RangeSlider.js";
import { useControllableState } from "../internal/useControllableState.js";
import type { Tone, TShirtSizes } from "../types.js";
import classNames from "../utils/cx.js";
import { haptic } from "../utils/haptic.js";
import { takeLeafProps } from "../utils/leafLayout.js";
import { Column } from "./Column.js";
import { useControlLabel } from "./ControlLabelContext.js";
import { useFieldSizing } from "./FormContext.js";
import { Row } from "./Row.js";
import styles from "./Slider.module.scss";
import { Text } from "./Text.js";

/** What both modes take. */
interface SliderFieldProps extends LeafProps {
  min?: number;
  max?: number;
  /** Every value lands on a multiple of `step` from `min`. */
  step?: number;
  /** Visible label that names the slider (or the pair of thumbs). */
  label?: string;
  /** Show the value (or the range) beside the label. */
  showValue?: boolean;
  disabled?: boolean;
  /** Draw the slider in the error state and mark it invalid. */
  error?: boolean;
  /** A message below the slider, which describes it; it also sets the error state. */
  errorMessage?: ReactNode;
  /**
   * Thumb and track size. Defaults to the surrounding `Form`'s size; outside
   * one the theme's `density` picks it (s when compact, m when normal, the
   * 2.x look, l when spacious).
   */
  size?: TShirtSizes;
  /**
   * `"row"` makes the whole pill the slider, for settings panels: the label
   * sits inside on the left and the value on the right, the fill shows the
   * value and a thin handle marks it. Drag anywhere on the row; the arrow
   * keys step it as before. One thumb only: a `range` slider ignores it.
   *
   * `"inline"`: label, track and value on one line for editor panels, so
   * the thumb never covers the label. `--slider-label-width` (6rem) and
   * `--slider-value-width` (3.5rem) align a stack. `size="xs"`: 24px rows
   * with a mouse.
   */
  variant?: "default" | "row" | "inline";
  /**
   * Tints the fill, as `ToggleButton`'s `tone` tints its selected state: the
   * row's pill and handle, or the track's fill. Unset, the row is grey and the
   * track brand. One thumb only.
   */
  tone?: Tone;
  /**
   * On touch screens, a light tick when a drag reaches `min` or `max`, or
   * lands on or crosses `origin`; never on every step. Goes through
   * `haptic()`, so reduced motion and `data-haptics="off"` silence it too.
   * `false` turns it off for this slider. One thumb only.
   */
  haptics?: boolean;
}

/** One thumb on a native range input: the default. */
interface SingleSliderProps
  extends SliderFieldProps,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "type" | "value" | "defaultValue" | "size" | keyof SliderFieldProps
    > {
  /** Two thumbs selecting a `[start, end]` tuple. Leave it out for one value. */
  range?: false;
  /** The value, when the host owns the state. Pair with `onValueChange`. */
  value?: number;
  /** Where the fill starts, marked by a tick: `0` for a bipolar control (Exposure -5…5). Defaults to `min`. */
  origin?: number;
  /** Where the slider starts when it manages its own state. Defaults to `min`. */
  defaultValue?: number;
  /** Called with the new value, as a number, on every step of a drag. */
  onValueChange?: (value: number, details?: ChangeDetails) => void;
  /** Called with the value once a change is done: on pointer release, and
   *  after each key that moves the thumb. For work too heavy for every step. */
  onValueCommit?: (value: number) => void;
  /** How the value reads beside the label, such as `(v) => \`${v}%\``. */
  formatValue?: (value: number) => string;
}

/**
 * Two thumbs on one track (2.x's RangeSlider), selecting a `[start, end]`
 * range such as a price filter. The root is a `group` named by the label;
 * each thumb is a `slider` named by `thumbLabels`.
 */
interface RangeModeSliderProps
  extends SliderFieldProps,
    Omit<
      RangeSliderProps,
      | keyof FlexLayoutProps
      | "invalid"
      | "describedBy"
      | "sizeClassName"
      | "footer"
      | "size"
      | "value"
      | "defaultValue"
      | "onValueChange"
      | "minDistance"
      | "formatValue"
      | "thumbLabels"
      | "name"
      | keyof SliderFieldProps
    > {
  range: true;
  /** The selected `[start, end]`, when the host owns the state. Pair with `onValueChange`. */
  value?: [number, number];
  /** The range selected first when the slider manages its own state. Defaults to `[min, max]`. */
  defaultValue?: [number, number];
  /** Called with the new `[start, end]`, start never above end. */
  onValueChange?: (value: [number, number], details?: ChangeDetails) => void;
  /** The smallest gap the two thumbs keep between them. */
  minDistance?: number;
  /** How a value reads in the readout and to a screen reader, such as `(v) => \`$${v}\``. */
  formatValue?: (value: number) => string;
  /** The thumbs' accessible names, start first. */
  thumbLabels?: [string, string];
  /**
   * Submits both values with a form: one name for both (start first), or a
   * name for each, such as `["minPrice", "maxPrice"]`.
   */
  name?: string | [string, string];
}

type SliderProps = SingleSliderProps | RangeModeSliderProps;

/** The keys a range input moves its thumb with. */
const COMMIT_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

const SingleSlider = ({
  ref,
  range: _range,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  onChange,
  onPointerUp,
  onKeyUp,
  onMouseDown,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  disabled = false,
  error = false,
  errorMessage: _errorMessage,
  size: _size,
  variant = "default",
  origin,
  formatValue,
  haptics = true,
  onPointerDown,
  sizeClassName,
  footer,
  describedBy,
  className,
  style,
  fillWidth = true,
  ...rest
}: (SingleSliderProps & { sizeClassName?: string; footer?: ReactNode; describedBy?: string }) & {
  ref?: React.Ref<HTMLInputElement>;
}) => {
  const [leaf, props] = takeLeafProps(rest);
  const sliderRef = useRef<HTMLInputElement>(null);
  useAgentControl({
    kind: "slider",
    element: () => sliderRef.current ?? (ref && typeof ref === "object" ? ref.current : null),
    state: () => ({ value: current, min, max }),
    disabled: () => Boolean(disabled),
    actions: {
      setValue: (next) => {
        const n = Number(next);
        if (!Number.isFinite(n)) throw new Error(`${String(next)} is not a number.`);
        setCurrent(Math.min(max, Math.max(min, n)));
      },
    },
  });
  const [isDragging, setIsDragging] = useState(false);
  const labelId = useId();
  const outerLabelId = useControlLabel();
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? min,
    onChange: onValueChange,
  });

  // With min === max there is no range to fill: 0 / 0 made the width NaN%.
  const toPercent = (n: number) =>
    max > min ? ((Math.min(max, Math.max(min, n)) - min) / (max - min)) * 100 : 0;
  const percentage = toPercent(current);
  // The fill runs from the origin (min unless set) to the value, either way.
  const originAt = origin === undefined ? 0 : toPercent(origin);
  const fillStyle = {
    "--slider-fill-from": `${Math.min(originAt, percentage)}%`,
    width: `${Math.abs(percentage - originAt)}%`,
  } as React.CSSProperties;
  const originTick =
    origin !== undefined && originAt > 0 && originAt < 100 ? (
      <div
        className={styles.origin}
        style={{ "--slider-origin": `${originAt}%` } as React.CSSProperties}
      />
    ) : null;

  // The native `onChange` hears the range input's own event, as with any
  // `<input type="range">`; `onValueChange` hears the number.
  // Touch drags only: a mouse or the arrow keys get no tick.
  const touching = useRef(false);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = parseFloat(e.target.value);
    if (haptics && touching.current && meaningful(current, next, min, max, origin)) {
      haptic("selection");
    }
    setCurrent(next);
    onChange?.(e);
  };

  const commit = (e: React.SyntheticEvent<HTMLInputElement>) =>
    onValueCommit?.(parseFloat(e.currentTarget.value));

  const handlePointerUp = (e: React.PointerEvent<HTMLInputElement>) => {
    onPointerUp?.(e);
    if (!disabled) commit(e);
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyUp?.(e);
    if (!disabled && COMMIT_KEYS.has(e.key)) commit(e);
  };

  useEffect(() => {
    if (isDragging) {
      const handleMouseUp = () => setIsDragging(false);
      window.addEventListener("mouseup", handleMouseUp);
      return () => window.removeEventListener("mouseup", handleMouseUp);
    }
  }, [isDragging]);

  const shown = formatValue ? formatValue(current) : String(round(current, step));
  const input = (
    <input
      ref={ref || sliderRef}
      type="range"
      min={min}
      max={max}
      step={step}
      value={current}
      onChange={handleChange}
      onPointerDown={(e) => {
        touching.current = e.pointerType === "touch";
        onPointerDown?.(e);
      }}
      onPointerUp={handlePointerUp}
      onKeyUp={handleKeyUp}
      onMouseDown={(e) => {
        setIsDragging(true);
        onMouseDown?.(e);
      }}
      disabled={disabled}
      className={styles.input}
      // The visible label names the input, unless the caller named it
      // another way: aria-labelledby would override an aria-label.
      // Inside a Setting row with no label of its own, the row's label.
      aria-labelledby={props["aria-label"] ? undefined : label ? labelId : outerLabelId}
      aria-valuetext={formatValue ? shown : undefined}
      aria-invalid={error || undefined}
      aria-describedby={
        [props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined
      }
      {...props}
    />
  );

  if (variant === "row") {
    return (
      <Column
        {...leaf}
        fillWidth={fillWidth}
        gap="8"
        className={classNames(
          styles.container,
          sizeClassName,
          { [styles.error]: error },
          className,
        )}
        style={style}
      >
        <Row
          fillWidth
          vertical="center"
          horizontal="between"
          gap="12"
          className={classNames(styles.row, {
            [styles.disabled]: disabled,
            [styles.dragging]: isDragging,
          })}
        >
          <div
            className={styles.rowFill}
            style={fillStyle}
            data-origin={origin === undefined ? undefined : ""}
          />
          {originTick}
          <div
            className={styles.rowHandle}
            style={
              {
                "--slider-at": `clamp(var(--static-space-24), ${percentage}%, 100%)`,
              } as React.CSSProperties
            }
          />
          {label && (
            <Text id={labelId} textVariant="label-strong-m" className={styles.rowText} truncate>
              {label}
            </Text>
          )}
          <Text
            textVariant="label-default-m"
            onBackground="neutral-weak"
            className={styles.rowText}
            style={{ marginLeft: "auto" }}
          >
            {shown}
          </Text>
          {input}
        </Row>
        {footer}
      </Column>
    );
  }

  const track = (
    <Row
      fillWidth
      className={classNames(styles.sliderWrapper, {
        [styles.disabled]: disabled,
        [styles.dragging]: isDragging,
      })}
    >
      <div className={styles.track}>
        <div className={styles.fill} style={fillStyle} />
      </div>
      {originTick}
      {input}
      <div
        className={styles.thumb}
        style={{ "--slider-at": `${percentage}%` } as React.CSSProperties}
      />
    </Row>
  );

  if (variant === "inline") {
    return (
      <Column
        {...leaf}
        fillWidth={fillWidth}
        gap="4"
        className={classNames(
          styles.container,
          sizeClassName,
          { [styles.error]: error },
          className,
        )}
        style={style}
      >
        <Row fillWidth vertical="center" gap="12" className={styles.inline}>
          {label && (
            <Text
              id={labelId}
              textVariant="label-default-s"
              onBackground="neutral-medium"
              className={styles.inlineLabel}
              truncate
            >
              {label}
            </Text>
          )}
          {track}
          <Text
            textVariant="label-default-s"
            onBackground="neutral-weak"
            className={styles.inlineValue}
          >
            {shown}
          </Text>
        </Row>
        {footer}
      </Column>
    );
  }

  return (
    <Column
      {...leaf}
      fillWidth={fillWidth}
      gap="8"
      className={classNames(styles.container, sizeClassName, { [styles.error]: error }, className)}
      style={style}
    >
      {(label || showValue) && (
        <Row fillWidth horizontal="between" vertical="center">
          {label && (
            <Text id={labelId} textVariant="label-default-s" onBackground="neutral-weak">
              {label}
            </Text>
          )}
          {showValue && (
            <Text textVariant="label-default-s" onBackground="neutral-medium">
              {formatValue ? shown : current}
            </Text>
          )}
        </Row>
      )}
      {track}
      {footer}
    </Column>
  );
};

/**
 * Whether moving from `prev` to `next` is worth a tick: arriving at an end,
 * or landing on or passing the origin.
 */
const meaningful = (prev: number, next: number, min: number, max: number, origin?: number) => {
  if (next === prev) return false;
  if (next === min || next === max) return true;
  if (origin === undefined || origin <= min || origin >= max) return false;
  return next === origin || Math.sign(prev - origin) * Math.sign(next - origin) < 0;
};

/** A value as its step reads it: 2.95 with a 0.05 step, 60 with 1, no float dust. */
const round = (value: number, step: number) => {
  const places = Math.min(4, (String(step).split(".")[1] ?? "").length);
  return Number(value.toFixed(places));
};

SingleSlider.displayName = "SingleSlider";

/**
 * A slider: one thumb on a native range input, or with `range` two thumbs
 * selecting a `[start, end]` tuple (2.x's RangeSlider, same props). Both take
 * `error` / `errorMessage` and a `size`, which a `Form` sets for every field.
 */
// The defaults both modes apply, written where the spec reads them.
const SliderImpl = ({
  ref,
  min = 0,
  max = 100,
  step = 1,
  showValue = false,
  disabled = false,
  error = false,
  ...others
}: SliderProps & { ref?: React.Ref<HTMLElement> }) => {
  const { tone, ...untoned } = others as typeof others & { tone?: Tone };
  const props = { ...untoned, min, max, step, showValue, disabled, error } as SliderProps;
  const messageId = useId();
  const { size, auto } = useFieldSizing(props.size);
  const invalid = Boolean(props.error || props.errorMessage);
  const footer = props.errorMessage ? (
    <Text
      id={messageId}
      className={styles.message}
      textVariant="body-default-s"
      onBackground="danger-weak"
    >
      {props.errorMessage}
    </Text>
  ) : null;
  const shared = {
    // Left out here and on a Form, the theme's density restyles it in CSS.
    sizeClassName:
      classNames(
        auto ? styles.auto : size === "m" ? undefined : styles[size],
        tone && [styles.toned, styles[`tone-${tone}`]],
      ) || undefined,
    footer,
    describedBy: props.errorMessage ? messageId : undefined,
  };

  if (props.range) {
    const {
      range: _range,
      error: _error,
      errorMessage: _message,
      size: _size,
      variant: _variant,
      haptics: _haptics,
      ...rest
    } = props;
    return (
      <RangeSlider {...rest} {...shared} invalid={invalid} ref={ref as React.Ref<HTMLDivElement>} />
    );
  }
  return (
    <SingleSlider {...props} {...shared} error={invalid} ref={ref as React.Ref<HTMLInputElement>} />
  );
};

SliderImpl.displayName = "Slider";

/**
 * One signature per mode, so the ref is the element each renders: the range
 * input, or the range's group. The single mode is last, which is what
 * `React.ComponentProps<typeof Slider>` reads.
 */
interface SliderComponent {
  (props: RangeModeSliderProps & React.RefAttributes<HTMLDivElement>): ReactNode;
  (props: SingleSliderProps & React.RefAttributes<HTMLInputElement>): ReactNode;
  displayName?: string;
}

const Slider = SliderImpl as unknown as SliderComponent;

export type { SliderProps };
export { Slider };

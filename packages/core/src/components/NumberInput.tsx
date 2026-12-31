"use client";

import type React from "react";
import { useState } from "react";
import { type ChangeDetails, reportChange } from "../internal/changeDetails.js";
import classNames from "../utils/cx.js";
import { Column } from "./Column.js";
import { Flex } from "./Flex.js";
import { useFieldSize } from "./FormContext.js";
import { IconButton } from "./IconButton.js";
import { Input } from "./Input.js";
import styles from "./NumberInput.module.scss";
import { Row } from "./Row.js";

interface NumberInputProps
  extends Omit<
    React.ComponentProps<typeof Input>,
    "type" | "value" | "defaultValue" | "onValueChange"
  > {
  /** The number, controlled. Leave it out to let the field keep its own,
   *  starting from `defaultValue`. */
  value?: number;
  /** The starting number of an uncontrolled NumberInput (no `value`). */
  defaultValue?: number;
  /** Receives the number on every change that reads as one, and on each step. */
  onValueChange?: (value: number, details?: ChangeDetails) => void;
  min?: number;
  max?: number;
  step?: number;
  padStart?: number;
}

const format = (value: number | undefined, padStart?: number) =>
  value === undefined ? "" : padStart ? value.toString().padStart(padStart, "0") : value.toString();

/** Decimal places in a number, so a step can be rounded back onto its grid. */
const decimals = (n: number) => {
  const [, exponent] = String(n).split("e-");
  if (exponent) return Number(exponent);
  return (String(n).split(".")[1] ?? "").length;
};

/** `from + by` without floating-point noise: 0.2 + 0.1 is 0.3, not 0.30000000000000004. */
const add = (from: number, by: number) =>
  Number((from + by).toFixed(Math.max(decimals(from), decimals(by))));

/** Whether the text in the field already reads as `value`: "1." and "1.50" are 1 and 1.5. */
const shows = (text: string, value: number | undefined) =>
  value === undefined ? text === "" : parseFloat(text) === value;

const NumberInput = ({
  ref,
  value,
  defaultValue,
  onValueChange,
  onChange,
  min,
  max,
  step = 1,
  padStart,
  ...props
}: NumberInputProps) => {
  const [localValue, setLocalValue] = useState<string>(() =>
    format(value ?? defaultValue, padStart),
  );

  /**
   * Follow `value` after mount. The text used to be seeded from it once and
   * never again, so a value changed from outside (an undo, a reset, a drag
   * elsewhere that edits the same number) left the field showing the old
   * one, and apps remounted it with a `key` to catch up.
   *
   * Only a CHANGE of the prop is followed, and only when the text does not
   * already read as the new value. That is what keeps typing intact: the
   * echo of the user's own keystroke ("1." reports 1, the parent passes 1
   * back) matches the text and leaves it alone, and a partial entry that
   * reports nothing ("-", "") never changes the prop at all. Adjusted
   * during render rather than in an effect, so the field never paints the
   * stale text first.
   */
  const [followed, setFollowed] = useState(value);
  if (!Object.is(value, followed)) {
    setFollowed(value);
    if (!shows(localValue, value)) {
      setLocalValue(format(value, padStart));
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    // The native event first, so a form library's `register()` hears it.
    onChange?.(e);

    const numValue = parseFloat(newValue);
    if (!isNaN(numValue)) {
      reportChange(onValueChange, numValue, e);
    }
  };

  const updateValue = (newValue: number) => {
    if (!reportChange(onValueChange, newValue)) return;
    setLocalValue(format(newValue, padStart));
  };

  /**
   * Step by `by`, clamped to `min`/`max`. A step that would pass a bound
   * used to do nothing, so 8 with step 5 and max 10 could never reach 10;
   * now it lands on the bound. A step from an empty field starts from 0, or
   * from `min` when 0 is below it. Nothing is reported when the value would
   * not change (already at the bound).
   */
  const stepBy = (by: number) => {
    const parsed = parseFloat(localValue);
    const empty = Number.isNaN(parsed);
    if (empty && min !== undefined && 0 < min && by > 0) {
      updateValue(min);
      return;
    }
    const currentValue = empty ? 0 : parsed;
    let newValue = add(currentValue, by);
    if (max !== undefined && newValue > max) newValue = max;
    if (min !== undefined && newValue < min) newValue = min;
    if (!empty && newValue === currentValue) return;
    updateValue(newValue);
  };

  const increment = () => stepBy(step);

  const decrement = () => stepBy(-step);

  // A 32px field has no room for two steppers stacked: each would get 15px.
  // At xxs they sit side by side instead, down then up.
  const compact = useFieldSize(props.size) === "xxs";

  return (
    <Input
      {...props}
      ref={ref}
      type="number"
      value={localValue}
      onChange={handleChange}
      min={min}
      max={max}
      step={step}
      // The field itself steps with the arrow keys, so the stepper buttons
      // are for the pointer only and stay out of the Tab order: two extra
      // stops per field made a form of numbers three times as long to tab.
      suffix={
        compact ? (
          <>
            {/* Room for the steppers (two 28px cells and their borders),
                less the suffix's own 8px. */}
            <Flex position="static" minWidth="3.25rem"></Flex>
            <Row
              className={classNames(styles.steppers, styles.steppersRow)}
              position="absolute"
              top="0"
              fillHeight
              background="neutral-alpha-weak"
            >
              <Flex
                fillHeight
                position="static"
                transition="micro-medium"
                vertical="center"
                paddingX="4"
                className={classNames(styles.stepper)}
              >
                <IconButton
                  type="button"
                  icon="chevronDown"
                  variant="ghost"
                  size="xs"
                  onClick={decrement}
                  aria-label="Decrement value"
                  tabIndex={-1}
                />
              </Flex>
              <Flex
                fillHeight
                position="static"
                vertical="center"
                transition="micro-medium"
                paddingX="4"
                className={classNames(styles.stepper)}
              >
                <IconButton
                  type="button"
                  icon="chevronUp"
                  variant="ghost"
                  size="xs"
                  onClick={increment}
                  aria-label="Increment value"
                  tabIndex={-1}
                />
              </Flex>
            </Row>
          </>
        ) : (
          <>
            <Flex position="static" minWidth="1.25rem"></Flex>
            <Column
              className={styles.steppers}
              position="absolute"
              top="0"
              fillHeight
              background="neutral-alpha-weak"
            >
              <Flex
                fillHeight
                position="static"
                borderBottom="neutral-medium"
                transition="micro-medium"
                vertical="center"
                paddingX="4"
                className={classNames(styles.stepper)}
              >
                <IconButton
                  type="button"
                  icon="chevronUp"
                  variant="ghost"
                  size="s"
                  onClick={increment}
                  aria-label="Increment value"
                  tabIndex={-1}
                />
              </Flex>
              <Flex
                fillHeight
                position="static"
                vertical="center"
                transition="micro-medium"
                paddingX="4"
                className={classNames(styles.stepper)}
              >
                <IconButton
                  type="button"
                  icon="chevronDown"
                  variant="ghost"
                  size="s"
                  onClick={decrement}
                  aria-label="Decrement value"
                  tabIndex={-1}
                />
              </Flex>
            </Column>
          </>
        )
      }
      className={styles.numberInput}
    />
  );
};

NumberInput.displayName = "NumberInput";

export { NumberInput };

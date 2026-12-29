"use client";

import type React from "react";
import {
  type InputHTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useState,
} from "react";
import { useDebounce } from "../hooks/useDebounce.js";
import type { LeafProps } from "../interfaces.js";
import { typeInto, useAgentControl, useOwnRef } from "../internal/agentRegistry.js";
import { type ChangeDetails, reportChange } from "../internal/changeDetails.js";
import type { FieldSize } from "../types.js";
import classNames from "../utils/cx.js";
import { takeLeafProps } from "../utils/leafLayout.js";
import { Column } from "./Column.js";
import { useControlRadius } from "./ControlLabelContext.js";
import { useFieldInvalid, useFieldSize, useWarnFieldOwnedProps } from "./FormContext.js";
import { IconButton } from "./IconButton.js";
import styles from "./Input.module.scss";
import { Row } from "./Row.js";
import { Spinner } from "./Spinner.js";
import { Text } from "./Text.js";

interface InputProps
  extends LeafProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix" | keyof LeafProps> {
  id: string;
  label?: string;
  placeholder?: string;
  /**
   * Field height and type scale: `xxs` 32px, `xs` 40px, `s` 48px, `m` 56px
   * (the default), `l` 64px, `xl` 72px. `xxs` is the height of a small
   * `Button`, for toolbars. It has no room for a floating label, so there
   * `label` shows as the placeholder (unless `placeholder` is set) and stays
   * the field's accessible name through a visually hidden `<label>`.
   */
  size?: FieldSize;
  error?: boolean;
  errorMessage?: ReactNode;
  description?: ReactNode;
  corners?:
    | "none"
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "top-left"
    | "top-right"
    | "bottom-right"
    | "bottom-left";
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** `ghost` drops the border and fill for a field that sits inside a frame of
   *  its own, such as a composer or a toolbar. It shows no border on focus
   *  either: give the frame a `:focus-within` style, or set `focusRing`. */
  variant?: "default" | "ghost";
  /** Draw the standard focus ring around the field while it has focus. Off by
   *  default — the quiet, borderless native look is deliberate — but a form a
   *  keyboard user has to get through wants it on. Note this shows on a mouse
   *  click too: `:focus-visible` always matches a field that takes keyboard
   *  input, however it was focused. */
  focusRing?: boolean;
  /** A lit edge for the one field a page is about, such as a hero prompt: a
   *  thin brand-to-accent light travels round the border, and on focus the
   *  whole edge lights up, turns faster and blooms, in place of the darker
   *  border. Quieter in light mode; still under reduced motion. */
  glow?: boolean;
  characterCount?: boolean;
  cursor?: undefined | "interactive";
  /** Receives the field's text on every change, after the native `onChange`.
   *  The field is controlled only when `value` is set. */
  onValueChange?: (value: string, details?: ChangeDetails) => void;
  /** Checks the field's text, controlled or not, a second after it last changed. */
  validate?: (value: ReactNode) => ReactNode | null;
  loading?: boolean;
  /**
   * With `type="password"`, an eye button after the field shows and hides the
   * text (2.x's PasswordInput). On by default; `reveal={false}` leaves a plain
   * password field.
   */
  reveal?: boolean;
  /** How many columns to occupy inside a `Form` grid. `Form` reads this off
   *  the child and strips it; outside a `Form` it does nothing. */
  span?: number;
}

const Input = ({
  ref,
  id: idProp,
  label,
  placeholder,
  size,
  error = false,
  errorMessage,
  description,
  corners,
  className,
  style,
  prefix,
  suffix,
  variant = "default",
  focusRing = false,
  glow = false,
  characterCount,
  loading = false,
  // Consumed by `Form`, never rendered. Destructured so it cannot reach
  // the DOM when an `Input` carrying it is used on its own.
  span,
  reveal = true,
  children,
  onFocus,
  onBlur,
  onChange,
  onValueChange,
  onAnimationStart,
  validate,
  cursor,
  fillWidth = true,
  ...rest
}: InputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const [leaf, props] = takeLeafProps(rest);
  const rowRadius = useControlRadius();
  // `id` ties the label, error and description to the field. A field
  // rendered without one (MDX does not typecheck) still gets them.
  const generatedId = useId();
  const id = idProp || `input-${generatedId}`;
  // A `Form` can set the size for every field in it; the field's own
  // prop still wins, and `"m"` is still the default on its own.
  const resolvedSize = useFieldSize(size);
  // A 32px field has no room for a label above its value. The label stays
  // the field's accessible name, hidden, and shows as the placeholder
  // instead, unless the caller gave a placeholder of their own.
  const compact = resolvedSize === "xxs";
  const shownPlaceholder = compact ? (placeholder ?? label) : placeholder;
  // A `Field` around this input marks it invalid while its error shows, the
  // same as passing `error`; the message itself renders in the Field.
  const fieldInvalid = useFieldInvalid(id);
  useWarnFieldOwnedProps("Input", id, { label, errorMessage, description });
  const invalid = error || fieldInvalid;
  const [revealed, setRevealed] = useState(false);
  const revealable = props.type === "password" && reveal;
  const [isFocused, setIsFocused] = useState(false);
  // Seeded from `defaultValue` too: an uncontrolled field — how a settings
  // form normally renders saved data — has no `value`, so the label never
  // floated and sat on top of the text until the first focus and blur.
  const [isFilled, setIsFilled] = useState(!!props.value || !!props.defaultValue);
  const [validationError, setValidationError] = useState<ReactNode | null>(null);
  /**
   * The text the field holds. Controlled it is `value`; uncontrolled the
   * field keeps its own copy from `defaultValue` and each change, so
   * `validate` and the character count see what was typed. Both used to
   * read `value` alone, and an uncontrolled field never validated.
   */
  const controlled = props.value !== undefined;
  const [ownText, setOwnText] = useState(() =>
    props.defaultValue === undefined ? "" : String(props.defaultValue),
  );
  const text = controlled ? String(props.value) : ownText;
  const debouncedValue = useDebounce(text, 1000);
  // What the error styling compares against, as before: the debounced
  // `value` when controlled, nothing when not.
  const styledValue = controlled ? debouncedValue : undefined;

  const [fieldRef, setFieldRef] = useOwnRef(ref);
  const secret = props.type === "password";
  useAgentControl({
    kind: "input",
    element: () => fieldRef.current,
    // A password's value never reaches an agent; it can still type one.
    state: () => ({ value: secret && text ? "[redacted]" : text }),
    disabled: () => Boolean(props.disabled || props.readOnly),
    actions: {
      setValue: (next) => typeInto(fieldRef.current, String(next ?? "")),
      clear: () => typeInto(fieldRef.current, ""),
    },
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    const next = event.target.value;
    if (!reportChange(onValueChange, next, event)) {
      // Refused: an uncontrolled field puts back what it held.
      if (!controlled) event.target.value = ownText;
      return;
    }
    if (!controlled) setOwnText(next);
  };

  const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    if (onFocus) onFocus(event);
  };

  /**
   * Autofill fires no focus, blur or change event, so nothing else here ever
   * learns the field stopped being empty — the label stayed sitting on top
   * of the filled text. The one thing the browser does emit is an animation
   * start, which Input.module.scss hangs off `:-webkit-autofill` for exactly
   * this. The name is matched loosely because CSS Modules hashes it, and
   * bundlers differ on whether they export keyframe names at all.
   */
  const handleAnimationStart = (event: React.AnimationEvent<HTMLInputElement>) => {
    // `styles.onAutoFill` is the exported hashed name; the substring check is
    // the fallback for bundlers that scope keyframes without exporting them.
    const name = event.animationName ?? "";
    if (name === styles.onAutoFill || name.includes("onAutoFill")) {
      setIsFilled(true);
    }
    if (onAnimationStart) onAnimationStart(event);
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    if (event.target.value) {
      setIsFilled(true);
    } else {
      setIsFilled(false);
    }
    if (onBlur) onBlur(event);
  };

  // On the turn from empty to filled and back, not on every keystroke: an
  // effect that sets state after each key leaves React work it never gets to
  // while someone types on a slow machine, and after 50 keys it throws
  // "Maximum update depth exceeded" and drops the letter.
  const hasValue = props.value === undefined ? undefined : !!props.value;
  useEffect(() => {
    // Only a controlled field's `value` is authoritative. Uncontrolled it is
    // `undefined` forever, and syncing to it clobbered the seed back to false.
    if (hasValue === undefined) return;
    setIsFilled(hasValue);
  }, [hasValue]);

  const validateInput = useCallback(() => {
    if (!debouncedValue) {
      setValidationError(null);
      return;
    }

    if (validate) {
      const error = validate(debouncedValue);
      if (error) {
        setValidationError(error);
      } else {
        setValidationError(errorMessage || null);
      }
    } else {
      setValidationError(null);
    }
  }, [debouncedValue, validate, errorMessage]);

  useEffect(() => {
    validateInput();
  }, [debouncedValue, validateInput]);

  const displayError = validationError || errorMessage;
  // Whether the message below the field renders, and so whether there is
  // anything to point `aria-describedby` at.
  const showsErrorMessage = Boolean(displayError) && errorMessage !== false;
  // The caller's own description comes first; it used to be overwritten.
  // `description` is read last: it rendered with an id nothing pointed at.
  const describedBy =
    [
      props["aria-describedby"],
      showsErrorMessage ? `${id}-error` : undefined,
      description ? `${id}-description` : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const inputClassNames = classNames(
    styles.input,
    "font-body",
    "font-default",
    cursor === "interactive" ? "cursor-interactive" : undefined,
    {
      [styles.withPrefix]: prefix,
      [styles.withSuffix]: suffix || revealable,
      [styles.placeholder]: shownPlaceholder,
      [styles.hasChildren]: children,
      [styles.error]: displayError && styledValue !== "",
    },
  );

  return (
    <Column
      {...leaf}
      gap="8"
      style={style}
      fillWidth={fillWidth}
      fitHeight
      className={classNames(className, {
        [styles.error]: (invalid || (displayError && styledValue !== "")) && props.value !== "",
      })}
    >
      <Row
        // The element that actually carries the border and the radius, two
        // levels below what a parent lays out. `Form` needs to reach it to
        // fuse a group's corners, and `> *` only reaches the Column above.
        data-surface="field"
        transition="micro-medium"
        border={variant === "ghost" ? "transparent" : "neutral-medium"}
        background={variant === "ghost" ? "transparent" : "neutral-alpha-weak"}
        overflow="hidden"
        vertical="stretch"
        className={classNames(
          styles.base,
          variant === "ghost" && styles.ghost,
          focusRing && styles.focusRing,
          glow && styles.glow,
          styles[resolvedSize],
          // Rounded like a Button of the same height: `radius-m` at xxs.
          corners === "none"
            ? "radius-none"
            : corners
              ? `radius-${compact ? "m" : "l"}-${corners}`
              : `radius-${rowRadius ?? (compact ? "m" : "l")}`,
        )}
      >
        {prefix && (
          <Row className={styles.prefix} position="static">
            {prefix}
          </Row>
        )}
        <Column fillWidth padding="4">
          <input
            {...props}
            type={revealable && revealed ? "text" : props.type}
            ref={setFieldRef}
            id={id}
            placeholder={shownPlaceholder}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            onAnimationStart={handleAnimationStart}
            className={inputClassNames}
            aria-describedby={describedBy}
            // `error` alone marks the field invalid too: a field whose
            // message is rendered elsewhere (OTPInput's, a form's summary)
            // was drawn in the error state but announced as valid.
            aria-invalid={invalid || !!displayError}
          />
          {label && (
            <Text
              as="label"
              textVariant="label-default-m"
              htmlFor={id}
              className={
                compact
                  ? styles.labelHidden
                  : classNames(styles.label, styles.inputLabel, {
                      // Children are values drawn in the field (TagInput's tags). With
                      // the label resting at 50% of a field they had made taller, it
                      // sat on top of the first tag.
                      [styles.floating]: isFocused || isFilled || placeholder || !!children,
                    })
              }
            >
              {label}
            </Text>
          )}
          {children}
        </Column>
        {characterCount && props.maxLength && (
          <Row className={styles.suffix} position="static">
            <Text
              textVariant="label-default-s"
              onBackground={
                props.maxLength - text.length <= 5
                  ? "danger-weak"
                  : props.maxLength - text.length <= 10
                    ? "warning-weak"
                    : "neutral-weak"
              }
            >
              {props.maxLength - text.length}
            </Text>
          </Row>
        )}
        {loading && (
          <Row className={styles.suffix} position="static">
            <Spinner size="s" />
          </Row>
        )}
        {suffix && !loading && (
          <Row className={styles.suffix} position="static">
            {suffix}
          </Row>
        )}
        {revealable && (
          <Row className={styles.suffix} position="static">
            <IconButton
              onClick={() => setRevealed((shown) => !shown)}
              variant="ghost"
              icon={revealed ? "eyeOff" : "eye"}
              aria-label={revealed ? "Hide password" : "Show password"}
              size="s"
              type="button"
            />
          </Row>
        )}
      </Row>
      {showsErrorMessage && (
        <Row
          paddingX={compact ? "12" : "16"}
          id={`${id}-error`}
          textVariant="body-default-s"
          onBackground="danger-weak"
        >
          {validationError || errorMessage}
        </Row>
      )}
      {description && (
        <Row
          paddingX={compact ? "12" : "16"}
          id={`${id}-description`}
          textVariant="body-default-s"
          onBackground="neutral-weak"
        >
          {description}
        </Row>
      )}
    </Column>
  );
};

Input.displayName = "Input";

export type { InputProps };
export { Input };

"use client";

import React, {
  type ReactNode,
  type TextareaHTMLAttributes,
  useCallback,
  useEffect,
  useId,
  useState,
} from "react";
import { useDebounce } from "../hooks/useDebounce.js";
import type { LeafProps } from "../interfaces.js";
import { typeInto, useAgentControl } from "../internal/agentRegistry.js";
import { type ChangeDetails, reportChange } from "../internal/changeDetails.js";
import type { FieldSize } from "../types.js";
import classNames from "../utils/cx.js";
import { takeLeafProps } from "../utils/leafLayout.js";
import { Column } from "./Column.js";
import { useFieldInvalid, useFieldSize, useWarnFieldOwnedProps } from "./FormContext.js";
import styles from "./Input.module.scss";
import { Row } from "./Row.js";
import { Text } from "./Text.js";

interface TextareaProps
  extends LeafProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "prefix" | keyof LeafProps> {
  id: string;
  label?: string;
  placeholder?: string;
  /**
   * How tall the field is. `"auto"` (the default) grows with the content and
   * drops the resize handle. `{ min, max }` grows too, from `min` rows (so an
   * empty field already reads as a textarea, not an input) up to `max`, then
   * scrolls. A number fixes that many rows and keeps the resize handle: it
   * turns growing off, so reach for `{ min }` when you only want it taller.
   */
  lines?: number | "auto" | { min?: number; max?: number };
  /**
   * Type scale and the height of the first line, the same as `Input`'s: `xxs`
   * 32px, `xs` 40px, `s` 48px, `m` 56px (the default), `l` 64px, `xl` 72px.
   * At `xxs` there is no floating label: `label` shows as the placeholder
   * (unless `placeholder` is set) and stays the accessible name, hidden.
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
  characterCount?: boolean;
  resize?: "horizontal" | "vertical" | "both" | "none";
  /** Receives the field's text on every change, after the native `onChange`.
   *  The field is controlled only when `value` is set. */
  onValueChange?: (value: string, details?: ChangeDetails) => void;
  /** Checks the field's text, controlled or not, a second after it last changed. */
  validate?: (value: ReactNode) => ReactNode | null;
  disabled?: boolean;
  /** How many columns to occupy inside a `Form` grid. `Form` reads this off
   *  the child and strips it; outside a `Form` it does nothing. */
  span?: number;
}

const Textarea = ({
  ref,
  id: idProp,
  label,
  placeholder,
  lines = "auto",
  size,
  error = false,
  errorMessage,
  description,
  corners,
  className,
  prefix,
  suffix,
  variant = "default",
  focusRing = false,
  characterCount,
  resize = "vertical",
  validate,
  disabled = false,
  // Consumed by `Form`, never rendered. See Input.tsx.
  span,
  children,
  onFocus,
  onBlur,
  onChange,
  onValueChange,
  onAnimationStart,
  style,
  fillWidth = true,
  ...rest
}: TextareaProps & { ref?: React.Ref<HTMLTextAreaElement> }) => {
  const [leaf, props] = takeLeafProps(rest);
  // `id` ties the label, error and description to the field. A field
  // rendered without one (MDX does not typecheck) still gets them.
  const generatedId = useId();
  const id = idProp || `textarea-${generatedId}`;
  // A `Form` can set the size for every field in it; the field's own
  // prop still wins, and `"m"` is still the default on its own.
  const resolvedSize = useFieldSize(size);
  // As in Input: an xxs field has no room for a floating label.
  const compact = resolvedSize === "xxs";
  const shownPlaceholder = compact ? (placeholder ?? label) : placeholder;
  // `error` used to be accepted and ignored here. It now marks the field
  // invalid the way it does on `Input`, and so does an enclosing `Field`.
  const fieldInvalid = useFieldInvalid(id);
  useWarnFieldOwnedProps("Textarea", id, { label, errorMessage, description });
  const invalid = error || fieldInvalid;
  const [isFocused, setIsFocused] = useState(false);
  // Seeded from `defaultValue` too: an uncontrolled field — how a settings
  // form normally renders saved data — has no `value`, so the label never
  // floated and sat on top of the text until the first focus and blur.
  const [isFilled, setIsFilled] = useState(!!props.value || !!props.defaultValue);
  const [validationError, setValidationError] = useState<ReactNode | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  /** The text the field holds, controlled or not: see Input. */
  const controlled = props.value !== undefined;
  const [ownText, setOwnText] = useState(() =>
    props.defaultValue === undefined ? "" : String(props.defaultValue),
  );
  const text = controlled ? String(props.value) : ownText;
  const debouncedValue = useDebounce(text, 1000);
  // What the error styling compares against, as before: the debounced
  // `value` when controlled, nothing when not.
  const styledValue = controlled ? debouncedValue : undefined;

  // `{ min, max }` is auto too: it grows, starting at `min` rows.
  const grows = typeof lines !== "number";
  const minLines = typeof lines === "object" ? Math.max(1, lines.min ?? 1) : 1;
  const maxLines = typeof lines === "object" ? lines.max : undefined;

  const adjustHeight = () => {
    const node = textareaRef.current;
    if (!node) return;
    const scrollY = window.scrollY;
    // `rows` keeps the least height: with `height: auto` the box is `min`
    // rows tall, and scrollHeight never reports less than that.
    node.style.height = "auto";
    let height = node.scrollHeight;
    if (maxLines) {
      const css = window.getComputedStyle(node);
      const lineHeight = Number.parseFloat(css.lineHeight);
      if (Number.isFinite(lineHeight)) {
        const cap =
          lineHeight * Math.max(maxLines, minLines) +
          Number.parseFloat(css.paddingTop || "0") +
          Number.parseFloat(css.paddingBottom || "0");
        node.style.overflowY = height > cap ? "auto" : "";
        height = Math.min(height, cap);
      }
    }
    node.style.height = `${height}px`;
    window.scrollTo({ top: scrollY });
  };

  useAgentControl({
    kind: "textarea",
    element: () => textareaRef.current,
    state: () => ({ value: text }),
    disabled: () => Boolean(disabled),
    actions: {
      setValue: (next) => typeInto(textareaRef.current, String(next ?? "")),
      clear: () => typeInto(textareaRef.current, ""),
    },
  });

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (grows) {
      adjustHeight();
    }
    if (onChange) onChange(event);
    const next = event.target.value;
    if (!reportChange(onValueChange, next, event)) {
      // Refused: an uncontrolled field puts back what it held.
      if (!controlled) event.target.value = ownText;
      return;
    }
    if (!controlled) setOwnText(next);
  };

  const handleFocus = (event: React.FocusEvent<HTMLTextAreaElement>) => {
    setIsFocused(true);
    if (onFocus) onFocus(event);
  };

  /**
   * Autofill fires no focus, blur or change event — Chrome does fill a
   * street-address textarea — so the label would sit on top of the filled
   * text. An animation start is the one thing the browser does emit; see
   * Input.module.scss, which hangs it off `:-webkit-autofill`.
   */
  const handleAnimationStart = (event: React.AnimationEvent<HTMLTextAreaElement>) => {
    // `styles.onAutoFill` is the exported hashed name; the substring check is
    // the fallback for bundlers that scope keyframes without exporting them.
    const name = event.animationName ?? "";
    if (name === styles.onAutoFill || name.includes("onAutoFill")) {
      setIsFilled(true);
    }
    if (onAnimationStart) onAnimationStart(event);
  };

  const handleBlur = (event: React.FocusEvent<HTMLTextAreaElement>) => {
    setIsFocused(false);
    setIsFilled(!!event.target.value);
    if (onBlur) onBlur(event);
  };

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

  // biome-ignore lint/correctness/useExhaustiveDependencies: adjustHeight reads the node and these values
  useEffect(() => {
    if (grows) {
      adjustHeight();
    }
  }, [props.value, grows, minLines, maxLines]);

  const displayError = validationError || errorMessage;
  const showsErrorMessage = Boolean(displayError) && errorMessage !== false;

  const textareaClassNames = classNames(
    styles.input,
    styles.textarea,
    "font-body",
    "font-default",
    {
      [styles.withPrefix]: prefix,
      [styles.withSuffix]: suffix,
      [styles.hasChildren]: children,
    },
  );

  return (
    <Column
      {...leaf}
      gap="8"
      fillWidth={fillWidth}
      fitHeight
      className={classNames(className, {
        [styles.error]: invalid || (displayError && styledValue !== ""),
      })}
    >
      <Row
        // See Input.tsx: the surface `Form` fuses, two levels down.
        data-surface="field"
        // Height comes from the size token via `.base`, the same as an
        // input's. This used to be a hardcoded 48 or 56, which ignored
        // `size` entirely and left a placeholder-only textarea 8px shorter
        // than the input beside it.
        transition="micro-medium"
        border={variant === "ghost" ? "transparent" : "neutral-medium"}
        background={variant === "ghost" ? "transparent" : "neutral-alpha-weak"}
        overflow="hidden"
        vertical="stretch"
        className={classNames(
          styles.base,
          variant === "ghost" && styles.ghost,
          focusRing && styles.focusRing,
          styles[resolvedSize],
          !grows && resize !== "none" && styles.resizeHandle,
          corners === "none"
            ? "radius-none"
            : corners
              ? `radius-${compact ? "m" : "l"}-${corners}`
              : `radius-${compact ? "m" : "l"}`,
          !grows && resize !== "none" && "radius-s-bottom-right",
        )}
      >
        {prefix && <Row className={styles.prefix}>{prefix}</Row>}
        <Column fillWidth padding="4">
          <textarea
            {...props}
            ref={(node) => {
              if (typeof ref === "function") {
                ref(node);
              } else if (ref) {
                ref.current = node;
              }
              textareaRef.current = node as HTMLTextAreaElement | null;
            }}
            id={id}
            rows={typeof lines === "number" ? lines : minLines}
            placeholder={shownPlaceholder}
            disabled={disabled}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onAnimationStart={handleAnimationStart}
            className={`${textareaClassNames} scrollbar-minimal`}
            // The caller's own description comes first; it used to be
            // overwritten, the same bug Input had.
            aria-describedby={
              [
                props["aria-describedby"],
                showsErrorMessage ? `${id}-error` : undefined,
                // Rendered below with this id, which nothing pointed at.
                description ? `${id}-description` : undefined,
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
            aria-invalid={invalid || !!displayError}
            style={{
              ...style,
              resize: grows ? "none" : resize,
            }}
            onChange={handleChange}
          />
          {label && (
            <Text
              as="label"
              textVariant="label-default-m"
              htmlFor={id}
              className={
                compact
                  ? styles.labelHidden
                  : classNames(styles.label, styles.textareaLabel, {
                      // `|| placeholder` is the whole point of the pairing: a
                      // placeholder is visible immediately, so the label has
                      // to be out of its way from the first paint rather
                      // than waiting for focus. Identical to `Input`.
                      [styles.floating]: isFocused || isFilled || placeholder,
                    })
              }
            >
              {label}
            </Text>
          )}
          {children}
          {characterCount && props.maxLength && (
            <Row fillWidth paddingLeft="12" paddingY="4" className={styles.suffix}>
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
        </Column>
        {suffix && <Row className={styles.suffix}>{suffix}</Row>}
      </Row>
      {showsErrorMessage && (
        <Row
          paddingX={compact ? "12" : "16"}
          id={`${id}-error`}
          textVariant="body-default-s"
          onBackground="danger-weak"
        >
          {displayError}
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

Textarea.displayName = "Textarea";

export type { TextareaProps };
export { Textarea };

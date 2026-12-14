"use client";

import {
  type FocusEvent,
  type MouseEvent,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

/**
 * Checkbox, RadioButton and Switch draw their own control and keep a hidden
 * native `<input>` beside it for forms. In 3.0 that input is the real one:
 * the caller's native props (`onChange`, `onBlur`, `name`, `required`, …)
 * land on it, and the drawn control activates it with a real click so a
 * native `change` event reaches `onChange` with `event.target.checked` and
 * `event.target.name` set, which is what `register()` from form libraries
 * reads.
 *
 * Focus stays on the drawn control (the input is out of the accessibility
 * tree), so `onFocus` and `onBlur` are called from the drawn control's focus
 * events, with the input as the event's target.
 */
export function useHiddenInput(forwarded: Ref<HTMLInputElement> | undefined) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const setRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof forwarded === "function") forwarded(node);
      else if (forwarded) (forwarded as { current: HTMLInputElement | null }).current = node;
    },
    [forwarded],
  );

  const activate = useCallback(() => {
    inputRef.current?.click();
  }, []);

  /**
   * The drawn control's click. It cancels the click's default so a `<label>`
   * wrapped around the control does not click the input a second time (a
   * click inside a label activates the label's input too), then activates.
   */
  const activateFromClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      event.preventDefault();
      activate();
    },
    [activate],
  );

  /**
   * Wraps a caller's `onFocus`/`onBlur` for the drawn control: the handler
   * hears the control's focus event with the input as its target, as if the
   * input itself had been focused. Called directly, not re-dispatched, so
   * ancestors do not hear the event twice.
   */
  const relay = useCallback(
    (handler: ((event: FocusEvent<HTMLInputElement>) => void) | undefined) =>
      handler &&
      ((event: FocusEvent<HTMLElement>) => {
        const input = inputRef.current;
        if (!input) return;
        handler(
          Object.assign(Object.create(event), {
            target: input,
            currentTarget: input,
          }) as FocusEvent<HTMLInputElement>,
        );
      }),
    [],
  );

  return { inputRef, setRef, activate, activateFromClick, relay };
}

/**
 * The id of a `<label>` wrapped around the drawn control, for its
 * `aria-labelledby`. A label names only native inputs, and the input here is
 * out of the accessibility tree, so a control written as
 * `<label>Accept <Checkbox /></label>` would otherwise have no name. Nothing
 * is looked up while `skip` is set (the control has its own label or name);
 * a wrapping label without an id is given one.
 */
export function useWrappingLabel<T extends HTMLElement>(skip: boolean) {
  const controlRef = useRef<T | null>(null);
  const fallbackId = useId();
  const [labelId, setLabelId] = useState<string>();
  useEffect(() => {
    if (skip) {
      setLabelId(undefined);
      return;
    }
    const label = controlRef.current?.parentElement?.closest("label");
    if (!label) {
      setLabelId(undefined);
      return;
    }
    if (!label.id) label.id = fallbackId;
    setLabelId(label.id);
  }, [skip, fallbackId]);
  return { controlRef, labelId };
}

/**
 * Splits `aria-*` attributes (which name and describe the drawn control,
 * the one assistive technology reaches) from the rest (native input props).
 */
export function splitAria<T extends Record<string, unknown>>(props: T) {
  const aria: Record<string, unknown> = {};
  const native: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("aria-")) aria[key] = value;
    else native[key] = value;
  }
  return { aria, native: native as Omit<T, `aria-${string}`> };
}

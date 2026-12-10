"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";

/**
 * useForm — a form's values, validation, and touched and dirty state, wired to
 * `Field`, the value controls and `FormErrorSummary`.
 *
 * Core's controls share one contract — `value` + `onValueChange`, or `checked`
 * + `onCheckedChange` for a toggle — and `Field` already does the aria wiring
 * from an `error`. What was left to every app was the state in between: where
 * the values live, when an error shows, and which control a summary entry
 * focuses. This hook is that state, and nothing more: no registration, no
 * refs, no resolver packages.
 *
 * ```tsx
 * const form = useForm({ initialValues: { email: "" }, schema, onSubmit: save });
 *
 * <Form as="form" noValidate onSubmit={form.handleSubmit}>
 *   <FormErrorSummary errors={form.summary} />
 *   <Field label="Email" {...form.field("email")}>
 *     <Input {...form.control("email")} />
 *   </Field>
 *   <SubmitButton>Save</SubmitButton>
 * </Form>
 * ```
 *
 * Validation takes any Standard Schema (Zod 3.24+ and 4, Valibot, ArkType)
 * through `schema`, a plain `validate` function, or both; core imports none of
 * those libraries. Paths are dot strings: `"members.0.email"`.
 */

/** A message per path, `"members.0.email"` style. */
export type FormErrors = Record<string, string>;

/** When errors are worked out before the first submit. After a submit
 *  attempt every change revalidates, so a fixed field clears at once. */
export type FormValidateOn = "submit" | "blur" | "change";

type StandardPathSegment = PropertyKey | { key: PropertyKey };

interface StandardIssue {
  message: string;
  path?: ReadonlyArray<StandardPathSegment> | undefined;
}

type StandardResult =
  | { value: unknown; issues?: undefined }
  | { issues: ReadonlyArray<StandardIssue> };

/**
 * The part of the Standard Schema interface (standardschema.dev) this hook
 * reads. Zod, Valibot and ArkType schemas all carry it, so pass the schema
 * itself: `schema: z.object({ … })`.
 */
export interface FormSchema {
  "~standard": {
    validate: (value: unknown) => StandardResult | Promise<StandardResult>;
  };
}

type Primitive =
  | string
  | number
  | boolean
  | bigint
  | symbol
  | null
  | undefined
  | Date
  | File
  | Blob;

type Prev = [never, 0, 1, 2, 3, 4, 5];

/** Every dot path into `T`, to six levels: `"members"`, `"members.0"`,
 *  `"members.0.email"`. Arrays index by number. */
export type FormPath<T, Depth extends number = 6> = [Depth] extends [never]
  ? string
  : T extends Primitive
    ? never
    : T extends ReadonlyArray<infer Item>
      ? `${number}` | `${number}.${FormPath<Item, Prev[Depth]> & string}`
      : {
          [K in keyof T & string]: T[K] extends Primitive
            ? K
            : K | `${K}.${FormPath<T[K], Prev[Depth]> & string}`;
        }[keyof T & string];

/** The value at a dot path. */
export type FormPathValue<T, P extends string> = P extends `${infer Head}.${infer Tail}`
  ? T extends ReadonlyArray<infer Item>
    ? FormPathValue<Item, Tail>
    : Head extends keyof T
      ? FormPathValue<T[Head], Tail>
      : unknown
  : T extends ReadonlyArray<infer Item>
    ? Item
    : P extends keyof T
      ? T[P]
      : unknown;

/** The array paths of `T`, for `form.array()`. */
export type FormArrayPath<T> = {
  [P in FormPath<T>]: FormPathValue<T, P & string> extends ReadonlyArray<unknown> ? P : never;
}[FormPath<T>];

type ArrayItem<T, P extends string> =
  FormPathValue<T, P> extends ReadonlyArray<infer Item> ? Item : never;

export interface UseFormOptions<T extends object> {
  /** The starting values, and what `isDirty` compares against. Read once;
   *  `reset(next)` starts again from new ones. */
  initialValues: T;
  /** A Standard Schema (Zod, Valibot, ArkType). Its issues become errors at
   *  their paths. */
  schema?: FormSchema;
  /**
   * A validation function, on its own or beside `schema` (its messages win
   * where both report a path). Return a message per path, or nothing. May be
   * async: a check that finishes after a newer one is dropped.
   */
  validate?: (values: T) => FormErrors | undefined | null | Promise<FormErrors | undefined | null>;
  /** When errors are worked out before the first submit. Default `"blur"`. */
  validateOn?: FormValidateOn;
  /**
   * Called with the values once they pass. Return a promise and
   * `isSubmitting` holds until it settles — and so does the `Form` that
   * `handleSubmit` is given to, which drives `SubmitButton`'s spinner.
   */
  onSubmit?: (values: T, form: UseFormReturn<T>) => unknown;
  /** Move focus to the first invalid control after a failed submit. On by
   *  default; a `FormErrorSummary` takes focus after it either way. */
  focusOnError?: boolean;
  /** Prefix for control ids. Defaults to a generated one, so two forms on a
   *  page never share ids. */
  idPrefix?: string;
}

/** Props for a `Field`: the control's id and the error to show, if any. */
export interface FormFieldProps {
  controlId: string;
  error?: string;
}

/** Props for a value control: `Input`, `Textarea`, `Select`, `NumberInput`,
 *  `Combobox`, `DateInput`, `RadioGroup` … */
export interface FormControlProps<V> {
  id: string;
  name: string;
  value: V;
  onValueChange: (value: V) => void;
  onBlur: () => void;
}

/** Props for a toggle: `Checkbox`, `Switch`. */
export interface FormCheckboxProps {
  id: string;
  name: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onBlur: () => void;
}

/** One row of a `form.array()`: a stable `key` for React, its index and its path. */
export interface FormArrayItem {
  key: string;
  index: number;
  path: string;
}

export interface FormArrayHelpers<Item> {
  /** The rows, with keys that follow them through inserts, removes and moves. */
  items: FormArrayItem[];
  append: (item: Item) => void;
  prepend: (item: Item) => void;
  insert: (index: number, item: Item) => void;
  remove: (index: number) => void;
  move: (from: number, to: number) => void;
  replace: (items: Item[]) => void;
}

export interface UseFormReturn<T extends object> {
  values: T;
  /** Every current error, shown or not. Use `field()` or `error()` to show
   *  them at the right moment, and `summary` for a `FormErrorSummary`. */
  errors: FormErrors;
  /** Paths the person has left (blurred) or that a submit has visited. */
  touched: Record<string, boolean>;
  /** Whether the values differ from the initial ones. */
  isDirty: boolean;
  /** Whether there are no errors at all. */
  isValid: boolean;
  isSubmitting: boolean;
  isValidating: boolean;
  /** How many times submit has been attempted. */
  submitCount: number;
  /**
   * The errors a `FormErrorSummary` should list, keyed by control id so each
   * entry focuses its control. Empty until the first submit attempt.
   */
  summary: FormErrors;

  getValue: <P extends FormPath<T>>(path: P) => FormPathValue<T, P & string>;
  setValue: <P extends FormPath<T>>(path: P, value: FormPathValue<T, P & string>) => void;
  setValues: (values: T | ((current: T) => T)) => void;
  /** The error to show at a path: set once it is touched, or after a submit attempt. */
  error: (path: FormPath<T>) => string | undefined;
  setError: (path: FormPath<T>, message: string | undefined) => void;
  /** Replace every error, for a server's answer. Paths, not ids. */
  setErrors: (errors: FormErrors) => void;
  setTouched: (path: FormPath<T>, touched?: boolean) => void;
  /** Whether one path differs from its initial value. */
  isFieldDirty: (path: FormPath<T>) => boolean;
  /** Run validation now. Resolves to whether the form is valid. */
  validate: () => Promise<boolean>;
  /** Back to the initial values, or to new ones that become the initial values. */
  reset: (next?: T) => void;

  /** The id a path's control gets, and that a summary entry focuses. */
  id: (path: FormPath<T>) => string;
  /** Spread on a `Field`. */
  field: (path: FormPath<T>) => FormFieldProps;
  /** Spread on a value control. */
  control: <P extends FormPath<T>>(path: P) => FormControlProps<FormPathValue<T, P & string>>;
  /** Spread on a `Checkbox` or `Switch`. */
  checkbox: (path: FormPath<T>) => FormCheckboxProps;
  /** Rows of an array value, with stable keys and helpers that keep errors
   *  and touched state on the right row. */
  array: <P extends FormArrayPath<T> & string>(path: P) => FormArrayHelpers<ArrayItem<T, P>>;
  /**
   * The submit handler. Give it to `<Form as="form" onSubmit>` or call it
   * yourself. Prevents the browser's submit, validates, and calls `onSubmit`
   * when the values pass. Resolves to whether they did.
   */
  handleSubmit: (event?: { preventDefault?: () => void }) => Promise<boolean>;
}

// ── Paths ────────────────────────────────────────────────────────────────

const split = (path: string): string[] => (path === "" ? [] : path.split("."));

function getPath(source: unknown, path: string): unknown {
  let current: unknown = source;
  for (const key of split(path)) {
    if (current === null || current === undefined) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

/** A copy of `source` with `value` at `path`, copying only the objects on the way. */
function setPath<T>(source: T, path: string, value: unknown): T {
  const keys = split(path);
  if (keys.length === 0) return value as T;
  const write = (node: unknown, index: number): unknown => {
    const key = keys[index];
    const isIndex = /^\d+$/.test(key);
    const base: Record<string, unknown> | unknown[] = Array.isArray(node)
      ? [...node]
      : node && typeof node === "object"
        ? { ...(node as Record<string, unknown>) }
        : isIndex
          ? []
          : {};
    const container = base as Record<string, unknown>;
    container[key] =
      index === keys.length - 1 ? value : write(container[key] as unknown, index + 1);
    return base;
  };
  return write(source, 0) as T;
}

function isEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every((key) =>
    isEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
  );
}

/** The issue path of a Standard Schema issue as a dot string. */
const issuePath = (path: StandardIssue["path"]): string =>
  (path ?? [])
    .map((segment) =>
      typeof segment === "object" && segment !== null ? String(segment.key) : String(segment),
    )
    .join(".");

/**
 * Move every key under `arrayPath.<index>` to the index `map` gives it, or
 * drop it when `map` returns `null`. Keeps errors and touched state on the
 * row they belong to when rows are removed, inserted or moved.
 */
function reindex<V>(
  record: Record<string, V>,
  arrayPath: string,
  map: (index: number) => number | null,
): Record<string, V> {
  const prefix = arrayPath === "" ? "" : `${arrayPath}.`;
  const next: Record<string, V> = {};
  for (const [key, value] of Object.entries(record)) {
    if (!key.startsWith(prefix)) {
      next[key] = value;
      continue;
    }
    const rest = key.slice(prefix.length);
    const match = /^(\d+)(.*)$/.exec(rest);
    if (!match) {
      next[key] = value;
      continue;
    }
    const to = map(Number(match[1]));
    if (to === null) continue;
    next[`${prefix}${to}${match[2]}`] = value;
  }
  return next;
}

const toId = (prefix: string, path: string) => `${prefix}-${path.replace(/[^A-Za-z0-9_-]/g, "-")}`;

let keySeed = 0;
const nextKey = () => {
  keySeed += 1;
  return `row-${keySeed}`;
};

// ── Hook ─────────────────────────────────────────────────────────────────

export function useForm<T extends object>(options: UseFormOptions<T>): UseFormReturn<T> {
  const { initialValues, validateOn = "blur", focusOnError = true, idPrefix } = options;

  const generated = useId().replace(/:/g, "");
  const prefix = idPrefix ?? `form-${generated}`;

  const initialRef = useRef<T>(initialValues);
  const [values, setValuesState] = useState<T>(initialValues);
  const [errors, setErrorsState] = useState<FormErrors>({});
  const [touched, setTouchedState] = useState<Record<string, boolean>>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [isSubmitting, setSubmitting] = useState(false);
  const [isValidating, setValidating] = useState(false);

  // The latest values and options, read by callbacks that must not go stale
  // between a change and the validation it triggers.
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const submitCountRef = useRef(submitCount);
  submitCountRef.current = submitCount;
  const touchedRef = useRef(touched);
  touchedRef.current = touched;
  // Options with their defaults applied, read by callbacks between renders.
  const optionsRef = useRef({ ...options, validateOn, focusOnError });
  optionsRef.current = { ...options, validateOn, focusOnError };

  // Stable row keys per array path, moved along with their rows.
  const rowKeys = useRef<Record<string, string[]>>({});
  // Each validation run gets a number; a result older than the newest is dropped.
  const runRef = useRef(0);

  const runValidation = useCallback(async (snapshot: T): Promise<FormErrors> => {
    const { schema: currentSchema, validate: currentValidate } = optionsRef.current;
    const found: FormErrors = {};
    if (currentSchema) {
      const result = await currentSchema["~standard"].validate(snapshot);
      if (result.issues) {
        for (const issue of result.issues) {
          const key = issuePath(issue.path);
          // The first issue at a path is the one shown, as most schemas
          // order their checks from most to least basic.
          if (found[key] === undefined) found[key] = issue.message;
        }
      }
    }
    if (currentValidate) {
      const own = await currentValidate(snapshot);
      if (own) {
        for (const [key, message] of Object.entries(own)) {
          if (message) found[key] = message;
        }
      }
    }
    return found;
  }, []);

  const validateNow = useCallback(
    async (snapshot: T = valuesRef.current): Promise<FormErrors | null> => {
      if (!optionsRef.current.schema && !optionsRef.current.validate) {
        setErrorsState((current) => (Object.keys(current).length ? {} : current));
        return {};
      }
      runRef.current += 1;
      const run = runRef.current;
      setValidating(true);
      try {
        const found = await runValidation(snapshot);
        if (run !== runRef.current) return null;
        setErrorsState(found);
        return found;
      } finally {
        if (run === runRef.current) setValidating(false);
      }
    },
    [runValidation],
  );

  const setValue = useCallback(
    (path: string, value: unknown) => {
      const next = setPath(valuesRef.current, path, value);
      valuesRef.current = next;
      setValuesState(next);
      if (optionsRef.current.validateOn === "change") {
        setTouchedState((current) => (current[path] ? current : { ...current, [path]: true }));
      }
      const { validateOn: mode } = optionsRef.current;
      const revalidate =
        submitCountRef.current > 0 ||
        mode === "change" ||
        // A touched field revalidates as it is fixed, so its error clears at once.
        (mode !== "submit" && Boolean(touchedRef.current[path]));
      if (revalidate) void validateNow(next);
    },
    [validateNow],
  );

  const setValues = useCallback(
    (input: T | ((current: T) => T)) => {
      const next =
        typeof input === "function" ? (input as (current: T) => T)(valuesRef.current) : input;
      valuesRef.current = next;
      setValuesState(next);
      if (submitCountRef.current > 0 || optionsRef.current.validateOn === "change") {
        void validateNow(next);
      }
    },
    [validateNow],
  );

  const setTouched = useCallback(
    (path: string, value = true) => {
      setTouchedState((current) =>
        Boolean(current[path]) === value ? current : { ...current, [path]: value },
      );
      if (value && optionsRef.current.validateOn !== "submit") void validateNow();
    },
    [validateNow],
  );

  const blur = useCallback(
    (path: string) => {
      const wasTouched = Boolean(touchedRef.current[path]);
      setTouchedState((current) => (current[path] ? current : { ...current, [path]: true }));
      // Validate on the first blur in "blur" mode; after that, changes keep it current.
      if (optionsRef.current.validateOn === "blur" && !wasTouched) void validateNow();
    },
    [validateNow],
  );

  const isShown = (path: string) => submitCount > 0 || Boolean(touched[path]);

  const error = (path: string) => (isShown(path) ? errors[path] : undefined);

  const reset = useCallback((next?: T) => {
    if (next !== undefined) initialRef.current = next;
    const start = initialRef.current;
    runRef.current += 1;
    rowKeys.current = {};
    valuesRef.current = start;
    setValuesState(start);
    setErrorsState({});
    setTouchedState({});
    setSubmitCount(0);
    setValidating(false);
  }, []);

  const keysFor = (path: string, length: number): string[] => {
    const current = rowKeys.current[path] ?? [];
    if (current.length !== length) {
      const fitted = current.slice(0, length);
      while (fitted.length < length) fitted.push(nextKey());
      rowKeys.current[path] = fitted;
      return fitted;
    }
    return current;
  };

  const array = (path: string): FormArrayHelpers<unknown> => {
    const list = (getPath(values, path) as unknown[] | undefined) ?? [];
    const keys = keysFor(path, list.length);

    const apply = (
      nextList: unknown[],
      nextKeys: string[],
      map: ((index: number) => number | null) | null,
    ) => {
      rowKeys.current[path] = nextKeys;
      if (map) {
        setErrorsState((current) => reindex(current, path, map));
        setTouchedState((current) => reindex(current, path, map));
      }
      setValue(path, nextList);
    };

    const read = () => {
      const current = (getPath(valuesRef.current, path) as unknown[] | undefined) ?? [];
      return { list: [...current], keys: [...keysFor(path, current.length)] };
    };

    return {
      items: keys.map((key, index) => ({ key, index, path: `${path}.${index}` })),
      append: (item) => {
        const { list: l, keys: k } = read();
        apply([...l, item], [...k, nextKey()], null);
      },
      prepend: (item) => {
        const { list: l, keys: k } = read();
        apply([item, ...l], [nextKey(), ...k], (i) => i + 1);
      },
      insert: (index, item) => {
        const { list: l, keys: k } = read();
        const at = Math.max(0, Math.min(index, l.length));
        l.splice(at, 0, item);
        k.splice(at, 0, nextKey());
        apply(l, k, (i) => (i >= at ? i + 1 : i));
      },
      remove: (index) => {
        const { list: l, keys: k } = read();
        if (index < 0 || index >= l.length) return;
        l.splice(index, 1);
        k.splice(index, 1);
        apply(l, k, (i) => (i === index ? null : i > index ? i - 1 : i));
      },
      move: (from, to) => {
        const { list: l, keys: k } = read();
        if (from === to || from < 0 || from >= l.length) return;
        const target = Math.max(0, Math.min(to, l.length - 1));
        const [item] = l.splice(from, 1);
        l.splice(target, 0, item);
        const [key] = k.splice(from, 1);
        k.splice(target, 0, key);
        apply(l, k, (i) => {
          if (i === from) return target;
          if (from < target && i > from && i <= target) return i - 1;
          if (from > target && i >= target && i < from) return i + 1;
          return i;
        });
      },
      replace: (items) => {
        rowKeys.current[path] = items.map(() => nextKey());
        setErrorsState((current) => reindex(current, path, () => null));
        setTouchedState((current) => reindex(current, path, () => null));
        setValue(path, [...items]);
      },
    };
  };

  // Set by `handleSubmit` so `onSubmit` receives the form it belongs to.
  const selfRef = useRef<UseFormReturn<T> | null>(null);

  const handleSubmit = useCallback(
    async (event?: { preventDefault?: () => void }): Promise<boolean> => {
      event?.preventDefault?.();
      setSubmitCount((count) => count + 1);
      submitCountRef.current += 1;
      const snapshot = valuesRef.current;
      const found = (await validateNow(snapshot)) ?? (await runValidation(snapshot));
      const paths = Object.keys(found);
      if (paths.length > 0) {
        if (optionsRef.current.focusOnError) {
          const prefixNow = optionsRef.current.idPrefix ?? prefix;
          for (const path of paths) {
            const target =
              typeof document !== "undefined"
                ? document.getElementById(toId(prefixNow, path))
                : null;
            if (target) {
              target.focus();
              break;
            }
          }
        }
        return false;
      }
      const submit = optionsRef.current.onSubmit;
      if (!submit) return true;
      setSubmitting(true);
      try {
        await submit(snapshot, selfRef.current as UseFormReturn<T>);
        return true;
      } finally {
        setSubmitting(false);
      }
    },
    [prefix, runValidation, validateNow],
  );

  const isDirty = useMemo(() => !isEqual(values, initialRef.current), [values]);

  const summary = useMemo(() => {
    if (submitCount === 0) return {};
    const out: FormErrors = {};
    for (const [path, message] of Object.entries(errors)) out[toId(prefix, path)] = message;
    return out;
  }, [errors, prefix, submitCount]);

  const form: UseFormReturn<T> = {
    values,
    errors,
    touched,
    isDirty,
    isValid: Object.keys(errors).length === 0,
    isSubmitting,
    isValidating,
    submitCount,
    summary,
    getValue: ((path: string) => getPath(values, path)) as UseFormReturn<T>["getValue"],
    setValue: setValue as UseFormReturn<T>["setValue"],
    setValues,
    error: error as UseFormReturn<T>["error"],
    setError: ((path: string, message: string | undefined) =>
      setErrorsState((current) => {
        const next = { ...current };
        if (message) next[path] = message;
        else delete next[path];
        return next;
      })) as UseFormReturn<T>["setError"],
    setErrors: (next) => {
      runRef.current += 1;
      setErrorsState({ ...next });
    },
    setTouched: setTouched as UseFormReturn<T>["setTouched"],
    isFieldDirty: ((path: string) =>
      !isEqual(
        getPath(values, path),
        getPath(initialRef.current, path),
      )) as UseFormReturn<T>["isFieldDirty"],
    validate: async () => {
      const found = (await validateNow()) ?? (await runValidation(valuesRef.current));
      return Object.keys(found).length === 0;
    },
    reset,
    id: ((path: string) => toId(prefix, path)) as UseFormReturn<T>["id"],
    field: ((path: string) => ({
      controlId: toId(prefix, path),
      error: error(path),
    })) as UseFormReturn<T>["field"],
    control: ((path: string) => ({
      id: toId(prefix, path),
      name: path,
      value: getPath(values, path),
      onValueChange: (value: unknown) => setValue(path, value),
      onBlur: () => blur(path),
    })) as UseFormReturn<T>["control"],
    checkbox: ((path: string) => ({
      id: toId(prefix, path),
      name: path,
      checked: Boolean(getPath(values, path)),
      onCheckedChange: (checked: boolean) => setValue(path, checked),
      onBlur: () => blur(path),
    })) as UseFormReturn<T>["checkbox"],
    array: array as unknown as UseFormReturn<T>["array"],
    handleSubmit,
  };
  selfRef.current = form;
  return form;
}

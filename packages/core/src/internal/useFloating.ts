"use client";

/**
 * The React side of `floating.ts`: holds the trigger and the panel, places the
 * panel when both are mounted, and keeps it placed with `whileElementsMounted`.
 * The same contract as Floating UI's `useFloating` from `@floating-ui/react-dom`
 * (MIT, © 2021-present Floating UI contributors; full notice in `floating.ts`),
 * except that the position is computed synchronously.
 */

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  computePosition,
  type Middleware,
  type MiddlewareData,
  type Placement,
  type Strategy,
} from "./floating.js";

const useIsoLayoutEffect = typeof document !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Deep equality where two functions match when their source does. Middleware
 * is rebuilt on every render; comparing it this way keeps the same list, and
 * so the same `update`, until its options really change.
 */
function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (typeof a === "function" && a.toString() === (b as () => unknown).toString()) return true;
  if (a && b && typeof a === "object") {
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) return false;
      for (let i = a.length; i-- !== 0; ) if (!deepEqual(a[i], b[i])) return false;
      return true;
    }
    const keys = Object.keys(a);
    if (keys.length !== Object.keys(b).length) return false;
    for (const key of keys) {
      if (!Object.hasOwn(b, key)) return false;
    }
    for (const key of keys) {
      // A React element's owner is circular and never decides equality.
      if (key === "_owner" && (a as { $$typeof?: unknown }).$$typeof) continue;
      if (!deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])) {
        return false;
      }
    }
    return true;
  }
  // Both NaN.
  return Number.isNaN(a) && Number.isNaN(b);
}

function useLatestRef<T>(value: T) {
  const ref = useRef(value);
  useIsoLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

export interface UseFloatingOptions {
  placement?: Placement;
  strategy?: Strategy;
  middleware?: (Middleware | null | false | undefined)[];
  /** When false, `isPositioned` goes back to false so the next open waits for a position. */
  open?: boolean;
  /** Runs while both elements are mounted (usually `autoUpdate`); returns its cleanup. */
  whileElementsMounted?: (
    reference: Element,
    floating: HTMLElement,
    update: () => void,
  ) => () => void;
}

interface FloatingData {
  x: number;
  y: number;
  strategy: Strategy;
  placement: Placement;
  middlewareData: MiddlewareData;
  isPositioned: boolean;
}

export function useFloating(options: UseFloatingOptions = {}) {
  const {
    placement = "bottom",
    strategy = "absolute",
    middleware = [],
    whileElementsMounted,
    open,
  } = options;

  const [data, setData] = useState<FloatingData>({
    x: 0,
    y: 0,
    strategy,
    placement,
    middlewareData: {},
    isPositioned: false,
  });

  const [latestMiddleware, setLatestMiddleware] = useState(middleware);
  if (!deepEqual(latestMiddleware, middleware)) setLatestMiddleware(middleware);

  const referenceRef = useRef<Element | null>(null);
  const floatingRef = useRef<HTMLElement | null>(null);
  const [referenceEl, setReferenceEl] = useState<Element | null>(null);
  const [floatingEl, setFloatingEl] = useState<HTMLElement | null>(null);

  const setReference = useCallback((node: Element | null) => {
    if (node !== referenceRef.current) {
      referenceRef.current = node;
      setReferenceEl(node);
    }
  }, []);
  const setFloating = useCallback((node: HTMLElement | null) => {
    if (node !== floatingRef.current) {
      floatingRef.current = node;
      setFloatingEl(node);
    }
  }, []);

  const dataRef = useRef(data);
  const isMountedRef = useRef(false);
  const whileElementsMountedRef = useLatestRef(whileElementsMounted);
  const openRef = useLatestRef(open);
  const hasWhileElementsMounted = whileElementsMounted != null;

  const update = useCallback(() => {
    const reference = referenceRef.current;
    const floating = floatingRef.current;
    if (!reference || !floating) return;
    const next = {
      ...computePosition(reference, floating, {
        placement,
        strategy,
        middleware: latestMiddleware,
      }),
      isPositioned: openRef.current !== false,
    };
    if (isMountedRef.current && !deepEqual(dataRef.current, next)) {
      dataRef.current = next;
      setData(next);
    }
  }, [latestMiddleware, placement, strategy, openRef]);

  useIsoLayoutEffect(() => {
    if (open === false && dataRef.current.isPositioned) {
      dataRef.current = { ...dataRef.current, isPositioned: false };
      setData((current) => ({ ...current, isPositioned: false }));
    }
  }, [open]);

  useIsoLayoutEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-runs when a `whileElementsMounted` appears or goes, as Floating UI's does.
  useIsoLayoutEffect(() => {
    if (referenceEl) referenceRef.current = referenceEl;
    if (floatingEl) floatingRef.current = floatingEl;
    if (referenceEl && floatingEl) {
      if (whileElementsMountedRef.current) {
        return whileElementsMountedRef.current(referenceEl, floatingEl, update);
      }
      update();
    }
  }, [referenceEl, floatingEl, update, whileElementsMountedRef, hasWhileElementsMounted]);

  const refs = useMemo(
    () => ({ reference: referenceRef, floating: floatingRef, setReference, setFloating }),
    [setReference, setFloating],
  );
  const elements = useMemo(
    () => ({ reference: referenceEl, floating: floatingEl }),
    [referenceEl, floatingEl],
  );

  return useMemo(() => ({ ...data, update, refs, elements }), [data, update, refs, elements]);
}

/**
 * Where a portalled panel sits: at its coordinates once placed, and hidden
 * until then. It has to be in the document to be measured, and a hidden box
 * still counts towards how far the page scrolls: at the end of `<body>` it hung
 * below a page that fits its window, so the page's scrollbar showed for a frame
 * on every open, and took its width from the measurement. Until it is placed the
 * panel therefore sits on the bottom edge and grows upwards, which adds nothing
 * to scroll to.
 */
export function floatingPosition({
  x,
  y,
  strategy,
  isPositioned,
}: Pick<FloatingData, "x" | "y" | "strategy" | "isPositioned">): CSSProperties {
  return isPositioned
    ? { position: strategy, top: y, left: x, visibility: "visible" }
    : { position: strategy, bottom: 0, left: 0, visibility: "hidden" };
}

"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

// On the server there is no layout to read: the effect runs only in the browser.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** One item the list renders: its place in the whole list and its box. */
export interface VirtualItem {
  /** The item's position in the whole list. */
  index: number;
  /** The item's key, from `getKey` (the index without it). */
  key: string | number;
  /** Its top, in pixels from the top of the list. */
  start: number;
  /** Its height in pixels: measured once it renders, estimated before. */
  size: number;
}

/** Where `scrollToIndex` puts the item in the view. */
export type VirtualAlign = "start" | "center" | "end" | "auto";

export interface UseVirtualListOptions {
  /** How many items the whole list has. */
  count: number;
  /**
   * The height of an item, in pixels, until one is measured. Items are
   * measured as they render, and the ones not rendered yet take the average
   * of the first ones measured. Default 48.
   */
  estimateSize?: number;
  /** Items rendered past each edge of the view, so a fast scroll shows no gap. Default 6. */
  overscan?: number;
  /**
   * A stable key per item, such as a row id. Measured heights follow the key,
   * so they stay right when the list is sorted or filtered.
   */
  getKey?: (index: number) => string | number;
  /**
   * What scrolls the list: an element, `window`, or left out for the nearest
   * ancestor of the list that scrolls (the page when none does). `null`
   * waits, for an element that is not mounted yet.
   */
  scroller?: HTMLElement | Window | null;
  /**
   * Items to keep rendered wherever the view is, such as the one holding
   * focus, so scrolling it away does not drop the focus or an open field.
   */
  keep?: readonly number[];
  /**
   * Space at the top of the view that covers items, such as a sticky header,
   * so `scrollToIndex` brings an item out from under it.
   */
  scrollPaddingStart?: number;
  /** Off, the hook renders nothing and listens to nothing. Default on. */
  enabled?: boolean;
}

export interface VirtualList {
  /**
   * For the element the items sit in, whose top is the top of the first
   * item (a `tbody`, a `ul`). It reads where the list is in its scroller.
   */
  listRef: (element: HTMLElement | null) => void;
  /** For each rendered item's element, with `data-index` set to its index: measures it. */
  measureRef: (element: Element | null) => void;
  /** The items to render, in order: the ones in and near the view, plus `keep`. */
  items: VirtualItem[];
  /** The height of the whole list, in pixels. */
  totalSize: number;
  /** Scrolls the item at `index` into view. */
  scrollToIndex: (
    index: number,
    options?: { align?: VirtualAlign; behavior?: ScrollBehavior },
  ) => void;
}

/** Where `element` sits from the top of the document, by layout (scroll positions aside). */
function layoutTop(element: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

function scrollingAncestor(element: HTMLElement): HTMLElement | Window {
  let node = element.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node);
    if (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      node.scrollHeight > node.clientHeight + 1
    )
      return node;
    node = node.parentElement;
  }
  return window;
}

/** The last index whose start is at or above `offset`. */
function indexAt(offsets: Float64Array, count: number, offset: number): number {
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (offsets[mid] <= offset) low = mid;
    else high = mid - 1;
  }
  return Math.max(0, low);
}

/** Before the view is known (the server render, a test without layout): about a screenful. */
const FIRST_SCREEN = 20;

/**
 * Renders only the items in view, for lists of thousands. The items keep
 * their place in the whole list: render a spacer for each stretch between
 * them (`item.start` minus the end of the one before, and `totalSize` minus
 * the last one's end), and the scroll height and position stay true. Items
 * may be any height: each is measured as it renders, and the view stays put
 * when one above it changes. Works in its own scroll box, a parent's, or the
 * page's, with no dependency.
 *
 * ```tsx
 * const list = useVirtualList({ count: rows.length, estimateSize: 40 });
 * let end = 0;
 * <ul ref={list.listRef}>
 *   {list.items.map((item) => {
 *     const gap = item.start - end;
 *     end = item.start + item.size;
 *     return (
 *       <Fragment key={item.key}>
 *         {gap > 0 && <li aria-hidden style={{ height: gap }} />}
 *         <li ref={list.measureRef} data-index={item.index}>{rows[item.index].name}</li>
 *       </Fragment>
 *     );
 *   })}
 *   {list.totalSize > end && <li aria-hidden style={{ height: list.totalSize - end }} />}
 * </ul>
 * ```
 */
export function useVirtualList({
  count,
  estimateSize = 48,
  overscan = 6,
  getKey,
  scroller,
  keep,
  scrollPaddingStart = 0,
  enabled = true,
}: UseVirtualListOptions): VirtualList {
  const [list, setList] = useState<HTMLElement | null>(null);
  const [found, setFound] = useState<HTMLElement | Window | null>(null);
  const target = scroller === undefined ? found : scroller;

  // Measured heights by key, and a version that moves when one changes.
  const sizes = useRef(new Map<string | number, number>());
  const measuredTotal = useRef(0);
  const guessRef = useRef<number | null>(null);
  const [version, setVersion] = useState(0);
  const keyOf = useCallback((index: number) => (getKey ? getKey(index) : index), [getKey]);
  const keyOfRef = useRef(keyOf);
  keyOfRef.current = keyOf;

  // `version` stands for the measured heights, which live in a ref.
  // biome-ignore lint/correctness/useExhaustiveDependencies: as above
  const offsets = useMemo(() => {
    const table = new Float64Array(count + 1);
    if (!enabled) return table;
    const known = sizes.current;
    // The first rows measured set the guess for the rest, once: a guess that
    // moved with every measurement would move every row below it, and the view.
    if (guessRef.current === null && known.size > 0) guessRef.current = measuredTotal.current / known.size;
    const guess = guessRef.current ?? estimateSize;
    let top = 0;
    for (let index = 0; index < count; index++) {
      table[index] = top;
      top += known.get(keyOf(index)) ?? guess;
    }
    table[count] = top;
    return table;
  }, [count, estimateSize, keyOf, enabled, version]);
  const offsetsRef = useRef(offsets);
  offsetsRef.current = offsets;

  const [range, setRange] = useState<[number, number]>([0, FIRST_SCREEN + overscan * 2]);

  // The view in list coordinates: its top and height, in pixels.
  const readView = useCallback((): { top: number; height: number } | null => {
    if (!list || !target) return null;
    if (target === window || !(target instanceof HTMLElement)) {
      return { top: window.scrollY - layoutTop(list), height: window.innerHeight };
    }
    return {
      top: target.scrollTop - (layoutTop(list) - layoutTop(target)),
      height: target.clientHeight,
    };
  }, [list, target]);

  const update = useCallback(() => {
    const view = readView();
    if (!view) return;
    const table = offsetsRef.current;
    const total = table.length - 1;
    const height = view.height > 0 ? view.height : FIRST_SCREEN * estimateSize;
    const first = indexAt(table, total, Math.max(0, view.top));
    const last = indexAt(table, total, Math.max(0, view.top + height));
    const next: [number, number] = [
      Math.max(0, first - overscan),
      Math.min(total, last + 1 + overscan),
    ];
    setRange((current) => (current[0] === next[0] && current[1] === next[1] ? current : next));
  }, [readView, overscan, estimateSize]);

  // Find the scroller once the list is in the page.
  useIsomorphicLayoutEffect(() => {
    if (!enabled || scroller !== undefined || !list) return;
    setFound(scrollingAncestor(list));
  }, [enabled, scroller, list, count]);

  // Follow the scroller: its scroll, and its size.
  useEffect(() => {
    if (!enabled || !target) return;
    target.addEventListener("scroll", update, { passive: true });
    let resize: ResizeObserver | undefined;
    if (target instanceof HTMLElement && typeof ResizeObserver !== "undefined") {
      resize = new ResizeObserver(update);
      resize.observe(target);
    } else {
      window.addEventListener("resize", update);
    }
    return () => {
      target.removeEventListener("scroll", update);
      resize?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [enabled, target, update]);

  // Heights changed above the view: scroll by as much, so what is in view stays put.
  const pendingShift = useRef(0);
  useIsomorphicLayoutEffect(() => {
    if (!enabled) return;
    const shift = pendingShift.current;
    pendingShift.current = 0;
    // Instant: a page with `scroll-behavior: smooth` would otherwise animate it.
    if (shift !== 0 && target) target.scrollBy({ top: shift, behavior: "instant" });
    update();
  }, [enabled, offsets, update, target]);

  const measureOne = useCallback(
    (element: Element): boolean => {
      const index = Number((element as HTMLElement).dataset.index);
      if (!Number.isInteger(index)) return false;
      const height = element.getBoundingClientRect().height;
      // No layout (a test, a hidden list): keep the estimate.
      if (!(height > 0)) return false;
      const key = keyOfRef.current(index);
      const known = sizes.current.get(key);
      if (known !== undefined && Math.abs(known - height) < 0.5) return false;
      const table = offsetsRef.current;
      const view = readView();
      if (view && index < table.length - 1 && table[index] < view.top) {
        pendingShift.current += height - (table[index + 1] - table[index]);
      }
      measuredTotal.current += height - (known ?? 0);
      sizes.current.set(key, height);
      return true;
    },
    [readView],
  );
  const measureOneRef = useRef(measureOne);
  measureOneRef.current = measureOne;

  const observer = useRef<ResizeObserver | null>(null);
  const measureRef = useCallback((element: Element | null) => {
    if (!element) return;
    if (measureOneRef.current(element)) setVersion((v) => v + 1);
    if (typeof ResizeObserver === "undefined") return;
    if (!observer.current) {
      observer.current = new ResizeObserver((entries) => {
        let changed = false;
        for (const entry of entries) {
          if (entry.target.isConnected && measureOneRef.current(entry.target)) changed = true;
        }
        if (changed) setVersion((v) => v + 1);
      });
    }
    const watching = observer.current;
    watching.observe(element);
    return () => watching.unobserve(element);
  }, []);
  useEffect(() => () => observer.current?.disconnect(), []);

  // How far to scroll to put the item where `align` says; null when it is already there.
  const scrollDistance = useCallback(
    (index: number, align: VirtualAlign): number | null => {
      const view = readView();
      const table = offsetsRef.current;
      if (!view || index < 0 || index >= table.length - 1) return null;
      const start = table[index];
      const end = table[index + 1];
      const height = view.height;
      const shown = view.top + scrollPaddingStart;
      let to: number;
      if (align === "start") to = start - scrollPaddingStart;
      else if (align === "end") to = end - height;
      else if (align === "center")
        to = start - scrollPaddingStart - (height - scrollPaddingStart - (end - start)) / 2;
      else if (start < shown) to = start - scrollPaddingStart;
      else if (end > view.top + height) to = end - height;
      else return null;
      return to - view.top;
    },
    [readView, scrollPaddingStart],
  );
  const scrollToIndex = useCallback(
    (index: number, options: { align?: VirtualAlign; behavior?: ScrollBehavior } = {}) => {
      if (!target) return;
      const { align = "auto", behavior = "instant" } = options;
      const by = scrollDistance(index, align);
      if (by === null) return;
      target.scrollBy({ top: by, behavior });
      if (behavior === "smooth") return;
      // The rows that land in view are measured, and the heights above the
      // item were partly guesses: settle on it again over the next frames.
      let passes = 2;
      const settle = () => {
        const again = scrollDistance(index, align);
        if (again === null || Math.abs(again) < 1) return;
        target.scrollBy({ top: again, behavior: "instant" });
        if (--passes > 0) requestAnimationFrame(settle);
      };
      requestAnimationFrame(settle);
    },
    [scrollDistance, target],
  );
  const items = useMemo(() => {
    if (!enabled) return [];
    const from = Math.min(range[0], count);
    const to = Math.min(range[1], count);
    const indexes: number[] = [];
    for (const index of keep ?? [])
      if (index >= 0 && index < count && (index < from || index >= to)) indexes.push(index);
    for (let index = from; index < to; index++) indexes.push(index);
    indexes.sort((a, b) => a - b);
    return indexes.map((index) => ({
      index,
      key: keyOf(index),
      start: offsets[index],
      size: offsets[index + 1] - offsets[index],
    }));
  }, [enabled, range, count, keep, keyOf, offsets]);

  return {
    listRef: setList,
    measureRef,
    items,
    totalSize: offsets[count] ?? 0,
    scrollToIndex,
  };
}

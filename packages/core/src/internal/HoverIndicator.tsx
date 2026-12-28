"use client";

import React, { type RefObject, useCallback, useEffect, useRef } from "react";
import styles from "./HoverIndicator.module.scss";
import { useListInput } from "./listInput.js";
import { isEnabledItem, MENU_ITEM_SELECTOR } from "./menuTree.js";

/**
 * The option a hover indicator can sit under: an `Option`'s row marks itself
 * with `data-hover-option`, and a disabled or toned one leaves it out (a
 * toned option keeps its own tinted hover).
 */
const OPTION_SELECTOR = "[data-hover-option]";

/**
 * One highlight behind a menu's options that slides to the row under the
 * pointer, as SegmentedControl's pill slides to the selected one, instead of
 * each row fading its own fill in. Quick (140 ms), still under reduced
 * motion, and pointer only: a key press hides it until the mouse moves
 * again (useListInput), the keyboard keeps the focused row's own fill and
 * ring, and touch keeps no hover at all.
 *
 * `listRef` is the scrolling list the options sit in; the indicator is its
 * child, placed in the list's content box so it scrolls with the rows.
 * `onPointerItem` gets the enabled item under the mouse on every move, for
 * the menu to make it the current one.
 */
function useHoverIndicator(
  listRef: RefObject<HTMLElement | null>,
  onPointerItem?: (item: HTMLElement) => void,
) {
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const currentRef = useRef<HTMLElement | null>(null);

  const hide = useCallback(() => {
    const indicator = indicatorRef.current;
    currentRef.current = null;
    if (indicator) indicator.removeAttribute("data-visible");
  }, []);

  const moveTo = useCallback(
    (row: HTMLElement) => {
      const list = listRef.current;
      const indicator = indicatorRef.current;
      if (!list || !indicator) return;
      const listBox = list.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      const wasVisible = indicator.hasAttribute("data-visible");
      // From hidden it appears in place; it only slides from row to row.
      if (!wasVisible) indicator.style.transition = "none";
      indicator.style.width = `${box.width}px`;
      indicator.style.height = `${box.height}px`;
      indicator.style.transform = `translate(${box.left - listBox.left + list.scrollLeft}px, ${
        box.top - listBox.top + list.scrollTop
      }px)`;
      indicator.style.borderRadius = getComputedStyle(row).borderRadius;
      indicator.toggleAttribute("data-danger", row.hasAttribute("data-hover-danger"));
      indicator.setAttribute("data-visible", "");
      if (!wasVisible) {
        void indicator.offsetWidth;
        indicator.style.removeProperty("transition");
      }
      currentRef.current = row;
    },
    [listRef],
  );

  useListInput(listRef, {
    onPointer: (target) => {
      const list = listRef.current;
      const item = target.closest<HTMLElement>(MENU_ITEM_SELECTOR);
      // Between rows (the 2px gap), on a header or a disabled row: stay put
      // until the pointer reaches another row or leaves the list.
      if (!list || !item || !list.contains(item) || !isEnabledItem(item)) return;
      const row = target.closest<HTMLElement>(OPTION_SELECTOR);
      // An item without a row of ours (a toned option) draws its own hover.
      if (!row) hide();
      else if (row !== currentRef.current) moveTo(row);
      onPointerItem?.(item);
    },
    onLeave: hide,
    onKeys: hide,
  });

  // A row that leaves (a filtered list, a closing section) takes the
  // indicator with it.
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      const row = currentRef.current;
      if (row && (!row.isConnected || !row.matches(OPTION_SELECTOR))) hide();
    });
    observer.observe(list, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-hover-option"],
    });
    return () => observer.disconnect();
  }, [listRef, hide]);

  const indicator = <span ref={indicatorRef} aria-hidden="true" className={styles.indicator} />;
  return { indicator, listProps: { "data-hover-slide": "" } as const };
}

export { useHoverIndicator };

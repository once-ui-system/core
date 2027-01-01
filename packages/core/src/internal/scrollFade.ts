"use client";

import { type Ref, useCallback } from "react";

/** How far the fade reaches in from an edge, in px: a little more than a compact row. */
const FADE = 40;

/**
 * A callback ref for a box that scrolls up and down: while there is more above
 * or below, it carries `data-scroll-fade` and the size of each edge's fade in
 * `--fade-above` and `--fade-below`. The size follows the distance left, so
 * the fade goes as the end comes near. `data-more-below` says there is more
 * than a few pixels left. Written to the element, not to state,
 * so scrolling renders nothing.
 */
export function useScrollFade<T extends HTMLElement>(forwardedRef?: Ref<T>) {
  return useCallback(
    (node: T | null) => {
      const forwarded = typeof forwardedRef === "function" ? forwardedRef(node) : undefined;
      if (forwardedRef && typeof forwardedRef === "object") forwardedRef.current = node;
      if (!node) return;

      const update = () => {
        const above = Math.max(0, node.scrollTop);
        const below = Math.max(0, node.scrollHeight - node.clientHeight - node.scrollTop);
        // A fraction of a pixel is rounding, not a row.
        node.toggleAttribute("data-scroll-fade", above > 1 || below > 1);
        node.toggleAttribute("data-more-below", below > 8);
        node.style.setProperty("--fade-above", `${Math.min(FADE, above)}px`);
        node.style.setProperty("--fade-below", `${Math.min(FADE, below)}px`);
      };
      update();
      node.addEventListener("scroll", update, { passive: true });

      // The box resizes with the window; its children when a group opens.
      const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
      const watch = () => {
        resize?.disconnect();
        resize?.observe(node);
        for (const child of node.children) resize?.observe(child);
        update();
      };
      watch();
      const children = new MutationObserver(watch);
      children.observe(node, { childList: true });

      return () => {
        node.removeEventListener("scroll", update);
        resize?.disconnect();
        children.disconnect();
        if (typeof forwarded === "function") forwarded();
        else if (typeof forwardedRef === "function") forwardedRef(null);
        else if (forwardedRef) forwardedRef.current = null;
      };
    },
    [forwardedRef],
  );
}

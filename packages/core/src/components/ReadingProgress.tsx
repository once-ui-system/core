"use client";

import type React from "react";
import { type RefObject, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isRtl } from "../internal/direction.js";
import classNames from "../utils/cx.js";
import styles from "./ReadingProgress.module.scss";
import { Row } from "./Row.js";

export interface ReadingProgressProps
  extends Omit<React.ComponentProps<typeof Row>, "children" | "target"> {
  /**
   * What is being read: a ref, or a CSS selector such as `"#article"` when the
   * article is rendered on the server. The bar is full when its last line
   * comes into view, so comments and related posts below it don't count.
   * Without it, the whole page counts. While nothing matches, the bar is empty.
   */
  target?: RefObject<HTMLElement | null> | string;
  /** The bar's colour. Defaults to `"brand"`. */
  tone?: "brand" | "accent" | "neutral";
}

/** How far the page is scrolled towards the end of `article`, from 0 to 1. */
function readSoFar(article: HTMLElement | null): number {
  const page = document.documentElement;
  const bottom = article
    ? article.getBoundingClientRect().bottom + window.scrollY
    : page.scrollHeight;
  const end = bottom - window.innerHeight;
  // It all fits on the screen: there is nothing to scroll, so nothing to show.
  if (end <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / end));
}

/**
 * A thin bar along the top of the window that fills as an article is read.
 * Render it once, anywhere on the page. It is decoration: hidden from screen
 * readers, which announce their own position, and it never takes a click.
 */
const ReadingProgress = ({ target, tone = "brand", className, ...rest }: ReadingProgressProps) => {
  const barRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const bar = barRef.current;
    if (!mounted || !bar) return;
    const find = () =>
      typeof target === "string"
        ? document.querySelector<HTMLElement>(target)
        : (target?.current ?? null);
    let article = find();

    // Written straight to the element, once per frame: scrolling never renders React.
    let frame = 0;
    const update = () => {
      frame = 0;
      // Rendered in a layout, the bar outlives the article: a client-side
      // navigation swaps it, and one that streams in arrives after the bar.
      if (target && !article?.isConnected) {
        if (article) observer?.unobserve(article);
        article = find();
        if (article) observer?.observe(article);
      }
      bar.style.transform = `scaleX(${target && !article ? 0 : readSoFar(article)})`;
      // It fills the way the text is read. Not `:dir(rtl)` in CSS: some app
      // builds rewrite that to a list of languages, and `dir` alone stops working.
      bar.style.transformOrigin = isRtl(bar) ? "right center" : "left center";
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Images and embeds that load in later change where the end is.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    if (article) observer?.observe(article);
    // The page's own height changes when an article is swapped or streams in.
    observer?.observe(document.body);
    update();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [mounted, target]);

  if (!mounted) return null;

  // In <body>: inside a page's own stacking context a sticky header would cover it.
  return createPortal(
    <Row
      position="fixed"
      top="0"
      left="0"
      right="0"
      height="2"
      zIndex={10}
      pointerEvents="none"
      aria-hidden="true"
      className={classNames(styles.track, className)}
      {...rest}
    >
      <Row ref={barRef} fill solid={`${tone}-strong`} className={styles.bar} />
    </Row>,
    document.body,
  );
};

ReadingProgress.displayName = "ReadingProgress";

export { ReadingProgress };

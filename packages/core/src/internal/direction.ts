/**
 * Whether an element reads right to left: the closest `dir` attribute
 * (`rtl` or `ltr`) decides, and without one (or with `dir="auto"`) the
 * computed `direction`, so a `direction: rtl` set in CSS counts too.
 *
 * Read when it is needed (on a key, at the start of a drag), not on render,
 * so it follows a `dir` set anywhere above after mount. jsdom does not derive
 * `direction` from `dir`, which is why the attribute is read first.
 */
export function isRtl(el: Element | null | undefined): boolean {
  if (!el) return false;
  const dir = el.closest("[dir]")?.getAttribute("dir")?.toLowerCase();
  if (dir === "rtl") return true;
  if (dir === "ltr") return false;
  if (typeof getComputedStyle !== "function") return false;
  return getComputedStyle(el).direction === "rtl";
}

/**
 * A horizontal arrow key as a step in reading order: `1` for the next item,
 * `-1` for the previous one, `0` for any other key. ArrowRight is next in
 * left-to-right text and previous in right-to-left text.
 */
export function inlineStep(key: string, el: Element | null | undefined): 1 | -1 | 0 {
  if (key !== "ArrowLeft" && key !== "ArrowRight") return 0;
  const forward = key === "ArrowRight" ? 1 : -1;
  return isRtl(el) ? (-forward as 1 | -1) : forward;
}

/** The keys that mean next and previous along a row, for the element's direction. */
export function inlineKeys(el: Element | null | undefined): {
  next: "ArrowLeft" | "ArrowRight";
  previous: "ArrowLeft" | "ArrowRight";
} {
  return isRtl(el)
    ? { next: "ArrowLeft", previous: "ArrowRight" }
    : { next: "ArrowRight", previous: "ArrowLeft" };
}

/**
 * The key as it would be pressed in left-to-right text: ArrowLeft and
 * ArrowRight swap in right-to-left text, every other key is left as it is.
 * A handler written for LTR switches on this and so follows reading order.
 */
export function readingKey(key: string, el: Element | null | undefined): string {
  if ((key !== "ArrowLeft" && key !== "ArrowRight") || !isRtl(el)) return key;
  return key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
}

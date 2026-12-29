"use client";

/**
 * Where focus goes back to when a dialog closes.
 *
 * The element that had focus as it opened is often gone by then: a menu item
 * opens the dialog and its menu closes. Each floating panel names what opened
 * it here, so focus can go back to that instead of falling to the page's top.
 */
const openers = new WeakMap<Element, () => HTMLElement | null | undefined>();

/** Names the element that opened a floating panel. Read when focus needs it. */
export function setPanelOpener(
  panel: Element | null,
  opener: () => HTMLElement | null | undefined,
): void {
  if (panel) openers.set(panel, opener);
}

/**
 * The element last focused or pressed. A focused element that is removed from
 * the page leaves `document.activeElement` on the body, and Safari does not
 * focus a button on click at all; this still knows both.
 */
let last: HTMLElement | null = null;
let tracking = false;

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]";

export function trackFocus(): void {
  if (tracking) return;
  tracking = true;
  document.addEventListener(
    "focusin",
    (event) => {
      if (event.target instanceof HTMLElement) last = event.target;
    },
    true,
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      last = event.target instanceof Element ? event.target.closest<HTMLElement>(FOCUSABLE) : null;
    },
    true,
  );
}

/**
 * What had focus just now, then what opened the panel it is in, then what
 * opened that one: works for an element already removed with its panel, which
 * keeps its ancestors.
 */
export function focusPath(): HTMLElement[] {
  const active = document.activeElement;
  const start = active instanceof HTMLElement && active !== document.body ? active : last;
  const path: HTMLElement[] = [];
  if (start) path.push(start);
  for (let node: Element | null = start; node; ) {
    const opener = openers.get(node)?.();
    if (opener && !path.includes(opener)) {
      path.push(opener);
      node = opener;
    } else node = node.parentElement;
  }
  return path;
}

/** Focuses the first element of the path that still takes focus. */
export function focusFirst(path: (HTMLElement | null | undefined)[]): void {
  for (const element of path) {
    if (!element?.isConnected) continue;
    element.focus({ preventScroll: true });
    if (document.activeElement === element) return;
  }
}

"use client";

import { type RefObject, useEffect, useRef } from "react";

interface ListInputHandlers {
  /** The mouse moved over the list; `target` is what is under it. */
  onPointer?: (target: Element) => void;
  /** The mouse left the list. */
  onLeave?: () => void;
  /** A key was pressed. */
  onKeys?: () => void;
}

const MODIFIERS = new Set(["Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock", "Fn"]);

/**
 * Whether the mouse or the keyboard last moved through a list, so its options
 * draw one highlight between the two. Kept on the list as `data-nav`, which
 * Option.module.scss reads:
 *
 * - `pointer`: the mouse is over the list, and what it points at is current.
 * - `rest`: the mouse has left. The current option keeps its fill, not a ring.
 * - `keys`: the keyboard moved last. A resting mouse draws no hover.
 *
 * The mouse takes over only when it moves. A list that scrolls or opens under
 * a resting one still gets `pointerover` and `mouseenter` from the browser,
 * so neither can be read as the person pointing at something.
 *
 * Keys are heard on the document: a combobox's focus is in its field, outside
 * the list, while its keys move the list's active option. `enabled` is false
 * while the list is not rendered.
 */
function useListInput(
  listRef: RefObject<HTMLElement | null>,
  handlers: ListInputHandlers = {},
  enabled = true,
) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const list = listRef.current;
    if (!list || !enabled) return;
    let last: { x: number; y: number } | null = null;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const { clientX: x, clientY: y } = event;
      const moved = !last || last.x !== x || last.y !== y;
      last = { x, y };
      if (!moved) return;
      list.setAttribute("data-nav", "pointer");
      handlersRef.current.onPointer?.(event.target as Element);
    };
    const onPointerLeave = () => {
      if (list.getAttribute("data-nav") === "pointer") list.setAttribute("data-nav", "rest");
      handlersRef.current.onLeave?.();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || MODIFIERS.has(event.key)) return;
      list.setAttribute("data-nav", "keys");
      handlersRef.current.onKeys?.();
    };

    list.addEventListener("pointermove", onPointerMove);
    list.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      list.removeEventListener("pointermove", onPointerMove);
      list.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [listRef, enabled]);
}

export { useListInput };

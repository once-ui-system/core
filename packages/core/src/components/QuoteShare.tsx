"use client";

import type React from "react";
import {
  type ReactElement,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { IconName } from "../icons.js";
import { copyText } from "../internal/copyText.js";
import { readingKey } from "../internal/direction.js";
import { useLabels } from "../internal/localeLabels.js";
import { readScopeAttributes } from "../internal/scopeAttributes.js";
import classNames from "../utils/cx.js";
import { sanitizeHref } from "../utils/safe-html.js";
import { IconButton } from "./IconButton.js";
import styles from "./QuoteShare.module.scss";
import { Row } from "./Row.js";
import { VisuallyHidden } from "./VisuallyHidden.js";

/** The selected passage, as an action gets it. */
export interface QuoteShareQuote {
  /** The selected words, on one line. */
  quote: string;
  /** The words in quotation marks, with the author when there is one. */
  text: string;
  /** The page the quote links back to. */
  url: string;
}

/** One more button in the toolbar, such as a social network. */
export interface QuoteShareAction {
  /** What the button does, read aloud and shown as its tooltip: "Share on Bluesky". */
  label: string;
  /** An icon's name, or your own `<svg>` for a brand the icon set doesn't have. */
  icon: IconName | ReactElement;
  /** The address to open for a quote. Encode what you put in it with `encodeURIComponent`. */
  href?: (quote: QuoteShareQuote) => string;
  /** Called when the button is pressed, before `href` opens. */
  onSelect?: (quote: QuoteShareQuote) => void;
}

/** The toolbar's own words. Omitted fields keep the English default. */
export interface QuoteShareLabels {
  /** The toolbar's accessible name. Defaults to `"Share quote"`. */
  toolbar?: string;
  /** Defaults to `"Copy quote"`. */
  copy?: string;
  /** The button that opens the device's own share menu. Defaults to `"Share quote"`. */
  share?: string;
  /** Announced after a copy. Defaults to `"Quote copied"`. */
  copied?: string;
  /** Announced when the browser refuses the copy. Defaults to `"Couldn't copy the quote"`. */
  copyFailed?: string;
  /** Announced when a passage is selected. Defaults to `"Press Tab to share the selected text"`. */
  hint?: string;
}

export interface QuoteShareProps {
  /**
   * The article: a ref, or a CSS selector such as `"#article"` when it is
   * rendered on the server. Only text selected inside it can be shared.
   */
  target: RefObject<HTMLElement | null> | string;
  /** Who wrote it, added after the quote. */
  author?: string;
  /** The link that goes with the quote. Defaults to the page's address, without its query and hash. */
  url?: string;
  /** Buttons after copy and the device's share menu. */
  actions?: QuoteShareAction[];
  /** The shortest selection that opens the toolbar, in characters. Defaults to 10. */
  minLength?: number;
  /** The longest one. Defaults to 600: past that it is a copy of the page, not a quote. */
  maxLength?: number;
  className?: string;
  style?: React.CSSProperties;
  /** The toolbar's own words, for a translated interface. */
  labels?: QuoteShareLabels;
}

const DEFAULT_LABELS: Required<QuoteShareLabels> = {
  toolbar: "Share quote",
  copy: "Copy quote",
  share: "Share quote",
  copied: "Quote copied",
  copyFailed: "Couldn't copy the quote",
  hint: "Press Tab to share the selected text",
};

/** Space between the selection and the toolbar, and between the toolbar and the window's edge. */
const GAP = 8;
/** On touch the drag handles hang below the selection, and the system's own menu sits above it. */
const TOUCH_GAP = 32;
/** Room the toolbar needs above the selection; closer to the top edge than this it goes below. */
const ROOM_ABOVE = 72;
/** How long the check mark stays before the toolbar closes. */
const COPIED_MS = 1200;

/** What is never offered as a quote: code reads badly in a post, and a field's text is the visitor's. */
const NOT_QUOTABLE = "pre, input, textarea, [contenteditable]:not([contenteditable='false'])";

interface Selected {
  quote: string;
  top: number;
  left: number;
  below: boolean;
  /** The look of the section the passage is in, which the portal would lose. */
  scope: Record<string, string>;
}

function readSelection(
  article: HTMLElement,
  touch: boolean,
  minLength: number,
  maxLength: number,
): Selected | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  if (!article.contains(range.startContainer) || !article.contains(range.endContainer)) return null;
  const quote = selection.toString().replace(/\s+/g, " ").trim();
  if (quote.length < minLength || quote.length > maxLength) return null;
  for (const element of article.querySelectorAll(NOT_QUOTABLE)) {
    if (range.intersectsNode(element)) return null;
  }
  const rect = range.getBoundingClientRect();
  const below = touch || rect.top < ROOM_ABOVE;
  return {
    quote,
    left: rect.left + rect.width / 2,
    top: below ? rect.bottom + (touch ? TOUCH_GAP : GAP) : rect.top - GAP,
    below,
    scope: readScopeAttributes(range.startContainer),
  };
}

/**
 * Select a passage of an article and a small toolbar offers to copy it as a
 * quote, open the device's share menu, or run the page's own `actions`.
 * Render it once, anywhere on the page.
 *
 * With a keyboard, Tab moves from the selection into the toolbar, the arrow
 * keys move between its buttons, and Escape closes it. Code blocks and form
 * fields are left alone.
 */
const QuoteShare = ({
  target,
  author,
  url,
  actions = [],
  minLength = 10,
  maxLength = 600,
  className,
  style,
  labels,
}: QuoteShareProps) => {
  const words = useLabels("quoteShare", DEFAULT_LABELS, labels);
  const [mounted, setMounted] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const [current, setCurrent] = useState(0);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const open = selected !== null;

  useEffect(() => {
    setMounted(true);
    // Only in a secure context, and not in every desktop browser.
    setCanShare(typeof navigator.share === "function");
    return () => clearTimeout(closing.current);
  }, []);

  const close = useCallback(() => {
    clearTimeout(closing.current);
    setSelected(null);
    setCopy("idle");
    setCurrent(0);
  }, []);

  /** Done with the passage: the highlight goes too, or the toolbar would come straight back. */
  const finish = useCallback(() => {
    const back = returnFocus.current;
    returnFocus.current = null;
    window.getSelection()?.removeAllRanges();
    close();
    if (back?.isConnected) back.focus({ preventScroll: true });
  }, [close]);

  useEffect(() => {
    const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pressed = false;
    const inToolbar = (node: EventTarget | null) =>
      node instanceof Node && !!toolbarRef.current?.contains(node);

    const evaluate = () => {
      // Focus is in the toolbar: the passage is already held.
      if (inToolbar(document.activeElement)) return;
      const article =
        typeof target === "string" ? document.querySelector<HTMLElement>(target) : target.current;
      const next = article && readSelection(article, touch, minLength, maxLength);
      if (next) setSelected(next);
      else close();
    };
    const evaluateIn = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(evaluate, ms);
    };

    // Nothing shows until the pointer is up, so the toolbar never chases a drag.
    const onSelectionChange = () => {
      if (!pressed) evaluateIn(touch ? 400 : 150);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!inToolbar(event.target)) pressed = true;
    };
    const onPointerUp = () => {
      if (!pressed) return;
      pressed = false;
      evaluateIn(touch ? 400 : 10);
    };
    const onMove = () => {
      if (!inToolbar(document.activeElement)) close();
    };

    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, [target, minLength, maxLength, close]);

  // While the toolbar is up, Tab goes from the selection to its first button.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const toolbar = toolbarRef.current;
      if (!toolbar || toolbar.contains(document.activeElement)) return;
      if (event.key === "Escape") close();
      if (event.key === "Tab" && !event.shiftKey) {
        event.preventDefault();
        returnFocus.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        toolbar.querySelector("button")?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  // Its width depends on the actions, so it is kept inside the window once it has one.
  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar || !selected) return;
    const half = toolbar.offsetWidth / 2;
    const left = Math.min(window.innerWidth - half - GAP, Math.max(half + GAP, selected.left));
    toolbar.style.left = `${left}px`;
  }, [selected]);

  if (!mounted) return null;

  const passage = (quote: string): QuoteShareQuote => ({
    quote,
    text: author ? `“${quote}” — ${author}` : `“${quote}”`,
    url: url ?? window.location.origin + window.location.pathname,
  });

  const buttons: {
    label: string;
    icon: IconName | ReactElement;
    run: (q: QuoteShareQuote) => void;
  }[] = [
    {
      label: words.copy,
      icon: copy === "copied" ? "check" : copy === "failed" ? "close" : "clipboard",
      run: (q) => {
        void copyText(`${q.text} ${q.url}`).then((copied) => {
          setCopy(copied ? "copied" : "failed");
          clearTimeout(closing.current);
          closing.current = setTimeout(finish, COPIED_MS);
        });
      },
    },
  ];
  if (canShare) {
    buttons.push({
      label: words.share,
      icon: "arrowUpRight",
      run: (q) => {
        // Closing the share menu without sharing rejects too; neither is an error.
        void navigator.share({ text: q.text, url: q.url }).catch(() => {});
        finish();
      },
    });
  }
  for (const action of actions) {
    buttons.push({
      label: action.label,
      icon: action.icon,
      run: (q) => {
        action.onSelect?.(q);
        const href = sanitizeHref(action.href?.(q));
        // A mail link in a new tab would leave an empty one behind.
        if (href && /^https?:/i.test(href)) window.open(href, "_blank", "noopener,noreferrer");
        else if (href) window.location.assign(href);
        finish();
      },
    });
  }

  const onToolbarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      finish();
      return;
    }
    // On with the page: focus goes back first, and the browser moves on from there.
    if (event.key === "Tab") {
      finish();
      return;
    }
    const last = buttons.length - 1;
    const moves: Record<string, number> = {
      ArrowRight: current === last ? 0 : current + 1,
      ArrowLeft: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    };
    const next = moves[readingKey(event.key, event.currentTarget)];
    if (next === undefined) return;
    event.preventDefault();
    setCurrent(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  };

  const status = !open
    ? ""
    : copy === "copied"
      ? words.copied
      : copy === "failed"
        ? words.copyFailed
        : words.hint;

  return createPortal(
    <>
      <VisuallyHidden as="output" aria-live="polite">
        {status}
      </VisuallyHidden>
      {selected && (
        <Row
          {...selected.scope}
          ref={toolbarRef}
          role="toolbar"
          aria-label={words.toolbar}
          position="fixed"
          zIndex={10}
          background="floating"
          border="neutral-alpha-weak"
          radius="m"
          padding="4"
          gap="2"
          className={classNames(styles.toolbar, selected.below && styles.below, className)}
          style={{ ...style, top: selected.top, left: selected.left }}
          onKeyDown={onToolbarKeyDown}
          // Pressing a button must not drop the selection it acts on.
          onMouseDown={(event: React.MouseEvent) => event.preventDefault()}
        >
          {buttons.map((button, index) => (
            <IconButton
              type="button"
              key={button.label}
              size="s"
              variant="tertiary"
              icon={typeof button.icon === "string" ? button.icon : undefined}
              tooltip={index === 0 && copy !== "idle" ? status : button.label}
              aria-label={button.label}
              tabIndex={index === current ? 0 : -1}
              onClick={() => button.run(passage(selected.quote))}
            >
              {typeof button.icon === "string" ? undefined : button.icon}
            </IconButton>
          ))}
        </Row>
      )}
    </>,
    document.body,
  );
};

QuoteShare.displayName = "QuoteShare";

export { QuoteShare };

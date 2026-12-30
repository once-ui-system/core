"use client";

import type React from "react";
import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Column } from "../../components/Column.js";
import { IconButton } from "../../components/IconButton.js";
import { Row } from "../../components/Row.js";
import classNames from "../../utils/cx.js";
import styles from "./Chat.module.scss";
import { ChatMessage, type ChatMessageProps } from "./ChatMessage.js";

export interface ChatMessageListProps extends React.ComponentProps<typeof Column> {
  /**
   * Keep the newest message in view: the list starts scrolled to the bottom
   * and follows new content while the reader is at the bottom. Once they
   * scroll up to read history, new messages no longer pull them down.
   */
  stickToBottom?: boolean;
  /** Called when the reader scrolls to the top, to load older messages. */
  onReachStart?: () => void;
  /** The list's accessible name. Defaults to "Messages". */
  "aria-label"?: string;
  /**
   * Stack a quick run of messages from one author: the bubbles close up, the
   * name and avatar show once, and the time and status show under the last
   * one. Applies to `ChatMessage` children that are next to each other, have
   * the same `from`, `name` and `variant`, and were sent within `stackWithin`.
   */
  stack?: boolean;
  /** The longest gap, in minutes, between two messages that still stack.
   *  Only `Date` times are compared; any other time stacks. */
  stackWithin?: number;
  /**
   * A button that floats over the bottom of the list while the reader is
   * scrolled away from the newest message, and scrolls back down. It shows a
   * dot when something new arrived meanwhile. On by default with
   * `stickToBottom`.
   */
  jumpToLatest?: boolean;
  /** The jump button's accessible name and tooltip. */
  jumpLabel?: string;
  /**
   * The width of the reading column, as a CSS length such as `"48rem"`. The
   * messages centre in it while the list, and its scrollbar, keep the full
   * width. Leave it out for messages as wide as the list.
   */
  contentMaxWidth?: string;
}

const isMessage = (node: ReactNode): node is ReactElement<ChatMessageProps> =>
  isValidElement(node) && node.type === ChatMessage;

const joins = (a: ChatMessageProps, b: ChatMessageProps, within: number) =>
  a.from === b.from &&
  a.name === b.name &&
  a.variant === b.variant &&
  (!(a.time instanceof Date) ||
    !(b.time instanceof Date) ||
    Math.abs(b.time.getTime() - a.time.getTime()) <= within * 60_000);

/** Marks each message with its place in a stack, leaving everything else as is. */
function stackMessages(children: ReactNode, within: number): ReactNode[] {
  const items = Children.toArray(children);
  return items.map((item, index) => {
    if (!isMessage(item) || item.props.stack) return item;
    const prev = items[index - 1];
    const next = items[index + 1];
    const withPrev = isMessage(prev) && joins(prev.props, item.props, within);
    const withNext = isMessage(next) && joins(item.props, next.props, within);
    if (!withPrev && !withNext) return item;
    const stack = withPrev && withNext ? "middle" : withPrev ? "end" : "start";
    return cloneElement(item, { stack });
  });
}

/** How close to an edge, in pixels, still counts as being at it. */
const EDGE = 48;

/**
 * The scrolling column a conversation lives in. It is a `log` live region, so
 * a screen reader announces messages as they are added.
 */
const ChatMessageList = ({
  ref,
  stickToBottom = true,
  onReachStart,
  "aria-label": ariaLabel = "Messages",
  stack = false,
  stackWithin = 5,
  jumpToLatest,
  jumpLabel = "Jump to latest",
  contentMaxWidth,
  children,
  className,
  style,
  onScroll,
  ...flex
}: ChatMessageListProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => listRef.current as HTMLDivElement);
  const pinned = useRef(true);
  const atStart = useRef(false);
  const showJump = jumpToLatest ?? stickToBottom;
  const [away, setAway] = useState(false);
  const [missed, setMissed] = useState(false);

  const scrollToBottom = useCallback(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, []);

  // Where the reader is when they are not at the bottom: the first message
  // in view and its offset. When something above it changes height (older
  // messages loaded, an image that arrived), the list moves by the same
  // amount, so what they were reading stays put. Browsers that anchor
  // scrolling on their own don't all do it (Safari), and do it differently,
  // so the list turns that off and does it here.
  const anchor = useRef<{ el: HTMLElement; top: number } | null>(null);

  const captureAnchor = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    anchor.current = null;
    for (const child of Array.from(list.children) as HTMLElement[]) {
      if (child.hasAttribute("data-chat-jump")) continue;
      if (child.offsetTop + child.offsetHeight > list.scrollTop) {
        anchor.current = { el: child, top: child.offsetTop };
        return;
      }
    }
  }, []);

  // Content changes the list's height in two ways: new nodes (a message, a
  // streamed word, a typing indicator a child renders), seen by a
  // MutationObserver, and sizes that settle without a new node (an image or
  // a drawing that loads, a web font, the pane itself growing or shrinking
  // as the keyboard opens), seen by a ResizeObserver on the list and on each
  // message. Either way: follow the bottom while pinned, else hold the
  // reader's place.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const settle = () => {
      if (stickToBottom && pinned.current) {
        scrollToBottom();
        return;
      }
      const held = anchor.current;
      if (held?.el.isConnected) {
        const moved = held.el.offsetTop - held.top;
        if (moved !== 0) list.scrollTop += moved;
      }
      captureAnchor();
    };
    if (stickToBottom) scrollToBottom();
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => settle());
    const watch = () => {
      if (!sizes) return;
      sizes.disconnect();
      sizes.observe(list);
      for (const child of Array.from(list.children)) sizes.observe(child);
    };
    watch();
    const nodes = new MutationObserver((records) => {
      // The jump button coming and going is the list's own doing, not news.
      const news = records.filter(
        (r) =>
          !(r.target instanceof Element ? r.target : r.target.parentElement)?.closest(
            "[data-chat-jump]",
          ) &&
          !Array.from(r.addedNodes).some(
            (n) => n instanceof Element && n.hasAttribute("data-chat-jump"),
          ) &&
          !Array.from(r.removedNodes).some(
            (n) => n instanceof Element && n.hasAttribute("data-chat-jump"),
          ),
      );
      const added = news.some((r) => r.addedNodes.length > 0 || r.type === "characterData");
      if (stickToBottom && !pinned.current && added) setMissed(true);
      if (records.some((r) => r.target === list)) watch();
      settle();
    });
    nodes.observe(list, { childList: true, subtree: true, characterData: true });
    return () => {
      nodes.disconnect();
      sizes?.disconnect();
    };
  }, [stickToBottom, scrollToBottom, captureAnchor]);

  // A stacked message closes up to the one above it by pulling back across
  // the list's gap, whatever `gap` resolved to (a token, a number, a
  // breakpoint), so the stylesheet reads it from here.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (stack && list) list.style.setProperty("--chat-gap", getComputedStyle(list).rowGap);
  });

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const list = event.currentTarget;
    pinned.current = list.scrollHeight - list.scrollTop - list.clientHeight <= EDGE;
    setAway(!pinned.current);
    if (pinned.current) setMissed(false);
    captureAnchor();
    const nearStart = list.scrollTop <= EDGE;
    if (nearStart && !atStart.current) onReachStart?.();
    atStart.current = nearStart;
    onScroll?.(event);
  };

  return (
    <Column
      ref={listRef}
      fill
      gap="16"
      padding="16"
      overflowY="auto"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label={ariaLabel}
      tabIndex={0}
      className={classNames(styles.list, contentMaxWidth && styles.column, className)}
      style={
        contentMaxWidth
          ? ({ "--chat-content-max": contentMaxWidth, ...style } as React.CSSProperties)
          : style
      }
      onScroll={handleScroll}
      {...flex}
    >
      {stack ? stackMessages(children, stackWithin) : children}
      {showJump && away && (
        <Row
          fillWidth
          horizontal="center"
          vertical="end"
          aria-live="off"
          data-chat-jump=""
          className={styles.jump}
        >
          {/* The secondary button is see-through, and messages scroll under it. */}
          <Column position="relative" background="neutral-weak" radius="m" shadow="m">
            <IconButton
              type="button"
              icon="arrowDown"
              variant="secondary"
              tooltip={jumpLabel}
              aria-label={jumpLabel}
              onClick={() => {
                const list = listRef.current;
                if (!list) return;
                pinned.current = true;
                setAway(false);
                setMissed(false);
                list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
              }}
            />
            {missed && (
              <Column
                position="absolute"
                top="0"
                right="0"
                width="8"
                height="8"
                radius="full"
                solid="brand-strong"
                aria-hidden
              />
            )}
          </Column>
        </Row>
      )}
    </Column>
  );
};

ChatMessageList.displayName = "ChatMessageList";

export { ChatMessageList };

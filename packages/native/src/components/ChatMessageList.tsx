import {
  Children,
  type ComponentRef,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewProps,
  View,
} from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import type { SpacingToken } from "../types";
import { ChatMessage, type ChatMessageProps } from "./ChatMessage";
import { type FlexProps, Row } from "./Flex";
import { IconButton } from "./IconButton";

export interface ChatMessageListProps
  extends Omit<ScrollViewProps, "children" | "contentContainerStyle"> {
  children?: ReactNode;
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
   * dot when something new arrived meanwhile. On by default with `stickToBottom`.
   */
  jumpToLatest?: boolean;
  /** The jump button's accessible name. */
  jumpLabel?: string;
  /**
   * The width of the reading column, such as `"48rem"`: the messages centre in
   * it on a tablet while the list keeps the full width.
   */
  contentMaxWidth?: FlexProps["maxWidth"];
  /** Space between messages. Defaults to `"16"`. */
  gap?: SpacingToken;
  /** Space around the messages. Defaults to `"16"`. */
  padding?: SpacingToken;
}

const isMessage = (node: unknown): node is ReactElement<ChatMessageProps> =>
  isValidElement(node) && node.type === ChatMessage;

const joins = (a: ChatMessageProps, b: ChatMessageProps, within: number) =>
  a.from === b.from &&
  a.name === b.name &&
  a.variant === b.variant &&
  (!(a.time instanceof Date) ||
    !(b.time instanceof Date) ||
    Math.abs(b.time.getTime() - a.time.getTime()) <= within * 60_000);

/** Marks each message with its place in a stack, leaving everything else as is. */
export function stackMessages(children: ReactNode, within: number, closeUp = 0): ReactNode[] {
  const items = Children.toArray(children);
  return items.map((item, index) => {
    if (!isMessage(item)) return item;
    let stack = item.props.stack;
    if (!stack) {
      const prev = items[index - 1];
      const next = items[index + 1];
      const withPrev = isMessage(prev) && joins(prev.props, item.props, within);
      const withNext = isMessage(next) && joins(item.props, next.props, within);
      if (!withPrev && !withNext) return item;
      stack = withPrev && withNext ? "middle" : withPrev ? "end" : "start";
    }
    // A follow-up pulls back across the list's gap, leaving a hairline.
    const style =
      stack === "start" ? item.props.style : [item.props.style, { marginTop: -closeUp }];
    return cloneElement(item, { stack, style });
  });
}

const isPercent = (value: unknown): value is `${number}%` =>
  typeof value === "string" && value.endsWith("%");

const HOLD_PLACE = { minIndexForVisible: 0 };

/** How close to an edge, in points, still counts as being at it. */
const EDGE = 48;

/**
 * Core's `ChatMessageList`: the scrolling column a conversation lives in. It
 * starts at the newest message and follows new ones while the reader is at
 * the bottom.
 */
export function ChatMessageList({
  stickToBottom = true,
  onReachStart,
  "aria-label": ariaLabel,
  stack = false,
  stackWithin = 5,
  jumpToLatest,
  jumpLabel,
  contentMaxWidth,
  gap = "16",
  padding = "16",
  children,
  onScroll,
  onContentSizeChange,
  onLayout,
  style,
  ...rest
}: ChatMessageListProps) {
  const theme = useTheme();
  const words = useWords("chat");
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const pinned = useRef(true);
  const atStart = useRef(false);
  const height = useRef(0);
  const showJump = jumpToLatest ?? stickToBottom;
  const [away, setAway] = useState(false);
  const [missed, setMissed] = useState(false);
  const gapPx = theme.space(gap);
  const paddingPx = theme.space(padding);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      pinned.current = contentSize.height - contentOffset.y - layoutMeasurement.height <= EDGE;
      setAway(!pinned.current);
      if (pinned.current) setMissed(false);
      const nearStart = contentOffset.y <= EDGE;
      if (nearStart && !atStart.current) onReachStart?.();
      atStart.current = nearStart;
      onScroll?.(event);
    },
    [onReachStart, onScroll],
  );

  // Content that grows on its own (a streamed reply, an image that loads)
  // changes the height without a new message, so the size is what we follow.
  const handleSize = (w: number, h: number) => {
    const grew = h > height.current;
    height.current = h;
    if (stickToBottom && grew) {
      if (pinned.current) scroll.current?.scrollToEnd({ animated: false });
      else setMissed(true);
    }
    onContentSizeChange?.(w, h);
  };

  // The list itself shrinks when the keyboard opens or the composer grows.
  const handleLayout = (event: LayoutChangeEvent) => {
    if (stickToBottom && pinned.current) scroll.current?.scrollToEnd({ animated: false });
    onLayout?.(event);
  };

  return (
    <View style={[{ flex: 1 }, style]}>
      <ScrollView
        ref={scroll}
        accessibilityLabel={ariaLabel ?? words.messages}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        scrollEventThrottle={32}
        // Older messages loaded above keep what the reader is looking at in place.
        maintainVisibleContentPosition={HOLD_PLACE}
        // New messages are announced, as core's `log` region.
        accessibilityLiveRegion="polite"
        {...rest}
        onLayout={handleLayout}
        onScroll={handleScroll}
        onContentSizeChange={handleSize}
        // The messages are the list's direct children, which is what
        // maintainVisibleContentPosition follows.
        contentContainerStyle={{
          padding: paddingPx,
          gap: gapPx,
          flexGrow: 1,
          justifyContent: "flex-end",
          ...(contentMaxWidth !== undefined && {
            width: "100%",
            // The width is the messages' own, inside the list's padding.
            maxWidth: isPercent(contentMaxWidth)
              ? contentMaxWidth
              : theme.space(contentMaxWidth) + 2 * paddingPx,
            alignSelf: "center",
          }),
        }}
      >
        {stack ? stackMessages(children, stackWithin, gapPx - 4) : children}
      </ScrollView>
      {showJump && away && (
        <Row position="absolute" bottom="16" left="0" right="0" horizontal="center">
          <View>
            <IconButton
              icon="arrowDown"
              variant="secondary"
              aria-label={jumpLabel ?? words.jump}
              onClick={() => {
                pinned.current = true;
                setAway(false);
                setMissed(false);
                scroll.current?.scrollToEnd({ animated: true });
              }}
            />
            {missed && (
              <View
                testID="chat-jump-missed"
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: theme.color("brand-solid-strong"),
                }}
              />
            )}
          </View>
        </Row>
      )}
    </View>
  );
}

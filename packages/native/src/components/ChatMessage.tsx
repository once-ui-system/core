import { Children, type ReactNode, useState } from "react";
import { Pressable, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Avatar, type AvatarProps } from "./Avatar";
import { Button } from "./Button";
import { type ChatTime, type ChatTimeFormat, renderChatTime } from "./chatTime";
import { Column, type FlexProps, Row } from "./Flex";
import { Icon } from "./Icon";
import { ProseSizeContext } from "./proseSize";
import { Reactions } from "./Reactions";
import { Text } from "./Text";

export type ChatMessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";

const STATUS_LABELS: Record<ChatMessageStatus, string> = {
  sending: "Sending…",
  sent: "Sent",
  delivered: "Delivered",
  read: "Read",
  failed: "Not sent",
};

/** The emoji a message can get when `reactions` names none, as in a team chat. */
export const CHAT_REACTIONS = ["👍", "❤️", "😂", "🎉", "👀", "✅"];

export interface ChatMessageReactions {
  /** How many people left each reaction, by emoji. */
  counts: Record<string, number>;
  /** The reactions the viewer left. */
  value?: string[];
  /** Called when the viewer adds (`on`) or takes back a reaction. */
  onReact: (emoji: string, on: boolean) => void;
  /** The emoji on offer, in the picker's order. Defaults to `CHAT_REACTIONS`. */
  options?: string[];
  /** The add button's name. Defaults to "React". */
  label?: string;
}

export interface ChatMessageProps extends Omit<FlexProps, "children"> {
  /** The message body: text, or any content such as a `Media`. A string is set as body text. */
  children?: ReactNode;
  /** `"self"` sits on the right with the brand tint; `"other"` (the default) on the left. */
  from?: "self" | "other";
  /** The author's name, shown above the bubble. */
  name?: ReactNode;
  /** The author's avatar. Leave it out for no avatar column at all. */
  avatarProps?: AvatarProps;
  /** When it was sent. A `Date` is formatted in the reader's locale. */
  time?: ChatTime;
  /** How a `Date` in `time` reads: `"clock"` ("8:51 AM", the default) or
   *  `"relative"` ("now", "2m", "1h", then the date), kept current. */
  timeFormat?: ChatTimeFormat;
  /** Delivery state, shown next to the time. */
  status?: ChatMessageStatus;
  /** Replaces the status words, for another language. */
  statusLabels?: Partial<Record<ChatMessageStatus, string>>;
  /** With `status="failed"`, adds a retry button. */
  onRetry?: () => void;
  /** The label of the retry button. */
  retryLabel?: string;
  /**
   * A follow-up from the same author: the name is dropped and the avatar
   * keeps its space but is not drawn, so the bubbles line up.
   */
  grouped?: boolean;
  /**
   * Where the message sits in a stack: a quick run of messages from one
   * author drawn as one block. `"middle"` and `"end"` are follow-ups, as
   * `grouped`; the bubbles close up and round less where they meet, and only
   * `"end"` shows the time and status. `ChatMessageList` sets it with `stack`.
   */
  stack?: "start" | "middle" | "end";
  /** `"bubble"` tinted bubble; `"plain"` flat row (team chat); `"answer"` an assistant's reply: full width, avatar small by the name. */
  variant?: "bubble" | "plain" | "answer";
  /** Emoji reactions, opt-in: an add button with the actions, then chips under the message. Save in `onReact`, pass counts back. */
  reactions?: ChatMessageReactions;
  /** Content under the bubble: images, files, link previews. */
  attachments?: ReactNode;
  /** A row under the attachments, such as `Reactions`. */
  footer?: ReactNode;
  /**
   * Controls for the message, such as reply or copy. A phone has no hover:
   * with `"side"` (the default) they show beside the message while it is
   * long-pressed open, and a second long press hides them; with `"below"`
   * they always sit in a row under it, as AI assistants place copy and
   * regenerate.
   */
  actions?: ReactNode;
  actionsPlacement?: "side" | "below";
  /** Called on a long press, for a context menu of your own. Replaces the `actions` toggle. */
  onLongPress?: () => void;
}

/**
 * Core's `ChatMessage`: one message in a conversation, with its bubble,
 * author, time and delivery state. Put a run of them in a `ChatMessageList`.
 */
export function ChatMessage({
  children,
  from = "other",
  name,
  avatarProps,
  time,
  timeFormat = "clock",
  status,
  statusLabels,
  onRetry,
  retryLabel = "Retry",
  grouped: groupedProp = false,
  stack,
  variant = "bubble",
  attachments,
  footer,
  actions,
  actionsPlacement = "side",
  onLongPress,
  reactions,
  ...flex
}: ChatMessageProps) {
  const theme = useTheme();
  const self = from === "self";
  const bubble = variant === "bubble";
  const answer = variant === "answer";
  const labels = { ...STATUS_LABELS, ...statusLabels };
  const failed = status === "failed";
  const grouped = groupedProp || stack === "middle" || stack === "end";
  // Inside a stack the time and status show once, under its last message.
  // A failed send still shows, on whichever message failed.
  const showMeta = !stack || stack === "end" || failed;
  const [open, setOpen] = useState(false);

  // A plain row reads like a team chat: the time sits next to the name.
  const timeInHeader = !bubble && name != null && !grouped;
  // An answer's avatar sits in its header row, small; on a follow-up there is
  // no header, and nothing keeps the space.
  const headerAvatar = answer && avatarProps && !grouped;
  const timeText = time != null && (
    <Text textVariant="body-default-xs" onBackground="neutral-weak">
      {renderChatTime(time, false, timeFormat)}
    </Text>
  );
  const showTime = time != null && !timeInHeader;

  const reacted = reactions ? Object.values(reactions.counts).some((count) => count > 0) : false;
  const reactionChips = reactions && (
    <Reactions
      size="s"
      multiple
      picker
      effect="burst"
      options={(reactions.options ?? CHAT_REACTIONS).map((value) => ({ value }))}
      counts={reactions.counts}
      value={reactions.value ?? []}
      addLabel={reactions.label ?? "React"}
      aria-label={reactions.label ?? "React"}
      onValueChange={(_, change) => reactions.onReact(change.option.value, change.selected)}
    />
  );
  const allActions =
    actions || (reactionChips && !reacted) ? (
      <>
        {!reacted && reactionChips}
        {actions}
      </>
    ) : null;

  const meta = showMeta && (showTime || status) && (
    <Row gap="4" vertical="center" wrap>
      {showTime && timeText}
      {status && (
        <Row gap="4" vertical="center" testID={`chat-status-${status}`}>
          {(status === "delivered" || status === "read" || status === "sent") && (
            <Icon
              name="check"
              size="xs"
              onBackground={status === "read" ? "brand-medium" : "neutral-weak"}
            />
          )}
          {failed && <Icon name="danger" size="xs" onBackground="danger-medium" />}
          <Text
            textVariant="body-default-xs"
            onBackground={failed ? "danger-medium" : "neutral-weak"}
            accessibilityRole={failed ? "alert" : undefined}
            accessibilityLiveRegion={failed ? "assertive" : undefined}
          >
            {labels[status]}
          </Text>
          {failed && onRetry && (
            <Button size="s" variant="tertiary" onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
        </Row>
      )}
    </Row>
  );

  // Bubbles in a stack round less where they meet, as on the web.
  const join = bubble && stack ? stackRadius(stack, self) : undefined;
  const text = Children.toArray(children).every(
    (child) => typeof child === "string" || typeof child === "number",
  );
  const sideActions = allActions && actionsPlacement === "side";
  const toggles = sideActions && !onLongPress;

  const pressable = onLongPress || toggles;
  // As on the web, a bubble takes at most 80% of the row, and a little more on a phone.
  const width = bubble
    ? {
        flexShrink: 1,
        maxWidth: theme.width <= theme.breakpoints.s ? ("88%" as const) : ("80%" as const),
      }
    : { flex: 1, minWidth: 0 };
  const body = (
    <Column
      gap="4"
      horizontal={self && bubble ? "end" : "start"}
      style={pressable ? { flexShrink: 1 } : width}
    >
      {(name || headerAvatar) && !grouped && (
        <Row gap="8" vertical="center" wrap>
          {headerAvatar && (
            <Decorative>
              <Avatar size="xs" {...avatarProps} />
            </Decorative>
          )}
          {name != null && (
            <Text textVariant="label-strong-s" onBackground="neutral-strong">
              {name}
            </Text>
          )}
          {timeInHeader && timeText}
        </Row>
      )}
      {children != null && (
        <Column
          paddingX={bubble ? "12" : undefined}
          paddingY={bubble ? "8" : undefined}
          radius={bubble ? "l" : undefined}
          background={bubble ? (self ? "brand-alpha-weak" : "neutral-alpha-weak") : undefined}
          border={bubble ? (self ? "brand-alpha-weak" : "neutral-alpha-weak") : undefined}
          style={join}
        >
          {text ? (
            <Text textVariant="body-default-s" onBackground="neutral-strong">
              {children}
            </Text>
          ) : (
            // Markdown in a message reads like the message's own text.
            <ProseSizeContext.Provider value="s">{children}</ProseSizeContext.Provider>
          )}
        </Column>
      )}
      {attachments}
      {reacted && reactionChips}
      {footer}
      {meta}
      {allActions && actionsPlacement === "below" && (
        <Row gap="4" vertical="center">
          {allActions}
        </Row>
      )}
    </Column>
  );

  return (
    <Row
      fillWidth
      gap="12"
      vertical="start"
      direction={self && bubble ? "row-reverse" : "row"}
      {...flex}
    >
      {avatarProps && !answer && (
        <Decorative hidden={grouped}>
          <Avatar size="m" {...avatarProps} />
        </Decorative>
      )}
      {pressable ? (
        <Pressable
          onLongPress={onLongPress ?? (() => setOpen((v) => !v))}
          accessibilityActions={toggles ? [{ name: "longpress", label: "Show actions" }] : []}
          onAccessibilityAction={() => (onLongPress ?? (() => setOpen((v) => !v)))()}
          style={width}
        >
          {body}
        </Pressable>
      ) : (
        body
      )}
      {sideActions && open && (
        <Row gap="4" vertical="center" testID="chat-message-actions">
          {allActions}
        </Row>
      )}
    </Row>
  );
}

/** The name already says who wrote a message, so its avatar is decorative. */
function Decorative({ hidden = false, children }: { hidden?: boolean; children: ReactNode }) {
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={hidden ? { opacity: 0 } : undefined}
    >
      {children}
    </View>
  );
}

const TIGHT = 4;

function stackRadius(stack: "start" | "middle" | "end", self: boolean) {
  const top = stack !== "start";
  const bottom = stack !== "end";
  const side = self ? "Right" : "Left";
  return {
    ...(top ? { [`borderTop${side}Radius`]: TIGHT } : {}),
    ...(bottom ? { [`borderBottom${side}Radius`]: TIGHT } : {}),
  };
}

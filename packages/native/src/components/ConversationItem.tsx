import type { ReactNode } from "react";
import { Pressable, type PressableProps, View } from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Avatar, type AvatarProps } from "./Avatar";
import { pressHandler } from "./Button";
import { type ChatTime, renderChatTime } from "./chatTime";
import { Column, Row } from "./Flex";
import { Text } from "./Text";

export interface ConversationItemProps extends Omit<PressableProps, "children" | "style"> {
  /** Who the conversation is with, or its title. */
  name: ReactNode;
  /** The last message, cut to one line. */
  preview?: ReactNode;
  /** When the last message was sent. A `Date` shows the time today, the
   *  weekday this week, and the date before that. */
  time?: ChatTime;
  avatarProps?: AvatarProps;
  /** Unread messages: a number shows a count, `true` a dot. */
  unread?: number | boolean;
  /** What a screen reader hears for the unread count. */
  unreadLabel?: (count: number | true) => string;
  /** The open conversation. */
  selected?: boolean;
  /** Shows "typing…" in place of the preview. */
  typing?: boolean;
  typingLabel?: ReactNode;
  /** Opens a URL with `Linking`, as core's `href`. */
  href?: string;
  /** Core's name for `onPress`; both work. */
  onClick?: () => void;
  style?: PressableProps["style"];
}

const plain = (node: ReactNode) =>
  typeof node === "string" || typeof node === "number" ? String(node) : undefined;

/**
 * Core's `ConversationItem`: one row of an inbox, with the avatar, the name,
 * the last message and its time, and an unread count.
 */
export function ConversationItem({
  name,
  preview,
  time,
  avatarProps,
  unread,
  unreadLabel,
  selected = false,
  typing = false,
  typingLabel: typingLabelProp,
  href,
  onClick,
  onPress,
  style,
  ...rest
}: ConversationItemProps) {
  const theme = useTheme();
  const words = useWords("conversationItem");
  const typingLabel = typingLabelProp ?? words.typing;
  const count = typeof unread === "number" ? unread : unread ? 1 : 0;
  const hasUnread = count > 0;
  const timeText = time != null ? renderChatTime(time, true) : null;
  // One label for the whole row, so a screen reader reads it in one go.
  const label = [
    plain(name),
    typing ? plain(typingLabel) : plain(preview),
    typeof timeText === "string" ? timeText : undefined,
    hasUnread ? (unreadLabel ?? words.unread)(unread === true ? true : count) : undefined,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Pressable
      accessibilityRole={href ? "link" : "button"}
      accessibilityLabel={label || undefined}
      accessibilityState={{ selected }}
      onPress={pressHandler(onPress, onClick, href)}
      style={(state) => [
        {
          borderRadius: theme.radius("l"),
          borderWidth: 1,
          borderColor: selected ? theme.color("brand-alpha-medium") : "transparent",
          backgroundColor: selected
            ? theme.color("brand-alpha-weak")
            : state.pressed
              ? theme.color("neutral-alpha-weak")
              : "transparent",
        },
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      <Row fillWidth gap="12" vertical="center" paddingX="12" paddingY="8">
        {avatarProps && (
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <Avatar size="m" {...avatarProps} />
          </View>
        )}
        <Column gap="2" style={{ flex: 1, minWidth: 0 }}>
          <Row fillWidth gap="8" vertical="center" horizontal="between">
            <Text
              textVariant={hasUnread ? "label-strong-s" : "label-default-s"}
              onBackground="neutral-strong"
              truncate
              style={{ flexShrink: 1 }}
            >
              {name}
            </Text>
            {timeText != null && (
              <Text
                textVariant="body-default-xs"
                onBackground={
                  hasUnread ? "brand-medium" : selected ? "neutral-medium" : "neutral-weak"
                }
                numberOfLines={1}
              >
                {timeText}
              </Text>
            )}
          </Row>
          <Row fillWidth gap="8" vertical="center" horizontal="between">
            <Text
              textVariant="body-default-s"
              onBackground={
                typing
                  ? "brand-medium"
                  : hasUnread
                    ? "neutral-strong"
                    : selected
                      ? "neutral-medium"
                      : "neutral-weak"
              }
              truncate
              style={{ flexShrink: 1 }}
            >
              {typing ? typingLabel : preview}
            </Text>
            {hasUnread && (
              <Row
                testID="conversation-unread"
                horizontal="center"
                vertical="center"
                radius="full"
                paddingX={typeof unread === "number" ? "4" : undefined}
                style={{
                  backgroundColor: theme.color("brand-solid-strong"),
                  minWidth: unread === true ? 8 : 18,
                  height: unread === true ? 8 : 18,
                }}
              >
                {typeof unread === "number" && (
                  <Text textVariant="label-strong-xs" onSolid="brand-strong">
                    {unread > 99 ? "99+" : String(unread)}
                  </Text>
                )}
              </Row>
            )}
          </Row>
        </Column>
      </Row>
    </Pressable>
  );
}

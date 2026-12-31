import { forwardRef, type ReactNode, useCallback, useRef, useState } from "react";
import { Image, Pressable, TextInput } from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Column, type FlexProps, Row } from "./Flex";
import { Icon, type IconName } from "./Icon";
import { IconButton } from "./IconButton";
import type { RefComponent, TextInputRef } from "./refs";
import { Text } from "./Text";

/**
 * A file the app picked for the message (with `expo-image-picker`,
 * `expo-document-picker` or its own). The composer shows it; the app owns it.
 */
export interface ChatComposerAttachment {
  id: string;
  name: string;
  /** A local or remote URI; an image with one shows as a thumbnail. */
  uri?: string;
  /** A MIME type such as `"image/jpeg"`. */
  type?: string;
}

export interface ChatComposerMessage {
  text: string;
  attachments: ChatComposerAttachment[];
}

export interface ChatComposerProps extends Omit<FlexProps, "children" | "prefix"> {
  /** Called with the trimmed text and the attachments. Return a promise to
   *  show the send button loading; the field clears when it resolves and keeps
   *  the draft when it rejects. Clear `attachments` there too. */
  onSend: (message: ChatComposerMessage) => void | Promise<void>;
  /** The draft, when the parent owns it. */
  value?: string;
  /** The first draft, when the composer owns it. */
  defaultValue?: string;
  /** Called on every edit of the draft. */
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /**
   * Shows the attach button, which calls `onAttach`. A phone picks files
   * with a picker library, so the app opens its own and passes what was
   * picked back as `attachments` (core's `attach` picks files itself).
   */
  onAttach?: () => void;
  /** The picked files, shown above the field, each removable. */
  attachments?: ChatComposerAttachment[];
  onRemoveAttachment?: (id: string) => void;
  /**
   * The keyboard's return key sends. Off (the default on a phone), return
   * starts a new line and the send button sends.
   */
  sendOnEnter?: boolean;
  /** Shows the send button loading and stops another send, without disabling the field. */
  loading?: boolean;
  disabled?: boolean;
  /** The field's accessible name. Defaults to "Message". */
  "aria-label"?: string;
  sendLabel?: string;
  attachLabel?: string;
  /** The label of each attachment's remove button; it gets the file name. */
  removeLabel?: (fileName: string) => string;
  /** Content before the field, such as an emoji button. */
  prefix?: ReactNode;
  /** More controls before the send button. */
  actions?: ReactNode;
  /**
   * Controls under the field, such as tags or a model picker. With it, or
   * with `hint`, the composer lays out in two rows: the field on top, and
   * under it the attach button and `toolbar` on the left, `hint`, `actions`
   * and send on the right.
   */
  toolbar?: ReactNode;
  /** Quiet text before the send button. Turns on the row under the field, like `toolbar`. */
  hint?: ReactNode;
  /** The send button's icon. Defaults to `"send"`. */
  sendIcon?: IconName;
  maxLength?: number;
  /** How tall the field grows before it scrolls, in lines. Defaults to 6. */
  maxLines?: number;
}

/**
 * Core's `ChatComposer`: the input bar under a conversation, a field that
 * grows with the draft, the picked files, and send. Its ref is the field.
 */
export const ChatComposer: RefComponent<ChatComposerProps, TextInputRef> = forwardRef<
  TextInputRef,
  ChatComposerProps
>(function ChatComposer(
  {
    onSend,
    value: controlledValue,
    defaultValue = "",
    onValueChange,
    placeholder: placeholderProp,
    onAttach,
    attachments = [],
    onRemoveAttachment,
    sendOnEnter = false,
    loading = false,
    disabled = false,
    "aria-label": ariaLabelProp,
    sendLabel: sendLabelProp,
    attachLabel: attachLabelProp,
    removeLabel: removeLabelProp,
    prefix,
    actions,
    toolbar,
    hint,
    sendIcon = "send",
    maxLength,
    maxLines = 6,
    ...flex
  },
  ref,
) {
  const theme = useTheme();
  const words = useWords("chat");
  const placeholder = placeholderProp ?? words.placeholder;
  const ariaLabel = ariaLabelProp ?? words.message;
  const sendLabel = sendLabelProp ?? words.send;
  const attachLabel = attachLabelProp ?? words.attach;
  const removeLabel = removeLabelProp ?? words.removeAttachment;
  const [ownValue, setOwnValue] = useState(defaultValue);
  const value = controlledValue ?? ownValue;
  const [sending, setSending] = useState(false);
  const [focused, setFocused] = useState(false);
  const input = useRef<TextInputRef | null>(null);
  const setInput = useCallback(
    (node: TextInputRef | null) => {
      input.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const setValue = (next: string) => {
    if (controlledValue === undefined) setOwnValue(next);
    onValueChange?.(next);
  };

  const busy = loading || sending;
  const canSend = !disabled && !busy && (value.trim() !== "" || attachments.length > 0);

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    try {
      await onSend({ text: value.trim(), attachments });
      setValue("");
    } catch {
      // The draft stays, so the user can send it again. Showing the error
      // is the caller's: it knows what went wrong.
    } finally {
      setSending(false);
    }
  };

  const body = theme.text("body-default-m");
  const line = Number(body.lineHeight ?? Number(body.fontSize ?? 16) * 1.5);
  const light = theme.settings.theme === "light";

  const attachButton = onAttach && (
    <IconButton
      icon="plus"
      variant="tertiary"
      aria-label={attachLabel}
      disabled={disabled}
      onClick={onAttach}
    />
  );
  const sendButton = (
    <IconButton
      icon={sendIcon}
      aria-label={sendLabel}
      loading={busy}
      disabled={!canSend}
      onClick={send}
    />
  );
  const hasToolbar = toolbar != null || hint != null;

  const field = (
    <TextInput
      ref={setInput}
      accessibilityLabel={ariaLabel}
      placeholder={placeholder}
      placeholderTextColor={theme.color("neutral-on-background-weak")}
      value={value}
      maxLength={maxLength}
      editable={!disabled}
      aria-disabled={disabled}
      multiline
      numberOfLines={1}
      submitBehavior={sendOnEnter ? "submit" : "newline"}
      returnKeyType={sendOnEnter ? "send" : "default"}
      onSubmitEditing={sendOnEnter ? send : undefined}
      onChangeText={setValue}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        flex: 1,
        fontSize: body.fontSize,
        fontFamily: body.fontFamily,
        lineHeight: line,
        minHeight: line + theme.space("8") * 2,
        maxHeight: line * maxLines + theme.space("8") * 2,
        color: theme.color("neutral-on-background-strong"),
        paddingHorizontal: theme.space("12"),
        paddingVertical: theme.space("8"),
        textAlignVertical: "top",
        outlineWidth: 0,
        outlineStyle: "solid",
      }}
    />
  );

  return (
    <Column fillWidth {...flex}>
      {/* A tap anywhere on the bar focuses the field, as on Input. */}
      <Pressable accessible={false} disabled={disabled} onPress={() => input.current?.focus()}>
        <Column
          radius="l"
          border={light ? "neutral-strong" : "neutral-medium"}
          background={light ? "neutral-weak" : "neutral-alpha-weak"}
          padding="4"
          style={{
            opacity: disabled ? 0.5 : 1,
            ...(focused ? { borderColor: theme.color("neutral-border-strong") } : {}),
          }}
        >
          {attachments.length > 0 && (
            <Row gap="4" wrap vertical="end" paddingX="4" paddingTop="4">
              {attachments.map((file) =>
                file.uri && file.type?.startsWith("image/") ? (
                  <Row
                    key={file.id}
                    radius="m"
                    overflow="hidden"
                    border="neutral-alpha-medium"
                    background="neutral-alpha-weak"
                    style={{ width: 64, height: 64 }}
                  >
                    <Image
                      source={{ uri: file.uri }}
                      accessibilityLabel={file.name}
                      style={{ width: 64, height: 64 }}
                    />
                    {onRemoveAttachment && (
                      <Row position="absolute" top="2" right="2">
                        <IconButton
                          icon="close"
                          size="s"
                          variant="secondary"
                          aria-label={removeLabel(file.name)}
                          onClick={() => onRemoveAttachment(file.id)}
                        />
                      </Row>
                    )}
                  </Row>
                ) : (
                  <Row
                    key={file.id}
                    gap="4"
                    vertical="center"
                    paddingLeft="8"
                    paddingY="2"
                    paddingRight="2"
                    radius="full"
                    background="neutral-alpha-weak"
                    border="neutral-alpha-medium"
                    style={{ maxWidth: 220 }}
                  >
                    <Icon name="document" size="xs" />
                    <Text textVariant="label-default-s" truncate style={{ flexShrink: 1 }}>
                      {file.name}
                    </Text>
                    {onRemoveAttachment && (
                      <IconButton
                        icon="close"
                        size="s"
                        variant="ghost"
                        aria-label={removeLabel(file.name)}
                        onClick={() => onRemoveAttachment(file.id)}
                      />
                    )}
                  </Row>
                ),
              )}
            </Row>
          )}
          {hasToolbar ? (
            <>
              <Row fillWidth vertical="start">
                {prefix}
                {field}
              </Row>
              <Row fillWidth gap="8" vertical="center" horizontal="between">
                <Row gap="4" vertical="center" wrap style={{ flexShrink: 1 }}>
                  {attachButton}
                  {toolbar}
                </Row>
                <Row gap="8" vertical="center">
                  {hint != null && (
                    <Text textVariant="label-default-s" onBackground="neutral-weak">
                      {hint}
                    </Text>
                  )}
                  {actions}
                  {sendButton}
                </Row>
              </Row>
            </>
          ) : (
            <Row fillWidth gap="4" vertical="end">
              {attachButton}
              {prefix}
              {field}
              {actions}
              {sendButton}
            </Row>
          )}
        </Column>
      </Pressable>
    </Column>
  );
});

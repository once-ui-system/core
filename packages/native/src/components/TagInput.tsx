import { forwardRef, useCallback, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { useLabels } from "../labels/useLabels";
import { Column, Row } from "./Flex";
import { Input, type InputProps } from "./Input";
import type { RefComponent, TextInputRef } from "./refs";
import { Tag } from "./Tag";
import { useControlledValue } from "./useControllable";

/** What TagInput announces and names. Omitted fields keep the English default. */
export interface TagInputLabels {
  /** A tag's remove button. Defaults to `` (tag) => `Remove tag ${tag}` ``. */
  remove?: (tag: string) => string;
  /** Announced when a tag is removed. Defaults to `` (tag) => `Removed tag ${tag}` ``. */
  removed?: (tag: string) => string;
}

export interface TagInputProps
  extends Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "type" | "reveal"> {
  /** The tags, controlled. Leave it out to let TagInput keep its own list. */
  value?: string[];
  /** The starting tags of an uncontrolled TagInput (no `value`). */
  defaultValue?: readonly string[];
  /** Receives the whole new list after an add or a remove. */
  onValueChange?: (value: string[]) => void;
  /** The remove buttons' names and the removal announcement, for a translated interface. */
  labels?: TagInputLabels;
}

const DEFAULT_LABELS: Required<TagInputLabels> = {
  remove: (tag) => `Remove tag ${tag}`,
  removed: (tag) => `Removed tag ${tag}`,
};

/**
 * Core's `TagInput`: a field that turns what is typed into tags. The return
 * key or a comma adds one, each tag has a remove button, and backspace in an
 * empty field takes the last tag, as in a mail app's address field.
 */
export const TagInput: RefComponent<TagInputProps, TextInputRef> = forwardRef<
  TextInputRef,
  TagInputProps
>(function TagInput(
  { value: controlled, defaultValue, onValueChange, labels, onKeyPress, ...rest },
  ref,
) {
  const names = useLabels("tagInput", DEFAULT_LABELS, labels);
  const [tags, setTags] = useControlledValue<string[]>(
    controlled,
    [...(defaultValue ?? [])],
    onValueChange,
  );
  const [text, setText] = useState("");
  const input = useRef<TextInputRef | null>(null);
  const setInput = useCallback(
    (node: TextInputRef | null) => {
      input.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const add = (raw: string) => {
    const tag = raw.trim();
    if (tag) setTags([...tags, tag]);
    setText("");
  };

  const remove = (index: number) => {
    const tag = tags[index];
    if (tag === undefined) return;
    setTags(tags.filter((_, i) => i !== index));
    // The tag leaving the list is silent otherwise.
    AccessibilityInfo.announceForAccessibility(names.removed(tag));
  };

  return (
    <Column fillWidth gap="8">
      <Input
        ref={setInput}
        returnKeyType="done"
        submitBehavior="submit"
        {...rest}
        value={text}
        onValueChange={(next) => {
          // A comma ends a tag, as on the web.
          if (next.endsWith(",")) add(next.slice(0, -1));
          else setText(next);
        }}
        onSubmitEditing={() => add(text)}
        onKeyPress={(event) => {
          onKeyPress?.(event);
          if (event.nativeEvent.key === "Backspace" && text === "" && tags.length > 0) {
            remove(tags.length - 1);
          }
        }}
      />
      {tags.length > 0 && (
        <Row gap="4" wrap vertical="center" paddingX="4" accessibilityRole="list">
          {tags.map((tag, index) => (
            <Tag
              // biome-ignore lint/suspicious/noArrayIndexKey: the same text can be two tags
              key={`${tag}-${index}`}
              label={tag}
              onRemove={() => {
                remove(index);
                input.current?.focus();
              }}
              removeButtonProps={{ "aria-label": names.remove(tag) }}
            />
          ))}
        </Row>
      )}
    </Column>
  );
});

import { forwardRef, type ReactNode, useCallback, useEffect, useRef } from "react";
import { Pressable } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Column, Row } from "./Flex";
import { Input, type InputProps } from "./Input";
import type { RefComponent, TextInputRef } from "./refs";
import type { OptionProps } from "./Select";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { useControlledValue } from "./useControllable";

/** A suggestion. Its text is `label` when that is a string, else `value`. */
export type ComboboxOption = Omit<OptionProps, "selected" | "onPress" | "onClick" | "testID">;

/** The Combobox's own words, for a translated interface. */
export interface ComboboxLabels {
  /** Read out and shown while `loading`. Defaults to `"Loading…"`. */
  loading?: string;
}

export interface ComboboxProps
  extends Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "type" | "reveal"> {
  /** The suggestions. Typing filters them unless `filter` is false. */
  options: ComboboxOption[];
  /** The field's text, controlled. Any text is a value: a suggestion only fills it in. */
  value?: string;
  /** The starting text of an uncontrolled Combobox (no `value`). */
  defaultValue?: string;
  /** Receives the text on every keystroke and every pick. */
  onValueChange?: (value: string) => void;
  /** Called when a suggestion is picked, with the whole option. */
  onOptionSelect?: (option: ComboboxOption) => void;
  /** Whether the list is open, controlled. */
  open?: boolean;
  /** Whether the list starts open, uncontrolled (no `open`). */
  defaultOpen?: boolean;
  /** Receives every open and close. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Which suggestions match the text. Default: the option's text contains
   * it, ignoring case. `false` shows `options` as given, for suggestions a
   * server already filtered.
   */
  filter?: ((option: ComboboxOption, query: string) => boolean) | false;
  /** Suggestions are on their way (a server search): a spinner row in the list. */
  loading?: boolean;
  /** Shown in the list when the text matches nothing. Leave it out and the list closes. */
  emptyState?: ReactNode;
  /** How many suggestions show at most. Defaults to 6, so the list stays above the keyboard. */
  maxOptions?: number;
  labels?: ComboboxLabels;
}

const DEFAULT_LABELS: Required<ComboboxLabels> = { loading: "Loading…" };

const optionText = (option: ComboboxOption) =>
  typeof option.label === "string" ? option.label : option.value;

const containsQuery = (option: ComboboxOption, query: string) =>
  optionText(option).toLowerCase().includes(query.trim().toLowerCase());

/**
 * Core's `Combobox`: a text field with suggestions, such as a city, a tag or
 * a client's name. Unlike `Select`, any text is a value, and a suggestion
 * only fills it in. On a phone the suggestions sit in the flow right under
 * the field, above the keyboard, rather than in a floating panel.
 */
export const Combobox: RefComponent<ComboboxProps, TextInputRef> = forwardRef<
  TextInputRef,
  ComboboxProps
>(function Combobox(
  {
    options,
    value,
    defaultValue = "",
    onValueChange,
    onOptionSelect,
    open,
    defaultOpen = false,
    onOpenChange,
    filter,
    loading = false,
    emptyState,
    maxOptions = 6,
    labels,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const theme = useTheme();
  const names = useLabels("combobox", DEFAULT_LABELS, labels);
  const [text, setText] = useControlledValue(value, defaultValue, onValueChange);
  const [isOpen, setIsOpen] = useControlledValue(open, defaultOpen, onOpenChange);
  // A tap on a suggestion blurs the field first: closing waits a moment so
  // the tap still lands.
  const closing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = useCallback(() => {
    if (closing.current) clearTimeout(closing.current);
    closing.current = null;
  }, []);
  useEffect(() => cancelClose, [cancelClose]);

  const matches = (
    filter === false ? options : options.filter((o) => (filter ?? containsQuery)(o, text ?? ""))
  ).slice(0, maxOptions);
  const showEmpty = Boolean(emptyState) && Boolean(text) && !loading && matches.length === 0;
  const expanded = isOpen && (matches.length > 0 || loading || showEmpty);

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return;
    cancelClose();
    setText(optionText(option));
    onOptionSelect?.(option);
    setIsOpen(false);
  };

  return (
    <Column fillWidth gap="4">
      <Input
        ref={ref}
        autoCorrect={false}
        {...rest}
        value={text ?? ""}
        accessibilityState={{ expanded }}
        onValueChange={(next) => {
          setText(next);
          if (!isOpen) setIsOpen(true);
        }}
        onFocus={(event) => {
          cancelClose();
          setIsOpen(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          cancelClose();
          closing.current = setTimeout(() => setIsOpen(false), 150);
        }}
      />
      {expanded && (
        <Column
          fillWidth
          padding="4"
          gap="2"
          radius="l"
          border="neutral-medium"
          background="surface"
          testID="combobox-list"
        >
          {matches.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!option.disabled }}
              disabled={option.disabled}
              onPress={() => pick(option)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: theme.space("12"),
                minHeight: theme.px("touch-target") || 44,
                paddingHorizontal: theme.space("12"),
                paddingVertical: theme.space("8"),
                borderRadius: theme.radius("m"),
                opacity: option.disabled ? 0.5 : 1,
                backgroundColor: pressed ? theme.color("neutral-alpha-weak") : "transparent",
              })}
            >
              {option.prefix}
              <Column flex={1} gap="2">
                <Text
                  textVariant="label-default-m"
                  onBackground={option.danger ? "danger-medium" : "neutral-strong"}
                  truncate
                >
                  {option.label ?? option.value}
                </Text>
                {option.description != null && (
                  <Text textVariant="body-default-xs" onBackground="neutral-weak" truncate>
                    {option.description}
                  </Text>
                )}
              </Column>
              {option.suffix}
            </Pressable>
          ))}
          {loading && (
            <Row gap="8" vertical="center" padding="12" accessibilityLabel={names.loading}>
              <Spinner size="s" />
              <Text textVariant="label-default-s" onBackground="neutral-weak">
                {names.loading}
              </Text>
            </Row>
          )}
          {showEmpty && (
            <Column padding="12">
              {typeof emptyState === "string" ? (
                <Text textVariant="label-default-s" onBackground="neutral-weak">
                  {emptyState}
                </Text>
              ) : (
                emptyState
              )}
            </Column>
          )}
        </Column>
      )}
    </Column>
  );
});

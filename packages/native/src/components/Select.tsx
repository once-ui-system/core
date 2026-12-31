import { type ReactNode, useState } from "react";
import { Pressable, View, type ViewStyle } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import type { TShirtSizes } from "../types";
import {
  ControlFillContext,
  ControlRadiusContext,
  useControlFill,
  useControlLabel,
} from "./ControlContext";
import { Dialog } from "./Dialog";
import { Column, Row } from "./Flex";
import { FormCellContext } from "./FormContext";
import { Icon } from "./Icon";
import { Input } from "./Input";
import { Text } from "./Text";
import { useControlledValue } from "./useControllable";

export interface OptionProps {
  value: string;
  label?: ReactNode;
  description?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  danger?: boolean;
  onPress?: (value: string) => void;
  /** Core's name for `onPress`; both work. */
  onClick?: (value: string) => void;
  /** Finds the option in end-to-end tests. */
  testID?: string;
}

/** Core's `Option`: one row of a list to pick from. */
export function Option({
  value,
  label,
  description,
  prefix,
  suffix,
  selected,
  disabled,
  danger,
  onPress,
  onClick,
  testID,
}: OptionProps) {
  const theme = useTheme();
  const handler = onPress ?? onClick;
  return (
    <Pressable
      accessibilityRole="menuitem"
      testID={testID}
      aria-selected={selected}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => handler?.(value)}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: theme.space("12"),
        minHeight: theme.px("touch-target") || 44,
        paddingHorizontal: theme.space("12"),
        paddingVertical: theme.space("8"),
        borderRadius: theme.radius("m"),
        opacity: disabled ? 0.5 : 1,
        backgroundColor: selected
          ? theme.color("neutral-alpha-weak")
          : pressed
            ? theme.color("neutral-alpha-weak")
            : "transparent",
      })}
    >
      {prefix}
      <Column flex={1} gap="2">
        <Text
          textVariant="label-default-m"
          onBackground={danger ? "danger-medium" : "neutral-strong"}
          truncate
        >
          {label ?? value}
        </Text>
        {description && (
          <Text textVariant="body-default-xs" onBackground="neutral-weak" truncate>
            {description}
          </Text>
        )}
      </Column>
      {suffix}
      {selected && <Icon name="check" size="s" onBackground="neutral-strong" />}
    </Pressable>
  );
}

export interface SelectLabels {
  /** The search field's label. */
  search?: string;
  /** Shown when the search matches nothing, without an `emptyState`. */
  noResults?: string;
  /** Accepted for core's labels: the native field has no clear button. */
  clear?: string;
}

export interface SelectProps {
  /** Core's field id; accepted so the same JSX works, and passed on as the field's `id`. */
  id?: string;
  options: Omit<OptionProps, "selected" | "onPress" | "onClick">[];
  /** The picked option's value (an array with `multiple`), controlled. */
  value?: string | string[];
  /** The starting value of an uncontrolled Select (no `value`). */
  defaultValue?: string | string[];
  /**
   * Receives the new value after each pick, the whole array with `multiple`,
   * as core 3.0's (2.x's `onSelect`).
   */
  onValueChange?: (value: string | string[]) => void;
  /** Whether the sheet of options is open, controlled. */
  open?: boolean;
  /** Whether it starts open, uncontrolled (no `open`). */
  defaultOpen?: boolean;
  /** Receives every open and close the Select makes. */
  onOpenChange?: (open: boolean) => void;
  label?: string;
  placeholder?: string;
  multiple?: boolean;
  searchable?: boolean;
  emptyState?: ReactNode;
  size?: TShirtSizes;
  error?: boolean;
  errorMessage?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  /** The search field's words, as in core. */
  labels?: SelectLabels;
  /** The spoken name and the sheet's title without a `label`, as a `Field` passes it. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: ViewStyle;
  /**
   * Finds the field a test taps in end-to-end tests. In the open sheet, each
   * option gets `${testID}-${value}`, the sheet `${testID}-sheet` and the
   * search field `${testID}-search`.
   */
  testID?: string;
}

const DEFAULT_LABELS: Required<SelectLabels> = {
  search: "Search",
  noResults: "No results",
  clear: "Clear",
};

/** Core's `Select`: an `Input`-styled field that opens its options in a bottom sheet. */
export function Select({
  id,
  options,
  value,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label,
  placeholder,
  multiple = false,
  searchable = false,
  emptyState,
  size,
  error,
  errorMessage,
  description,
  disabled,
  labels,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: SelectProps) {
  const names = useLabels("select", DEFAULT_LABELS, labels);
  const settingLabel = useControlLabel();
  const fill = useControlFill();
  const [open, setOpen] = useControlledValue(openProp, defaultOpen, onOpenChange);
  const [current, setCurrent] = useControlledValue(value, defaultValue, (v) => {
    if (v !== undefined) onValueChange?.(v);
  });
  const [query, setQuery] = useState("");
  const chosen = Array.isArray(current) ? current : current ? [current] : [];
  const shown = chosen
    .map((v) => options.find((o) => o.value === v))
    .map((o) => (typeof o?.label === "string" ? o.label : o?.value))
    .filter(Boolean)
    .join(", ");
  const visible = searchable
    ? options.filter((o) =>
        `${typeof o.label === "string" ? o.label : ""} ${o.value}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
    : options;

  const pick = (v: string) => {
    if (multiple) {
      setCurrent(chosen.includes(v) ? chosen.filter((c) => c !== v) : [...chosen, v]);
    } else {
      setCurrent(v);
      setOpen(false);
    }
  };

  return (
    <View style={[fill && { flexGrow: 1, flexShrink: 1, minWidth: 0 }, style]}>
      <Pressable
        accessibilityRole="combobox"
        testID={testID}
        accessibilityLabel={label ?? accessibilityLabel ?? settingLabel}
        accessibilityHint={accessibilityHint}
        // The field below is hidden from screen readers, so the choice is read from here.
        accessibilityValue={{ text: shown || placeholder }}
        aria-expanded={open}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => setOpen(true)}
      >
        <View pointerEvents="none">
          <Input
            id={id}
            label={label}
            placeholder={placeholder}
            value={shown}
            size={size}
            error={error}
            errorMessage={errorMessage}
            description={description}
            disabled={disabled}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            suffix={<Icon name="chevronDown" size="s" onBackground="neutral-medium" />}
          />
        </View>
      </Pressable>
      {/* The sheet's search box is not the form's field: it keeps its own corners. */}
      <FormCellContext.Provider value={null}>
        {/* The sheet is not part of the row: its search field keeps its own shape. */}
        <ControlRadiusContext.Provider value={undefined}>
          <ControlFillContext.Provider value={false}>
            <Dialog
              open={open}
              onClose={() => {
                setOpen(false);
                setQuery("");
              }}
              title={label ?? accessibilityLabel ?? settingLabel}
              testID={testID && `${testID}-sheet`}
            >
              <Column gap="4">
                {searchable && (
                  <Row paddingBottom="8">
                    <Input
                      label={names.search}
                      value={query}
                      onChangeText={setQuery}
                      size="s"
                      prefix={<Icon name="search" size="s" onBackground="neutral-weak" />}
                      testID={testID && `${testID}-search`}
                    />
                  </Row>
                )}
                {visible.length === 0 ? (
                  <Text
                    textVariant="body-default-s"
                    onBackground="neutral-weak"
                    paddingX="12"
                    paddingY="8"
                  >
                    {emptyState === undefined ? names.noResults : emptyState}
                  </Text>
                ) : (
                  visible.map((o) => (
                    <Option
                      key={o.value}
                      {...o}
                      selected={chosen.includes(o.value)}
                      onPress={pick}
                      testID={o.testID ?? (testID && `${testID}-${o.value}`)}
                    />
                  ))
                )}
              </Column>
            </Dialog>
          </ControlFillContext.Provider>
        </ControlRadiusContext.Provider>
      </FormCellContext.Provider>
    </View>
  );
}

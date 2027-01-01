import { type ReactNode, useEffect, useRef, useState } from "react";
import { TextInput } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import type { TextVariant } from "../types";
import { DropdownWrapper } from "./DropdownWrapper";
import { Column } from "./Flex";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import type { TextInputRef } from "./refs";
import { Option } from "./Select";
import { useControlledValue } from "./useControllable";

// The "…" menu and the name field of NavItem and NavGroup, as core's
// internal/RowMenu and internal/RenameField. Not exported.

/** The words of a row's "…" button, its Rename option and its name field, as core's `rowActions` labels. */
export interface RowActionLabels {
  /** The "…" button's name. */
  menu: (row?: string) => string;
  /** The option that starts renaming. */
  rename: string;
  /** The name field's name. */
  field: (row?: string) => string;
}

const DEFAULT_ROW_ACTION_LABELS: RowActionLabels = {
  menu: (row) => (row ? `More actions for ${row}` : "More actions"),
  rename: "Rename",
  field: (row) => (row ? `Rename ${row}` : "Rename"),
};

/** What a row takes to have a menu and a name people can edit. */
export interface RowActionProps {
  /** The row's own actions, as `Option`s: a "…" button at its end opens them. */
  menu?: ReactNode;
  /**
   * Lets people rename the row in place, from Rename in its menu. The
   * keyboard's done key and tapping away save. Called with the new name,
   * trimmed; an empty or unchanged one is not reported.
   */
  onRename?: (name: string) => void;
  /** The name the field starts from, for a `label` that is not plain text. */
  renameValue?: string;
  /** Whether the name is being edited, when the host owns it: a new chat that opens ready to name. */
  renaming?: boolean;
  /** Called as editing starts and ends. */
  onRenamingChange?: (renaming: boolean) => void;
}

const hasMenu = (menu: ReactNode) => menu !== undefined && menu !== null && menu !== false;

/** Time for the menu's `Modal` to fade out: a field focused under one loses its keyboard. */
const MENU_CLOSES = 350;

/** The menu and edit state of one row. */
export function useRowActions(
  { menu, onRename, renameValue, renaming: value, onRenamingChange }: RowActionProps,
  label: ReactNode,
  ownLabels?: Partial<RowActionLabels>,
) {
  const labels = useLabels("rowActions", DEFAULT_ROW_ACTION_LABELS, ownLabels);
  const [state, setRenaming] = useControlledValue(value, false, onRenamingChange);
  const [menuOpen, setMenuOpen] = useState(false);
  const fromMenu = useRef(false);
  const name = renameValue ?? (typeof label === "string" ? label : undefined);
  return {
    name,
    labels,
    menu,
    menuOpen,
    setMenuOpen,
    hasActions: hasMenu(menu) || onRename !== undefined,
    renaming: state && onRename !== undefined,
    fromMenu,
    start: onRename
      ? () => {
          fromMenu.current = true;
          setRenaming(true);
        }
      : undefined,
    done: (next: string | null) => {
      fromMenu.current = false;
      if (next !== null) onRename?.(next);
      setRenaming(false);
    },
  };
}

type RowActions = ReturnType<typeof useRowActions>;

/** The "…" button and its menu: Rename first, then the app's own options. */
export function RowMenu({ row }: { row: RowActions }) {
  return (
    <DropdownWrapper
      open={row.menuOpen}
      onOpenChange={row.setMenuOpen}
      placement="bottom-end"
      minWidth={160}
      style={{ alignSelf: "center" }}
      trigger={
        <IconButton
          icon="moreHorizontal"
          variant="ghost"
          size="s"
          aria-label={row.labels.menu(row.name)}
        />
      }
      dropdown={
        <Column padding="4" gap="2">
          {row.start && (
            <Option
              value="rename"
              label={row.labels.rename}
              prefix={<Icon name="edit" size="xs" onBackground="neutral-weak" />}
              onPress={row.start}
            />
          )}
          {row.menu}
        </Column>
      }
    />
  );
}

/** A row's name as a text field, all of it selected. */
export function RenameField({ row, textVariant }: { row: RowActions; textVariant: TextVariant }) {
  const theme = useTheme();
  const input = useRef<TextInputRef | null>(null);
  const value = row.name ?? "";
  const [text, setText] = useState(value);
  const over = useRef(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: focuses once, as the field opens
  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), row.fromMenu.current ? MENU_CLOSES : 0);
    return () => clearTimeout(timer);
  }, []);

  // Done and the blur that follows it are one edit.
  const finish = (save: boolean) => {
    if (over.current) return;
    over.current = true;
    const next = text.trim();
    row.done(save && next && next !== value ? next : null);
  };

  return (
    <TextInput
      ref={input}
      accessibilityLabel={row.labels.field(value)}
      value={text}
      onChangeText={setText}
      selectTextOnFocus
      autoCorrect={false}
      returnKeyType="done"
      onSubmitEditing={() => finish(true)}
      onBlur={() => finish(true)}
      onKeyPress={(event) => {
        if (event.nativeEvent.key === "Escape") finish(false);
      }}
      style={[
        theme.text(textVariant),
        {
          flex: 1,
          minWidth: 0,
          height: theme.space("24"),
          // The row keeps its height, and the text its place, while it is edited.
          marginVertical: -theme.space("4"),
          marginHorizontal: -theme.space("4"),
          paddingVertical: 0,
          paddingHorizontal: theme.space("4"),
          borderRadius: theme.radius("s"),
          borderWidth: 1,
          borderColor: theme.color("brand-border-strong"),
          backgroundColor: theme.color("page-background"),
          color: theme.color("neutral-on-background-strong"),
          // A line height of its own moves a single line off centre on iOS.
          lineHeight: undefined,
          outlineWidth: 0,
          outlineStyle: "solid",
        },
      ]}
    />
  );
}

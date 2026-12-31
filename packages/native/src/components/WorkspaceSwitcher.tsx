import { cloneElement, isValidElement, type ReactNode, useState } from "react";
import { Pressable, ScrollView } from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Avatar } from "./Avatar";
import { Button, buttonColors } from "./Button";
import { Drawer } from "./Drawer";
import { Column, Row } from "./Flex";
import { Icon } from "./Icon";
import { Input } from "./Input";
import { Skeleton } from "./Skeleton";
import { Text } from "./Text";
import { useControlledValue } from "./useControllable";

/** One workspace, organization, venue or site the person can switch to. */
export interface WorkspaceSwitcherItem {
  /** What `onValueChange` hears: a slug or an id. */
  value: string;
  /** Its name. Wraps in the list; the trigger cuts it short. */
  label: string;
  /** A second line: the person's role in it, a plan, "Personal". */
  description?: ReactNode;
  /** A logo URI. Without one, the avatar shows the name's first letter. */
  src?: string;
  /** Replaces the avatar altogether: a brand mark the app draws itself. */
  prefix?: ReactNode;
  /** The `id` of the group in `groups` it is listed under. */
  group?: string;
  /** Other words the search matches besides the name: a slug, a domain. */
  keywords?: string[];
  disabled?: boolean;
}

/** A heading in the list. Items name it by `id`; groups show in this order. */
export interface WorkspaceSwitcherGroup {
  id: string;
  label: string;
}

export interface WorkspaceSwitcherLabels {
  /** The sheet's title and the heading of an ungrouped list. Default "Workspaces". */
  title?: string;
  /** The heading over the current item. Default "Current". */
  current?: string;
  /** The search field's placeholder. Default "Search". */
  search?: string;
  /** When the search matches nothing. Default "No matches". */
  noMatch?: string;
  /** When there are no items. Default "None yet". */
  empty?: string;
  /** While `loading` with no items. Default "Loading". */
  loading?: string;
  /** The trigger with nothing current. Default "Choose a workspace". */
  pick?: string;
  /** The create button. Default "New workspace". */
  create?: string;
}

export interface WorkspaceSwitcherProps {
  items: WorkspaceSwitcherItem[];
  /** The current item's `value`. */
  value?: string;
  defaultValue?: string;
  /** A different item was picked. Route to it here. */
  onValueChange?: (value: string) => void;
  /** Headings to group the list under, in order. Items without a known `group` come last, under no heading. */
  groups?: WorkspaceSwitcherGroup[];
  /** The current item on top, under its own heading. Default true. */
  pinCurrent?: boolean;
  /** Each heading shows how many items it holds. Default true. */
  counts?: boolean;
  /** A search field shows above the list once there are more items than this. Default 6; `false` never. */
  searchAbove?: number | false;
  /** The list is still loading: the trigger and the list show placeholders. */
  loading?: boolean;
  /** Shows a create button at the foot of the sheet, which closes it and calls this. */
  onCreate?: () => void;
  /** More at the foot of the sheet, under the create button: a link to settings. */
  footer?: ReactNode;
  /**
   * Replaces the default trigger (the current item's avatar and name, with a
   * chevron). It is given `onClick`, so it has to take one: a Button or an
   * IconButton does.
   */
  trigger?: ReactNode;
  /** The default trigger's height: `"m"` (40, the default) or `"s"` (32), to sit with a compact Nav. */
  size?: "s" | "m";
  /**
   * Only the current item's avatar as the trigger, for a header that has no
   * room for the name (core shows this inside a Sidebar folded to its rail).
   */
  iconOnly?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Its words, for another language. */
  labels?: WorkspaceSwitcherLabels;
}

const DEFAULT_LABELS: Required<WorkspaceSwitcherLabels> = {
  title: "Workspaces",
  current: "Current",
  search: "Search",
  noMatch: "No matches",
  empty: "None yet",
  loading: "Loading",
  pick: "Choose a workspace",
  create: "New workspace",
};

const initial = (label: string) => (label.trim().charAt(0) || "?").toUpperCase();

/** The item's mark. Decorative: the name beside it says who it is. */
const mark = (item: WorkspaceSwitcherItem, size: "xs" | "s" = "s") =>
  item.prefix ??
  (item.src ? (
    <Avatar size={size} src={item.src} />
  ) : (
    <Avatar size={size} value={initial(item.label)} />
  ));

/**
 * Core's `WorkspaceSwitcher`: switches between the workspaces,
 * organizations, venues or sites a person belongs to. The trigger shows the
 * current one; the list opens as a sheet from the bottom of the screen, near
 * the thumb and as wide as the screen, as core does on a phone. It pins the
 * current item on top, groups the rest under headings with counts, searches
 * once it is long, and ends with a create button.
 */
export function WorkspaceSwitcher({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  groups,
  pinCurrent = true,
  counts = true,
  searchAbove = 6,
  loading = false,
  onCreate,
  footer,
  trigger: triggerProp,
  size = "m",
  iconOnly = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  labels: labelsProp,
}: WorkspaceSwitcherProps) {
  const theme = useTheme();
  const labels = useLabels("workspaceSwitcher", DEFAULT_LABELS, labelsProp);
  const [value, setValue] = useControlledValue<string | undefined>(
    valueProp,
    defaultValue,
    (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  );
  const [open, setOpenState] = useControlledValue(openProp, defaultOpen, onOpenChange);
  const [query, setQuery] = useState("");

  const setOpen = (next: boolean) => {
    setOpenState(next);
    if (!next) setQuery("");
  };

  const pick = (next: string) => {
    setOpen(false);
    if (next !== value) setValue(next);
  };

  const current = items.find((item) => item.value === value) ?? null;
  const needle = query.trim().toLocaleLowerCase();
  const matches = (item: WorkspaceSwitcherItem) =>
    !needle ||
    item.label.toLocaleLowerCase().includes(needle) ||
    (item.keywords ?? []).some((word) => word.toLocaleLowerCase().includes(needle));

  const rest = items.filter((item) => (!pinCurrent || item !== current) && matches(item));
  const known = new Set((groups ?? []).map((group) => group.id));
  const sections: { key: string; label?: string; items: WorkspaceSwitcherItem[] }[] = [];
  if (pinCurrent && current && matches(current)) {
    sections.push({ key: "current", label: labels.current, items: [current] });
  }
  for (const group of groups ?? []) {
    sections.push({
      key: `group-${group.id}`,
      label: group.label,
      items: rest.filter((item) => item.group === group.id),
    });
  }
  const loose = rest.filter((item) => !item.group || !known.has(item.group));
  sections.push({ key: "rest", label: groups?.length ? undefined : labels.title, items: loose });
  const shown = sections.filter((section) => section.items.length > 0);
  const searchable = searchAbove !== false && items.length > searchAbove;

  const row = (item: WorkspaceSwitcherItem) => {
    const selected = item.value === value;
    return (
      <Pressable
        key={item.value}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled: !!item.disabled }}
        accessibilityLabel={item.label}
        disabled={item.disabled}
        testID={`workspace-${item.value}`}
        onPress={() => pick(item.value)}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: theme.space("12"),
          minHeight: theme.px("touch-target") || 44,
          paddingHorizontal: theme.space("12"),
          paddingVertical: theme.space("8"),
          borderRadius: theme.radius("m"),
          opacity: item.disabled ? 0.5 : 1,
          backgroundColor: selected || pressed ? theme.color("neutral-alpha-weak") : "transparent",
        })}
      >
        {mark(item)}
        <Column flex={1} gap="2">
          {/* The whole name, wrapped: the sheet is as wide as the screen. */}
          <Text textVariant="label-strong-m" onBackground="neutral-strong">
            {item.label}
          </Text>
          {item.description != null && (
            <Text textVariant="label-default-xs" onBackground="neutral-weak">
              {item.description}
            </Text>
          )}
        </Column>
        {selected && <Icon name="check" size="xs" onBackground="neutral-weak" />}
      </Pressable>
    );
  };

  const note = (text: string) => (
    <Column padding="12">
      <Text textVariant="label-default-s" onBackground="neutral-weak">
        {text}
      </Text>
    </Column>
  );

  const foot =
    onCreate || footer ? (
      <Column fillWidth gap="4">
        {onCreate && (
          <Button
            fillWidth
            prefixIcon="plus"
            size="m"
            variant="secondary"
            onClick={() => {
              setOpen(false);
              onCreate();
            }}
          >
            {labels.create}
          </Button>
        )}
        {footer}
      </Column>
    ) : undefined;

  const name = current?.label ?? labels.pick;
  const pending = loading && !current;
  const avatar = size === "s" ? "xs" : "s";
  const currentMark = pending ? (
    <Skeleton shape="circle" size={avatar} />
  ) : current ? (
    mark(current, avatar)
  ) : (
    <Avatar size={avatar} icon="plus" empty />
  );

  const height = theme.space(size === "s" ? "32" : "40");
  // Core's secondary Button, drawn here: a native Button's content is a line
  // of text, and this one holds the mark beside the name.
  const defaultTrigger = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pending ? labels.loading : name}
      accessibilityState={{ expanded: open }}
      testID="workspace-switcher-trigger"
      onPress={() => setOpen(true)}
      style={({ pressed }) => {
        const colors = buttonColors(theme, iconOnly ? "tertiary" : "secondary", pressed);
        return {
          flexDirection: "row",
          alignItems: "center",
          gap: theme.space(size === "s" ? "8" : "12"),
          height,
          ...(iconOnly ? { width: height, justifyContent: "center" } : { alignSelf: "stretch" }),
          paddingHorizontal: iconOnly ? 0 : theme.space(size === "s" ? "8" : "12"),
          borderRadius: theme.radius("m"),
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderWidth: colors.borderWidth,
        };
      }}
    >
      {currentMark}
      {!iconOnly && (
        <>
          {/* Placeholders the size of the mark and name while the list loads,
              so nothing around the switcher moves. */}
          <Row flex={1}>
            {pending ? (
              <Skeleton shape="line" size="s" width={112} />
            ) : (
              <Text textVariant="label-strong-s" onBackground="neutral-strong" truncate>
                {name}
              </Text>
            )}
          </Row>
          <Icon name="chevronDown" size="xs" onBackground="neutral-weak" />
        </>
      )}
    </Pressable>
  );

  const trigger = triggerProp ?? defaultTrigger;
  const opener = !triggerProp
    ? trigger
    : isValidElement<{ onClick?: () => void }>(trigger)
      ? cloneElement(trigger, {
          onClick: () => {
            trigger.props.onClick?.();
            setOpen(true);
          },
          accessibilityState: { expanded: open },
        } as Record<string, unknown>)
      : trigger;

  return (
    <>
      {opener}
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side="bottom"
        size="l"
        title={labels.title}
        footer={foot}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <Column fillWidth gap="2">
            {searchable && (
              <Column fillWidth paddingBottom="8">
                <Input
                  size="s"
                  placeholder={labels.search}
                  accessibilityLabel={labels.search}
                  prefix={<Icon name="search" size="xs" onBackground="neutral-weak" />}
                  value={query}
                  onValueChange={setQuery}
                  autoCorrect={false}
                  autoCapitalize="none"
                />
              </Column>
            )}
            {items.length === 0 &&
              (loading ? (
                <Column fillWidth gap="8" padding="12" accessibilityLabel={labels.loading}>
                  <Skeleton shape="line" size="s" width={192} />
                  <Skeleton shape="line" size="s" width={144} />
                </Column>
              ) : (
                note(labels.empty)
              ))}
            {items.length > 0 && shown.length === 0 && note(labels.noMatch)}
            {shown.map((section, index) => (
              <Column key={section.key} fillWidth gap="2">
                {section.label && (
                  <Column paddingX="12" paddingTop={index === 0 ? "4" : "16"} paddingBottom="4">
                    <Text
                      textVariant="label-default-xs"
                      onBackground="neutral-weak"
                      accessibilityRole="header"
                    >
                      {counts ? `${section.label} · ${section.items.length}` : section.label}
                    </Text>
                  </Column>
                )}
                {section.items.map(row)}
              </Column>
            ))}
          </Column>
        </ScrollView>
      </Drawer>
    </>
  );
}

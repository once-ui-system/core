import { type ReactNode, useMemo, useState } from "react";
import { FlatList, Pressable } from "react-native";
import { EMOJI } from "../data/emoji";
import { useTheme } from "../theme/ThemeProvider";
import { Dialog } from "./Dialog";
import { chainPress } from "./DropdownWrapper";
import { Column, type FlexProps } from "./Flex";
import { Icon, type IconName } from "./Icon";
import { Input } from "./Input";
import { SegmentedControl } from "./SegmentedControl";
import { Text } from "./Text";
import { useControlledValue } from "./useControllable";

export type EmojiCategory = keyof typeof EMOJI;

export interface EmojiPickerLabels {
  /** The sheet's title, with a `trigger`. */
  title: string;
  search: string;
  /** Shown when a search finds nothing. */
  empty: string;
  /** What screen readers call each tab. */
  categories: Record<EmojiCategory, string>;
}

const LABELS: EmojiPickerLabels = {
  title: "Emoji",
  search: "Search emojis",
  empty: "No results found",
  categories: {
    smileys: "Smileys and people",
    animals: "Animals",
    food: "Food",
    activities: "Activities",
    travel: "Travel",
    objects: "Objects",
    symbols: "Symbols",
    flags: "Flags",
  },
};

const ICONS: Record<EmojiCategory, IconName> = {
  smileys: "smiley",
  animals: "paw",
  food: "food",
  activities: "ball",
  travel: "world",
  objects: "gift",
  symbols: "symbol",
  flags: "flag",
};
const CATEGORIES = Object.keys(EMOJI) as EmojiCategory[];

interface EmojiItem {
  char: string;
  name: string;
  /** Its name, short names and tags, in lower case. */
  words: string;
}

const parsed: Partial<Record<EmojiCategory, EmojiItem[]>> = {};
/** A tab's emoji, unpacked the first time they are needed. */
function emojiIn(category: EmojiCategory): EmojiItem[] {
  parsed[category] ??= EMOJI[category]
    .trim()
    .split("\n")
    .map((line) => {
      const [char, name] = line.split("|");
      return { char, name, words: line.toLowerCase() };
    });
  return parsed[category];
}

export interface EmojiPickerProps extends Omit<FlexProps, "children" | "direction"> {
  onSelect: (emoji: string) => void;
  /** Opens the picker in a sheet from this element. Without one it renders inline. */
  trigger?: ReactNode;
  /** With `trigger`: whether the sheet is open. Leave unset and it opens and closes itself. */
  open?: boolean;
  /** With `trigger`: open on first render, uncontrolled. */
  defaultOpen?: boolean;
  /** With `trigger`: called with the next open state. */
  onOpenChange?: (open: boolean) => void;
  /** With `trigger`: close once an emoji is picked. On by default. */
  closeAfterClick?: boolean;
  /** Emoji in a row. */
  columns?: number;
  /** The words, for another language. */
  labels?: Partial<EmojiPickerLabels>;
}

type EmojiGridProps = Pick<EmojiPickerProps, "onSelect"> &
  Omit<FlexProps, "children" | "direction"> & { columns: number; labels: EmojiPickerLabels };

function EmojiGrid({ onSelect, columns, labels, ...flex }: EmojiGridProps) {
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<EmojiCategory>("smileys");
  const wanted = query.trim().toLowerCase();
  const items = useMemo(
    () =>
      wanted
        ? CATEGORIES.flatMap(emojiIn).filter((item) => item.words.includes(wanted))
        : emojiIn(category),
    [wanted, category],
  );
  const height = theme.space("48");

  return (
    <Column gap="12" height="24rem" {...flex} style={[{ flexShrink: 1 }, flex.style]}>
      <Input
        size="s"
        type="search"
        placeholder={labels.search}
        aria-label={labels.search}
        autoCorrect={false}
        value={query}
        onValueChange={setQuery}
        prefix={<Icon name="search" size="s" onBackground="neutral-weak" />}
      />
      <FlatList
        // A new list for a new tab, so it starts at the top; `numColumns` cannot change in place.
        key={`${wanted ? "search" : category}-${columns}`}
        data={items}
        numColumns={columns}
        keyExtractor={(item) => item.char}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={8}
        style={{ flex: 1 }}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.name}
            onPress={() => onSelect(item.char)}
            style={({ pressed }) => ({
              width: `${100 / columns}%`,
              height,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: theme.radius("m"),
              backgroundColor: pressed ? theme.color("neutral-alpha-weak") : undefined,
            })}
          >
            <Text textVariant="heading-default-xl" allowFontScaling={false}>
              {item.char}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Column center paddingY="32">
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              {labels.empty}
            </Text>
          </Column>
        }
      />
      {!wanted && (
        <SegmentedControl
          value={category}
          onValueChange={(value) => setCategory(value as EmojiCategory)}
          buttons={CATEGORIES.map((value) => ({
            value,
            prefixIcon: ICONS[value],
            "aria-label": labels.categories[value],
          }))}
        />
      )}
    </Column>
  );
}

/**
 * Core's `EmojiPicker`: search and pick an emoji. Inline by default; with a
 * `trigger` it opens in a sheet from that element, and closes after a pick.
 */
export function EmojiPicker({
  onSelect,
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  closeAfterClick = true,
  columns = 8,
  labels: labelsProp,
  ...flex
}: EmojiPickerProps) {
  const [open, setOpen] = useControlledValue<boolean>(openProp, defaultOpen, onOpenChange);
  const labels = {
    ...LABELS,
    ...labelsProp,
    categories: { ...LABELS.categories, ...labelsProp?.categories },
  };

  if (trigger === undefined) {
    return <EmojiGrid {...flex} onSelect={onSelect} columns={columns} labels={labels} />;
  }
  const show = () => setOpen(true);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPress={show}
        style={{ alignSelf: "flex-start" }}
      >
        {chainPress(trigger, "onPress", show)}
      </Pressable>
      <Dialog open={open} onClose={() => setOpen(false)} title={labels.title} scrollable={false}>
        <EmojiGrid
          {...flex}
          columns={columns}
          labels={labels}
          onSelect={(emoji) => {
            onSelect(emoji);
            if (closeAfterClick) setOpen(false);
          }}
        />
      </Dialog>
    </>
  );
}

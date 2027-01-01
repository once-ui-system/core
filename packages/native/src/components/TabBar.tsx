import { type ReactNode, useEffect, useState } from "react";
import { Pressable, type PressableProps, View, type ViewStyle } from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { pressHandler } from "./Button";
import { Dialog } from "./Dialog";
import { Column, Row } from "./Flex";
import { Grid, type GridSize } from "./Grid";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";
import { useToastContext } from "./Toast";

export type TabBarBreakpoint = "xs" | "s" | "m" | "l";

export interface TabBarProps {
  /** What the bar navigates, for a screen reader: "Main". */
  "aria-label": string;
  /**
   * Shown at and below this breakpoint's width, hidden above it. Default
   * `false`: shown at every width, since a phone app has no Sidebar to take over.
   */
  showBelow?: TabBarBreakpoint | false;
  /** Two to five TabBarItems; a TabBarMore as the last one. */
  children: ReactNode;
  testID?: string;
  style?: ViewStyle;
}

/**
 * Core's `TabBar`: the phone's navigation, a bar along the bottom edge with
 * the few places people go most. Put it last in the screen's column, under the
 * scrolling content: it sits on the page background behind a hairline and
 * keeps clear of the home indicator. Under a `ToastProvider`, toasts stack
 * above it.
 */
export function TabBar({ showBelow = false, children, style, ...rest }: TabBarProps) {
  const theme = useTheme();
  const toasts = useToastContext();
  const setBottomOffset = toasts?.setBottomOffset;
  const shown = !showBelow || theme.width <= theme.breakpoints[showBelow];
  useEffect(() => {
    if (!shown || !setBottomOffset) return;
    return () => setBottomOffset(0);
  }, [shown, setBottomOffset]);
  if (!shown) return null;
  return (
    <View
      role="tablist"
      onLayout={(event) => setBottomOffset?.(event.nativeEvent.layout.height)}
      {...rest}
      style={[
        {
          flexDirection: "row",
          gap: theme.space("4"),
          paddingTop: theme.space("4"),
          paddingHorizontal: theme.space("8") + Math.max(theme.insets.left, theme.insets.right),
          paddingBottom: Math.max(theme.space("8"), theme.insets.bottom),
          backgroundColor: theme.color("page-background"),
          borderTopWidth: 1,
          borderTopColor: theme.color("neutral-alpha-medium"),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** A count on an icon (0 hides it, more than 9 prints 9+), or `true` for a dot. */
function IconBadge({ badge }: { badge?: number | boolean }) {
  const theme = useTheme();
  const fill = { backgroundColor: theme.color("brand-solid-strong") };
  if (badge === true) {
    return (
      <Row
        position="absolute"
        width="8"
        height="8"
        radius="full"
        aria-hidden
        style={{ ...fill, top: -2, right: -4 }}
      />
    );
  }
  if (typeof badge !== "number" || badge <= 0) return null;
  return (
    <Row
      position="absolute"
      minWidth="16"
      height="16"
      paddingX="4"
      radius="full"
      horizontal="center"
      vertical="center"
      aria-hidden
      style={{ ...fill, top: -6, left: 12 }}
    >
      <Text textVariant="label-default-xs" onSolid="brand-strong">
        {badge > 9 ? "9+" : String(badge)}
      </Text>
    </Row>
  );
}

export interface TabBarItemProps extends Omit<PressableProps, "children" | "style"> {
  icon: IconName;
  /** Short: one word fits best; a long one ends in an ellipsis. */
  label: string;
  /** The current screen. */
  selected?: boolean;
  /** A count on the icon (0 hides it, more than 9 prints 9+), or `true` for a dot. */
  badge?: number | boolean;
  /** Core's name for `onPress`; both work. */
  onClick?: () => void;
  /** Opens a URL with `Linking`, as core's `href`. */
  href?: string;
  style?: ViewStyle;
}

/** Core's `TabBarItem`: one place in a TabBar, an icon over a short label. */
export function TabBarItem({
  icon,
  label,
  selected = false,
  badge,
  onPress,
  onClick,
  href,
  style,
  ...rest
}: TabBarItemProps) {
  const theme = useTheme();
  const words = useWords("tabBar");
  const count = typeof badge === "number" ? badge : 0;
  const tone = selected ? "neutral-strong" : "neutral-weak";
  return (
    <Pressable
      role="tab"
      aria-selected={selected}
      aria-label={count > 0 ? `${label}, ${words.unread(count)}` : label}
      onPress={pressHandler(onPress, onClick, href)}
      {...rest}
      style={({ pressed }) => [
        {
          flex: 1,
          minWidth: 0,
          alignItems: "center",
          justifyContent: "center",
          gap: theme.space("4"),
          minHeight: theme.space("56"),
          paddingVertical: theme.space("8"),
          paddingHorizontal: theme.space("4"),
          borderRadius: theme.radius("l"),
          backgroundColor: selected
            ? theme.color("neutral-alpha-weak")
            : pressed
              ? theme.color("neutral-alpha-weak")
              : "transparent",
        } satisfies ViewStyle,
        style,
      ]}
    >
      <View>
        <Icon name={icon} size="s" onBackground={tone} />
        <IconBadge badge={badge} />
      </View>
      <Text
        textVariant={`label-${selected ? "strong" : "default"}-xs`}
        onBackground={tone}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** One place on a TabBarMore sheet. */
export interface TabBarMorePlace {
  icon: IconName;
  label: string;
  /** Called when its tile is tapped, after the sheet closes. */
  onPress?: () => void;
  /** Opens a URL with `Linking` instead. */
  href?: string;
  /** The current screen. Marks the tile, and the More item too. */
  selected?: boolean;
  /** As on TabBarItem: a count, or `true` for a dot. */
  badge?: number | boolean;
}

export interface TabBarMoreProps
  extends Omit<TabBarItemProps, "icon" | "label" | "onPress" | "onClick" | "href"> {
  /** The places that did not fit in the bar, as a grid of tiles. */
  places: readonly TabBarMorePlace[];
  /** The word under the icon; More by default. */
  label?: string;
  /** Default `moreHorizontal`. */
  icon?: IconName;
  /** The sheet's heading. Defaults to `label`. */
  title?: ReactNode;
  /** Under the tiles: the workspace switcher, the account, Help. */
  footer?: ReactNode;
  /** Tiles per row. Default 3. */
  columns?: 2 | 3 | 4;
  /** Open it from outside, with `onOpenChange`. Left out, the item keeps its own state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Core's `TabBarMore`: the last item of a TabBar, opening a bottom sheet with
 * every other place as a tile and a foot slot for the workspace and account.
 * Tapping a tile closes the sheet.
 */
export function TabBarMore({
  places,
  label: labelProp,
  icon = "moreHorizontal",
  title,
  footer,
  columns = 3,
  open: openProp,
  onOpenChange,
  selected,
  badge,
  ...item
}: TabBarMoreProps) {
  const words = useWords("tabBar");
  const label = labelProp ?? words.more;
  const [ownOpen, setOwnOpen] = useState(false);
  const open = openProp ?? ownOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  };
  const inside = places.some((place) => place.selected);
  const unread = badge ?? (places.some((place) => place.badge) ? true : undefined);
  return (
    <>
      <TabBarItem
        icon={icon}
        label={label}
        selected={selected || inside || open}
        badge={unread}
        aria-haspopup="dialog"
        aria-expanded={open}
        onPress={() => setOpen(!open)}
        {...item}
      />
      <Dialog open={open} onClose={() => setOpen(false)} title={title ?? label} footer={footer}>
        <Grid columns={String(columns) as GridSize} gap="8" fillWidth>
          {places.map((place) => {
            const go = pressHandler(place.onPress, undefined, place.href);
            return (
              <Pressable
                key={place.label}
                accessibilityRole={place.href && !place.onPress ? "link" : "button"}
                aria-selected={place.selected}
                onPress={(event) => {
                  setOpen(false);
                  go?.(event);
                }}
              >
                {({ pressed }) => (
                  <Column
                    fillWidth
                    horizontal="center"
                    vertical="center"
                    gap="8"
                    paddingX="8"
                    paddingY="16"
                    radius="l"
                    background={place.selected ? "brand-alpha-weak" : "neutral-alpha-weak"}
                    border={place.selected ? "brand-alpha-medium" : "transparent"}
                    opacity={pressed ? 80 : 100}
                  >
                    <View>
                      <Icon
                        name={place.icon}
                        size="s"
                        onBackground={place.selected ? "brand-strong" : "neutral-strong"}
                      />
                      <IconBadge badge={place.badge} />
                    </View>
                    <Text
                      textVariant="label-default-s"
                      align="center"
                      onBackground={place.selected ? "brand-strong" : "neutral-strong"}
                    >
                      {place.label}
                    </Text>
                  </Column>
                )}
              </Pressable>
            );
          })}
        </Grid>
      </Dialog>
    </>
  );
}

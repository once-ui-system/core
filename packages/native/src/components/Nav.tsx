import { createContext, type ReactNode, useContext, useState } from "react";
import { Pressable, type PressableProps, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import type { SpacingToken } from "../types";
import { Accordion } from "./Accordion";
import { Column, type FlexProps, Row } from "./Flex";
import { Icon, type IconName } from "./Icon";
import { Line } from "./Line";
import {
  DEFAULT_ROW_ACTION_LABELS,
  RenameField,
  type RowActionLabels,
  type RowActionProps,
  RowMenu,
  useRowActions,
} from "./RowActions";
import { Text } from "./Text";
import { touchSlop } from "./touch";

export type NavDensity = "compact" | "normal" | "spacious";
export type NavVariant = "solid" | "subtle" | "minimal";

/** Core's sizes behind each density: row height, gaps and text size. */
const DENSITY = {
  compact: { height: "32", x: "8", gap: "2", iconGap: "8", text: "s", section: "xs", inset: "12" },
  normal: { height: "40", x: "16", gap: "4", iconGap: "12", text: "m", section: "s", inset: "24" },
  spacious: {
    height: "48",
    x: "16",
    gap: "4",
    iconGap: "12",
    text: "m",
    section: "s",
    inset: "24",
  },
} as const satisfies Record<
  NavDensity,
  {
    height: SpacingToken;
    x: SpacingToken;
    gap: SpacingToken;
    iconGap: SpacingToken;
    text: "s" | "m";
    section: "xs" | "s";
    inset: SpacingToken;
  }
>;

interface NavStyle {
  density: NavDensity;
  variant: NavVariant;
  rail: boolean;
  tabs: boolean;
  actionLabels: RowActionLabels;
}

const OUTSIDE: NavStyle = {
  density: "normal",
  variant: "solid",
  rail: true,
  tabs: false,
  actionLabels: DEFAULT_ROW_ACTION_LABELS,
};
const NavContext = createContext<NavStyle>(OUTSIDE);

/** The look the nearest Nav set, or the defaults outside one. */
export function useNavStyle() {
  const style = useContext(NavContext);
  return { ...style, inNav: style !== OUTSIDE, sizes: DENSITY[style.density] };
}

export interface NavProps extends FlexProps {
  /** How tight the rows sit: 32, 40 or 48 tall. Compact also drops the text to the small label. */
  density?: NavDensity;
  /**
   * How the current item stands out. `solid` fills it, `subtle` fills it and
   * dims the others, `minimal` marks it by weight and contrast alone.
   */
  variant?: NavVariant;
  /** The vertical line down an open NavGroup. */
  rail?: boolean;
  /**
   * The words of the rows' "…" button, Rename option and name field, for
   * another language. Core takes them from its `locale`.
   */
  actionLabels?: Partial<RowActionLabels>;
}

/**
 * Core's `Nav`. As a column (the default) it is a sidebar or a drawer's
 * list. With `direction="row"` it is the phone's bottom tab bar: the items
 * share the width, each an icon over its label, with a line along the top
 * and the home indicator's inset below. Same props as core.
 */
export function Nav({
  density = "normal",
  variant = "solid",
  rail = true,
  direction = "column",
  actionLabels,
  children,
  ...flex
}: NavProps) {
  const tabs = direction === "row" || direction === "row-reverse";
  const sizes = DENSITY[density];
  return (
    <NavContext.Provider
      value={{
        density,
        variant,
        rail,
        tabs,
        actionLabels: { ...DEFAULT_ROW_ACTION_LABELS, ...actionLabels },
      }}
    >
      {tabs ? (
        <Row
          role="tablist"
          fillWidth
          direction={direction}
          vertical="stretch"
          paddingX="8"
          paddingTop="4"
          paddingBottom="4"
          gap="4"
          background="page"
          borderTop="neutral-alpha-weak"
          safeArea={["bottom"]}
          {...flex}
        >
          {children}
        </Row>
      ) : (
        <Column role="navigation" fillWidth direction={direction} gap={sizes.gap} {...flex}>
          {children}
        </Column>
      )}
    </NavContext.Provider>
  );
}

export interface NavSectionProps extends FlexProps {
  /** The heading over the rows. */
  label?: ReactNode;
  /** A control at the end of the heading, such as an add button. */
  action?: ReactNode;
}

/** Core's `NavSection`: a titled block of rows, its heading small and dim. */
export function NavSection({ label, action, children, ...column }: NavSectionProps) {
  const { sizes } = useNavStyle();
  return (
    <Column fillWidth gap={sizes.gap} {...column}>
      {(label || action) && (
        <Row
          fillWidth
          vertical="center"
          horizontal="between"
          gap="8"
          minHeight="24"
          paddingLeft={sizes.x === "8" ? "12" : "16"}
          paddingRight="4"
          paddingTop="8"
        >
          {typeof label === "string" ? (
            <Text textVariant={`label-default-${sizes.section}`} onBackground="neutral-weak">
              {label}
            </Text>
          ) : (
            label
          )}
          {action}
        </Row>
      )}
      {children}
    </Column>
  );
}

export interface NavItemProps extends Omit<PressableProps, "children" | "style">, RowActionProps {
  label: ReactNode;
  icon?: IconName;
  /** Any node before the label, after the icon, such as an `Avatar`. Decorative; not drawn on a tab. */
  prefix?: ReactNode;
  /** The current page (or tab). */
  selected?: boolean;
  /** A pill at the end of the row, or on a tab's icon. A number is a count: 0 hides it, above 9 prints 9+. */
  badge?: number | ReactNode;
  /** A dot, for unread with no number worth showing. */
  indicator?: boolean;
  /** Any node at the end of the row, after the badge. Decorative; not drawn on a tab. */
  suffix?: ReactNode;
  disabled?: boolean;
  /** Core's name for `onPress`; both work. */
  onClick?: () => void;
  style?: ViewStyle;
}

/** A node beside the label that a screen reader skips, so the label alone names the row. */
function Decorative({ children }: { children: ReactNode }) {
  return (
    <Row vertical="center" aria-hidden importantForAccessibility="no-hide-descendants">
      {children}
    </Row>
  );
}

function Badge({ badge, indicator }: Pick<NavItemProps, "badge" | "indicator">) {
  const theme = useTheme();
  // Core's `solid="brand-strong"`: Flex has no `solid`, so the fill is set directly.
  const fill = { backgroundColor: theme.color("brand-solid-strong") };
  const count = typeof badge === "number" ? badge : undefined;
  const show =
    count !== undefined
      ? count > 0
      : badge !== undefined && badge !== null && badge !== false && badge !== "";
  if (show) {
    return (
      <Row
        minWidth="16"
        height="16"
        paddingX="4"
        radius="full"
        horizontal="center"
        vertical="center"
        aria-label={count !== undefined ? `${count} unread` : undefined}
        style={fill}
      >
        <Text textVariant="label-default-xs" onSolid="brand-strong">
          {count !== undefined ? (count > 9 ? "9+" : String(count)) : badge}
        </Text>
      </Row>
    );
  }
  if (indicator && badge === undefined) {
    return <Row width="8" height="8" radius="full" aria-hidden style={fill} />;
  }
  return null;
}

/**
 * Core's `NavItem`: one row of navigation that knows whether it is the
 * current page. Inside a row `Nav` it is a tab: icon over label, the current
 * one in the brand colour.
 *
 * `menu` and `onRename` give a row its own actions and a name people can edit
 * in place. A long press on the row opens the menu too.
 */
export function NavItem({
  label,
  icon,
  prefix,
  selected = false,
  badge,
  indicator,
  suffix,
  disabled = false,
  menu,
  onRename,
  renameValue,
  renaming,
  onRenamingChange,
  onPress,
  onClick,
  onLongPress,
  style,
  ...rest
}: NavItemProps) {
  const theme = useTheme();
  const { variant, sizes, tabs, actionLabels } = useNavStyle();
  const row = useRowActions(
    { menu, onRename, renameValue, renaming, onRenamingChange },
    label,
    actionLabels,
  );
  const emphasis = variant !== "solid";
  const press = onPress ?? (onClick ? () => onClick() : undefined);

  if (tabs) {
    const tone = selected ? "brand-medium" : "neutral-weak";
    return (
      <Pressable
        role="tab"
        aria-selected={selected}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={press}
        onLongPress={onLongPress}
        {...rest}
        style={({ pressed }) => [
          {
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: theme.space("2"),
            minHeight: theme.space("48"),
            paddingVertical: theme.space("4"),
            borderRadius: theme.radius("m"),
            opacity: disabled ? 0.5 : 1,
            backgroundColor: pressed ? theme.color("neutral-alpha-weak") : "transparent",
          } satisfies ViewStyle,
          style,
        ]}
      >
        {icon && (
          <Row>
            <Icon name={icon} size="m" onBackground={tone} />
            <Row position="absolute" style={{ top: -4, left: "60%" }}>
              <Badge badge={badge} indicator={indicator} />
            </Row>
          </Row>
        )}
        {typeof label === "string" ? (
          <Text
            textVariant={`label-${selected ? "strong" : "default"}-xs`}
            onBackground={tone}
            numberOfLines={1}
          >
            {label}
          </Text>
        ) : (
          label
        )}
      </Pressable>
    );
  }

  const height = theme.space(sizes.height);
  const textTone = emphasis ? (selected ? "neutral-strong" : "neutral-weak") : "neutral-strong";
  const textVariant = `label-${emphasis && selected ? "strong" : "default"}-${sizes.text}` as const;
  const showsActions = row.hasActions && !disabled;
  const leading = (
    <>
      {icon && (
        <Icon
          name={icon}
          size="xs"
          onBackground={emphasis && selected ? "neutral-strong" : "neutral-weak"}
        />
      )}
      {prefix && <Decorative>{prefix}</Decorative>}
    </>
  );

  if (row.renaming && showsActions) {
    return (
      <Row
        fillWidth
        minHeight={sizes.height}
        paddingX={sizes.x}
        gap={sizes.iconGap}
        vertical="center"
        radius="m"
        background="neutral-alpha-weak"
      >
        {leading}
        <RenameField row={row} textVariant={textVariant} />
      </Row>
    );
  }

  const link = (
    <Pressable
      accessibilityRole="link"
      aria-current={selected ? "page" : undefined}
      aria-selected={selected}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={touchSlop(theme, height, Number.POSITIVE_INFINITY)}
      onPress={press}
      onLongPress={onLongPress ?? (showsActions ? () => row.setMenuOpen(true) : undefined)}
      {...rest}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: theme.space(sizes.iconGap),
          minHeight: height,
          paddingHorizontal: theme.space(sizes.x),
          borderRadius: theme.radius("m"),
          opacity: disabled ? 0.5 : 1,
          backgroundColor:
            selected && variant !== "minimal"
              ? theme.color("neutral-alpha-medium")
              : pressed || row.menuOpen
                ? theme.color("neutral-alpha-weak")
                : "transparent",
        } satisfies ViewStyle,
        // The label and the badge end before the "…" button.
        showsActions && { flex: 1, paddingRight: theme.space("32") },
        style,
      ]}
    >
      <Row gap={sizes.iconGap} vertical="center" flex={1}>
        {leading}
        {typeof label === "string" ? (
          <Text
            textVariant={textVariant}
            onBackground={textTone}
            numberOfLines={1}
            style={{ flexShrink: 1 }}
          >
            {label}
          </Text>
        ) : (
          label
        )}
      </Row>
      <Badge badge={badge} indicator={indicator} />
      {suffix && <Decorative>{suffix}</Decorative>}
    </Pressable>
  );
  if (!showsActions) return link;
  // The menu's button sits beside the row's own, never inside it.
  return (
    <Row fillWidth vertical="center">
      {link}
      <Row position="absolute" style={{ right: theme.space("4") }}>
        <RowMenu row={row} />
      </Row>
    </Row>
  );
}

export interface NavGroupProps extends Omit<FlexProps, "children">, RowActionProps {
  label: ReactNode;
  icon?: IconName;
  /** A pill before the chevron, as on a `NavItem`. */
  badge?: number | ReactNode;
  /** A dot, for unread with no number worth showing. */
  indicator?: boolean;
  children: ReactNode;
  /** Open state, when the host owns it. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Core 3.0's change handler: called with the next state. */
  onOpenChange?: (open: boolean) => void;
  /** Marks the header itself as the current page. */
  selected?: boolean;
  /** Finds the header a test taps in end-to-end tests; the items under it get `${testID}-content`. */
  testID?: string;
}

/** Core's `NavGroup`: a collapsible set of NavItems, indented behind a rail. */
export function NavGroup({
  label,
  icon,
  badge,
  indicator,
  menu,
  onRename,
  renameValue,
  renaming,
  onRenamingChange,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  selected = false,
  testID,
  ...flex
}: NavGroupProps) {
  const { variant, rail, sizes, actionLabels } = useNavStyle();
  const row = useRowActions(
    { menu, onRename, renameValue, renaming, onRenamingChange },
    label,
    actionLabels,
  );
  const emphasis = variant !== "solid";
  const [own, setOwn] = useState(defaultOpen);
  const isOpen = open ?? own;
  const toggle = () => {
    if (open === undefined) setOwn(!isOpen);
    onOpenChange?.(!isOpen);
  };
  const textVariant = `label-${emphasis && selected ? "strong" : "default"}-${sizes.text}` as const;
  return (
    <Row
      fillWidth
      radius="m"
      background={(isOpen || selected) && variant !== "minimal" ? "neutral-alpha-weak" : undefined}
      {...flex}
    >
      <Accordion
        open={isOpen}
        onOpenChange={toggle}
        testID={testID}
        toggleOnHeaderClick={!row.renaming}
        action={row.hasActions && !row.renaming ? <RowMenu row={row} /> : undefined}
        size={sizes.text === "s" ? "s" : "m"}
        headerProps={{ paddingLeft: sizes.x, minHeight: sizes.height }}
        contentProps={{ paddingTop: "4", paddingBottom: "8" }}
        title={
          <Row fillWidth gap={sizes.iconGap} vertical="center">
            {icon && <Icon name={icon} onBackground="neutral-weak" size="xs" />}
            {row.renaming ? (
              <RenameField row={row} textVariant={textVariant} />
            ) : (
              <Row flex={1}>
                {typeof label === "string" ? (
                  <Text
                    textVariant={textVariant}
                    onBackground={emphasis && !selected ? "neutral-weak" : "neutral-strong"}
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                ) : (
                  label
                )}
              </Row>
            )}
            {!row.renaming && <Badge badge={badge} indicator={indicator} />}
          </Row>
        }
      >
        <Row fillWidth gap="8" paddingX="12">
          {rail ? <Line vert background="neutral-alpha-medium" /> : <Row minWidth={0.0625} />}
          <Column flex={1} gap={sizes.gap}>
            {children}
          </Column>
        </Row>
      </Accordion>
    </Row>
  );
}

import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type GestureResponderEvent,
  Pressable,
  ScrollView,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { type FlexProps, flexStyle } from "./Flex";
import { FloatingLayer, type Placement, type Rect } from "./FloatingLayer";
import type { RefComponent, ViewRef } from "./refs";
import { Option, type OptionProps } from "./Select";
import type { Length } from "./spacing";

export { type Placement, placeMenu } from "./FloatingLayer";

/**
 * Every `Option` in `children`, through fragments and the elements around
 * them, passed through `map`. React Native has no click delegation for
 * core's `data-value` lookup, so this is how a menu reaches its options.
 * Options rendered by a component of your own are not reached.
 */
function mapOptions(
  children: ReactNode,
  map: (option: ReactElement<OptionProps>) => ReactElement,
): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return child;
    if (child.type === Option) return map(child as ReactElement<OptionProps>);
    if (child.props.children === undefined) return child;
    return cloneElement(child, undefined, mapOptions(child.props.children, map));
  });
}

export interface DropdownProps extends Omit<FlexProps, "children"> {
  /** Marks the `Option` with this value as selected, unless it sets `selected` itself. */
  selectedOption?: string;
  /** Called with an `Option`'s value when it is pressed, after its own `onPress`. */
  onSelect?: (value: string) => void;
  /** Dims the menu and ignores presses on its options. */
  disabled?: boolean;
  children?: ReactNode;
}

/** Core's `Dropdown`: the bordered surface a menu's options sit on, scrolling when it is held short. */
export const Dropdown: RefComponent<DropdownProps, ViewRef> = forwardRef<ViewRef, DropdownProps>(
  function Dropdown({ selectedOption, onSelect, disabled = false, children, ...flex }, ref) {
    const theme = useTheme();
    const { style, rest, userStyle, hidden } = flexStyle(theme, {
      // A column, where core has a row around one: the scroll view is the only child.
      direction: "column",
      border: "neutral-medium",
      background: "surface",
      ...flex,
    });
    if (hidden) return null;
    const options = mapOptions(children, (option) =>
      cloneElement(option, {
        selected:
          option.props.selected ??
          (selectedOption !== undefined && option.props.value === selectedOption),
        disabled: option.props.disabled || disabled,
        onPress: (value: string) => {
          (option.props.onPress ?? option.props.onClick)?.(value);
          onSelect?.(value);
        },
      }),
    );
    return (
      <View
        ref={ref}
        role="menu"
        aria-disabled={disabled || undefined}
        {...rest}
        style={[style, disabled && { opacity: 0.6 }, userStyle]}
      >
        <ScrollView
          style={{ flexGrow: 0, flexShrink: 1 }}
          contentContainerStyle={{ gap: theme.space("2") }}
        >
          {options}
        </ScrollView>
      </View>
    );
  },
);

export interface MenuLayerProps {
  open: boolean;
  onClose: () => void;
  /** The trigger in window coordinates, or the press point as a rect of no size. */
  anchor: Rect | null;
  placement: Placement;
  /** Points between the anchor and the menu. */
  gap: number;
  /** A number is points, as core 3.0's px; `"12rem"` keeps a 2.x size. */
  minWidth?: number | Length;
  maxWidth?: number | Length;
  /** In points, as core's. */
  minHeight?: number;
  /** Exactly the anchor's width, as core's `fillWidth`. */
  matchWidth?: boolean;
  selectedOption?: string;
  onSelect: (value: string) => void;
  /** Set on the menu panel. */
  testID?: string;
  children: ReactNode;
}

/**
 * The open menu, shared by `DropdownWrapper` and `ContextMenu`: a `Dropdown`
 * in a `FloatingLayer`.
 */
export function MenuLayer({
  open,
  onClose,
  anchor,
  placement,
  gap,
  minWidth,
  maxWidth,
  minHeight,
  matchWidth,
  selectedOption,
  onSelect,
  testID,
  children,
}: MenuLayerProps) {
  const theme = useTheme();
  const width = matchWidth && anchor ? anchor.width : undefined;
  return (
    <FloatingLayer
      open={open}
      onClose={onClose}
      anchor={anchor}
      placement={placement}
      gap={gap}
      minWidth={width ?? (minWidth ? theme.space(minWidth) : undefined)}
      width={width}
      maxWidth={maxWidth ? theme.space(maxWidth) : undefined}
      minHeight={minHeight}
    >
      <Dropdown
        radius="l"
        style={{ flexShrink: 1 }}
        selectedOption={selectedOption}
        onSelect={onSelect}
        accessibilityViewIsModal
        testID={testID}
      >
        {children}
      </Dropdown>
    </FloatingLayer>
  );
}

/** The trigger element with `handler` run after its own `prop`, so a pressable trigger still opens. */
export function chainPress(
  node: ReactNode,
  prop: "onPress" | "onLongPress",
  handler: (e: GestureResponderEvent) => void,
): ReactNode {
  if (!isValidElement<Record<string, unknown>>(node)) return node;
  const own = node.props[prop] as ((e: GestureResponderEvent) => void) | undefined;
  return cloneElement(node, {
    [prop]: (e: GestureResponderEvent) => {
      own?.(e);
      handler(e);
    },
  });
}

export interface DropdownWrapperProps {
  /** What opens the menu. A pressable element (a `Button`) keeps its own `onPress`. */
  trigger: ReactNode;
  /** The menu's content, usually `Option`s. */
  dropdown: ReactNode;
  /** Open state, controlled. Leave it out for the wrapper to keep its own. */
  open?: boolean;
  /** Another name for `open`; `open` wins when both are set. */
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Defaults to `"bottom-start"`, as in core. */
  placement?: Placement;
  /** Closes the menu when an `Option` is pressed. Defaults to true, as in core. */
  closeAfterClick?: boolean;
  /** Called with a pressed `Option`'s value. */
  onSelect?: (value: string) => void;
  selectedOption?: string;
  /** The trigger fills its container's width and the menu matches it. */
  fillWidth?: boolean;
  /** A number is points, as core 3.0's px; `"12rem"` keeps a 2.x size. */
  minWidth?: number | Length;
  maxWidth?: number | Length;
  /** In points, as core's. */
  minHeight?: number;
  /** Makes the trigger ignore presses, as core's `disableTriggerClick`; `open` still works. */
  disableTriggerClick?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Finds the open menu's panel in end-to-end tests. Give the trigger its own. */
  testID?: string;
}

/**
 * Core's `DropdownWrapper`: a trigger that opens a menu under it (or above,
 * when there is no room), measured with `measureInWindow` and drawn in a
 * transparent `Modal` over the screen.
 */
export function DropdownWrapper({
  trigger,
  dropdown,
  open: openProp,
  isOpen,
  onOpenChange,
  placement = "bottom-start",
  closeAfterClick = true,
  onSelect,
  selectedOption,
  fillWidth = false,
  minWidth,
  maxWidth,
  minHeight,
  disableTriggerClick = false,
  style,
  testID,
}: DropdownWrapperProps) {
  const theme = useTheme();
  const ref = useRef<ViewRef>(null);
  const [local, setLocal] = useState(false);
  const controlled = openProp ?? isOpen;
  const open = controlled ?? local;
  const [anchor, setAnchor] = useState<Rect | null>(null);

  const setOpen = (next: boolean) => {
    if (controlled === undefined) setLocal(next);
    onOpenChange?.(next);
  };
  const toggle = () => {
    if (!disableTriggerClick) setOpen(!open);
  };

  // Measured each time it opens, so a scrolled or rotated screen still lines up.
  useEffect(() => {
    if (!open) return;
    ref.current?.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }));
  }, [open]);

  return (
    <View
      ref={ref}
      collapsable={false}
      style={[{ alignSelf: fillWidth ? "stretch" : "flex-start" }, style]}
    >
      <Pressable
        accessibilityRole="button"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disableTriggerClick}
        onPress={toggle}
      >
        {chainPress(trigger, "onPress", toggle)}
      </Pressable>
      <MenuLayer
        open={open}
        onClose={() => setOpen(false)}
        anchor={anchor}
        placement={placement}
        gap={theme.space("4")}
        minWidth={minWidth}
        maxWidth={maxWidth}
        minHeight={minHeight}
        matchWidth={fillWidth}
        selectedOption={selectedOption}
        testID={testID}
        onSelect={(value) => {
          onSelect?.(value);
          if (closeAfterClick) setOpen(false);
        }}
      >
        {dropdown}
      </MenuLayer>
    </View>
  );
}

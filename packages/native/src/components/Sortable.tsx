import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  type LayoutChangeEvent,
  type LayoutRectangle,
  PanResponder,
  Pressable,
  View,
  type ViewStyle,
} from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import type { SpacingToken } from "../types";
import { IconButton, type IconButtonProps } from "./IconButton";
import { useReduceMotion } from "./useReduceMotion";

export type SortableDirection = "column" | "row";

export interface SortableAnnouncement {
  item: string;
  position: number;
  total: number;
  list?: string;
}

export interface SortableLabels {
  /** Accepted for core's labels: a phone moves rows with actions, not keys. */
  instructions: string;
  /** The grip's name. */
  handle: (item?: string) => string;
  lifted: (a: SortableAnnouncement) => string;
  moved: (a: SortableAnnouncement) => string;
  dropped: (a: SortableAnnouncement) => string;
  cancelled: (a: SortableAnnouncement) => string;
  /** The screen reader action that moves a row one place back. */
  moveBack?: (direction: SortableDirection) => string;
  /** The screen reader action that moves a row one place on. */
  moveForward?: (direction: SortableDirection) => string;
}

export const DEFAULT_SORTABLE_LABELS: Required<SortableLabels> = {
  instructions:
    "Press Space to pick up. Use the arrow keys to move, Space to drop and Escape to cancel.",
  handle: (item) => (item ? `Reorder ${item}` : "Reorder"),
  lifted: ({ item, position, total }) => `Picked up ${item}, ${position} of ${total}.`,
  moved: ({ item, position, total, list }) =>
    `${item}, ${position} of ${total}${list ? ` in ${list}` : ""}.`,
  dropped: ({ item, position, total, list }) =>
    `Dropped ${item} at ${position} of ${total}${list ? ` in ${list}` : ""}.`,
  cancelled: ({ item, position, total }) =>
    `Cancelled. ${item} is back at ${position} of ${total}.`,
  moveBack: (direction) => (direction === "row" ? "Move left" : "Move up"),
  moveForward: (direction) => (direction === "row" ? "Move right" : "Move down"),
};

/** What `onReorder` is told besides the new order. */
export interface SortableReorder {
  id: string;
  from: number;
  to: number;
}

/** The new order of `items` after moving the entry at `from` to `to`. */
export function arrayMove<T>(items: readonly T[], from: number, to: number): T[] {
  const next = items.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export interface SortableProps {
  /** The rows' ids in their current order, the same ids the SortableItems carry. */
  items: readonly string[];
  /**
   * Called when a row is dropped somewhere new, with the new order and the
   * move that made it. Apply it to your own array with `arrayMove(rows, from, to)`.
   */
  onReorder?: (items: string[], move: SortableReorder) => void;
  /** Accepted for core's JSX: on a phone a row moves within its own list. */
  group?: string;
  /** Accepted for core's JSX. */
  name?: string;
  /** Accepted for core's JSX. */
  onMove?: (...args: never[]) => void;
  /** `row` for a horizontal list, such as a strip of photos. */
  direction?: SortableDirection;
  /** Drag only by a SortableHandle, at once. Without it a row is held for a moment, then dragged. */
  handle?: boolean;
  /** Turns dragging off for the whole list. */
  disabled?: boolean;
  /** The list's name for screen readers, such as "Menu sections". */
  label?: string;
  /** What screen readers hear, for a translated interface. */
  labels?: Partial<SortableLabels>;
  gap?: SpacingToken;
  style?: ViewStyle;
  testID?: string;
  children?: ReactNode;
}

interface SortableContextValue {
  direction: SortableDirection;
  handle: boolean;
  disabled: boolean;
  labels: Required<SortableLabels>;
  index: (id: string) => number;
  total: number;
  measure: (id: string, layout: LayoutRectangle) => void;
  offset: (id: string) => Animated.Value;
  dragging: string | null;
  lift: (id: string, label?: string) => void;
  step: (id: string, by: 1 | -1, label?: string) => void;
}

const SortableContext = createContext<SortableContextValue | null>(null);

function useSortable(component: string) {
  const context = useContext(SortableContext);
  if (!context) throw new Error(`${component} must be inside a Sortable.`);
  return context;
}

const PRESS_DELAY = 200;

/**
 * Core's `Sortable` on a phone: a list people reorder by pressing and
 * holding a row (or touching its handle) and dragging it. Rows slide aside
 * as it passes, or jump with reduce motion. Screen readers get move actions
 * on every row and hear each step.
 *
 * Sortable keeps no order of its own: it reports moves through `onReorder`
 * and shows whatever order `items` holds.
 */
export function Sortable({
  items,
  onReorder,
  direction = "column",
  handle = false,
  disabled = false,
  label,
  labels: labelsProp,
  gap = "8",
  style,
  testID,
  children,
}: SortableProps) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const labels = useLabels("sortable", DEFAULT_SORTABLE_LABELS, labelsProp);
  const layouts = useRef(new Map<string, LayoutRectangle>());
  const offsets = useRef(new Map<string, Animated.Value>());
  const [dragging, setDragging] = useState<string | null>(null);
  const drag = useRef<{ id: string; label?: string; from: number; to: number } | null>(null);
  const space = theme.space(gap);
  const latest = useRef({ items, onReorder, labels, label, reduceMotion, space });
  latest.current = { items, onReorder, labels, label, reduceMotion, space };
  const horizontal = direction === "row";

  const offset = (id: string) => {
    let value = offsets.current.get(id);
    if (!value) {
      value = new Animated.Value(0);
      offsets.current.set(id, value);
    }
    return value;
  };

  // A new order from the parent: every row is back in its own slot.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the order is what resets them.
  useEffect(() => {
    for (const value of offsets.current.values()) value.setValue(0);
  }, [items.join("\u0000")]);

  const along = (l: LayoutRectangle) => (horizontal ? l.x : l.y);
  const size = (l: LayoutRectangle) => (horizontal ? l.width : l.height);

  /** Where the dragged row lands for a drag of `delta` points. */
  const targetFor = (id: string, delta: number) => {
    const order = latest.current.items;
    const own = layouts.current.get(id);
    if (!own) return order.indexOf(id);
    const centre = along(own) + size(own) / 2 + delta;
    let to = 0;
    for (const other of order) {
      if (other === id) continue;
      const l = layouts.current.get(other);
      if (l && along(l) + size(l) / 2 < centre) to++;
    }
    return to;
  };

  /** Slides the rows between the dragged row's slot and `to` out of its way. */
  const shift = (id: string, from: number, to: number) => {
    const order = latest.current.items;
    const own = layouts.current.get(id);
    const slot = own ? size(own) + latest.current.space : 0;
    order.forEach((other, i) => {
      if (other === id) return;
      const by =
        from < to && i > from && i <= to ? -slot : from > to && i >= to && i < from ? slot : 0;
      const value = offset(other);
      if (latest.current.reduceMotion) value.setValue(by);
      else Animated.timing(value, { toValue: by, duration: 160, useNativeDriver: true }).start();
    });
  };

  const say = (kind: "lifted" | "moved" | "dropped" | "cancelled", item: string, index: number) =>
    AccessibilityInfo.announceForAccessibility(
      latest.current.labels[kind]({
        item,
        position: index + 1,
        total: latest.current.items.length,
        list: latest.current.label,
      }),
    );

  const finish = (commit: boolean) => {
    const current = drag.current;
    drag.current = null;
    setDragging(null);
    if (!current) return;
    const { id, from, to } = current;
    const name = current.label ?? id;
    if (commit && to !== from) {
      say("dropped", name, to);
      latest.current.onReorder?.(arrayMove(latest.current.items, from, to), { id, from, to });
    } else {
      say("cancelled", name, from);
      for (const value of offsets.current.values()) value.setValue(0);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: the handlers read refs.
  const responder = useMemo(
    () =>
      PanResponder.create({
        // Takes the gesture from the row (and any ScrollView) once a row is lifted.
        onMoveShouldSetPanResponderCapture: () => drag.current !== null,
        onStartShouldSetPanResponderCapture: () => false,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_e, g) => {
          const current = drag.current;
          if (!current) return;
          const delta = horizontal ? g.dx : g.dy;
          offset(current.id).setValue(delta);
          const to = targetFor(current.id, delta);
          if (to !== current.to) {
            current.to = to;
            shift(current.id, current.from, to);
          }
        },
        onPanResponderRelease: () => finish(true),
        onPanResponderTerminate: () => finish(false),
      }),
    [horizontal],
  );

  const context: SortableContextValue = {
    direction,
    handle,
    disabled,
    labels,
    total: items.length,
    index: (id) => items.indexOf(id),
    measure: (id, layout) => layouts.current.set(id, layout),
    offset,
    dragging,
    lift: (id, itemLabel) => {
      if (disabled) return;
      const from = items.indexOf(id);
      if (from < 0) return;
      drag.current = { id, label: itemLabel, from, to: from };
      setDragging(id);
      say("lifted", itemLabel ?? id, from);
    },
    step: (id, by, itemLabel) => {
      const from = items.indexOf(id);
      const to = from + by;
      if (disabled || from < 0 || to < 0 || to >= items.length) return;
      onReorder?.(arrayMove(items, from, to), { id, from, to });
      say("moved", itemLabel ?? id, to);
    },
  };

  return (
    <SortableContext.Provider value={context}>
      <View
        {...responder.panHandlers}
        // A drag that ends without a move still drops the row.
        onTouchEnd={() => drag.current && finish(true)}
        accessibilityLabel={label}
        testID={testID}
        style={[
          { flexDirection: horizontal ? "row" : "column", gap: space },
          horizontal ? null : { alignSelf: "stretch" },
          style,
        ]}
      >
        {children}
      </View>
    </SortableContext.Provider>
  );
}

const ItemContext = createContext<{ id: string; label?: string; disabled: boolean }>({
  id: "",
  disabled: false,
});

export interface SortableItemProps {
  /** The row's id, as it appears in the list's `items`. */
  id: string;
  /** What screen readers call the row as it moves. Defaults to its id. */
  label?: string;
  /** Keeps this row where it is. Other rows still move around it. */
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
  children?: ReactNode;
}

/**
 * One row of a Sortable. Wrap whatever the row is (a Setting, a Card, a
 * Media) without changing it. Keep it a direct child of the Sortable, which
 * measures each row where it sits.
 */
export function SortableItem({
  id,
  label,
  disabled = false,
  style,
  testID,
  children,
}: SortableItemProps) {
  const theme = useTheme();
  const list = useSortable("SortableItem");
  const lifted = list.dragging === id;
  const locked = disabled || list.disabled;
  const value = list.offset(id);
  const translate = list.direction === "row" ? { translateX: value } : { translateY: value };
  const index = list.index(id);
  const itemContext = useMemo(() => ({ id, label, disabled: locked }), [id, label, locked]);

  return (
    <ItemContext.Provider value={itemContext}>
      <Animated.View
        onLayout={(e: LayoutChangeEvent) => list.measure(id, e.nativeEvent.layout)}
        accessibilityActions={
          locked
            ? undefined
            : [
                ...(index > 0
                  ? [{ name: "moveBack", label: list.labels.moveBack(list.direction) }]
                  : []),
                ...(index < list.total - 1
                  ? [{ name: "moveForward", label: list.labels.moveForward(list.direction) }]
                  : []),
              ]
        }
        onAccessibilityAction={(e) =>
          list.step(id, e.nativeEvent.actionName === "moveBack" ? -1 : 1, label)
        }
        testID={testID}
        style={[
          { transform: [translate, { scale: lifted ? 1.02 : 1 }] },
          lifted
            ? {
                zIndex: 10,
                elevation: 6,
                shadowColor: theme.color("neutral-solid-strong"),
                shadowOpacity: 0.2,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 4 },
              }
            : null,
          style,
        ]}
      >
        {list.handle || locked ? (
          children
        ) : (
          <Pressable
            delayLongPress={PRESS_DELAY}
            onLongPress={() => list.lift(id, label)}
            accessible={false}
            testID={testID ? `${testID}-press` : undefined}
          >
            {children}
          </Pressable>
        )}
      </Animated.View>
    </ItemContext.Provider>
  );
}

export type SortableHandleProps = Partial<Omit<IconButtonProps, "href">>;

/**
 * The grip a row is dragged by, for a list with `handle`. A touch on it
 * lifts the row at once, with no press and hold.
 */
export function SortableHandle(button: SortableHandleProps) {
  const list = useSortable("SortableHandle");
  const { id, label, disabled } = useContext(ItemContext);
  return (
    <IconButton
      icon="grip"
      variant="ghost"
      size="s"
      aria-label={list.labels.handle(label)}
      disabled={disabled}
      onPressIn={() => list.lift(id, label)}
      {...button}
    />
  );
}

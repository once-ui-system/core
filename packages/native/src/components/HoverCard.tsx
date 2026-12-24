import { isValidElement, type ReactNode, useEffect, useRef, useState } from "react";
import {
  type GestureResponderEvent,
  Pressable,
  ScrollView,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { chainPress } from "./DropdownWrapper";
import { wrapText } from "./Flex";
import { FloatingLayer, type Placement, type Rect } from "./FloatingLayer";
import type { ViewRef } from "./refs";

export interface HoverCardProps {
  /** What the card belongs to: an avatar, a name, a link. */
  trigger: ReactNode;
  /** The card, drawn as you give it: put it in a surface of your own. */
  children: ReactNode;
  /**
   * The side of the trigger the card opens on; it takes the other side when it
   * does not fit. `"cursor"` opens it above the finger, for a wide trigger.
   */
  placement?: Placement | "cursor";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Never opens the card. */
  disabled?: boolean;
  /** Style for the region around the trigger. */
  style?: StyleProp<ViewStyle>;
  /** Finds the open card in end-to-end tests. Give the trigger its own. */
  testID?: string;
}

/** Whether a tap on the trigger already does something. */
function hasPress(trigger: ReactNode) {
  if (!isValidElement<Record<string, unknown>>(trigger)) return false;
  const { onPress, onClick, href } = trigger.props;
  return Boolean(onPress || onClick || href);
}

/**
 * Core's `HoverCard`: a profile or link preview beside its trigger. There is
 * no hover on a phone, so press and hold opens it, and so does a tap when the
 * trigger has no press of its own. A tap outside or the back button closes it.
 * For a sentence of plain text, use `InfoTip`.
 */
export function HoverCard({
  trigger,
  children,
  placement = "top",
  open: openProp,
  onOpenChange,
  disabled = false,
  style,
  testID,
}: HoverCardProps) {
  const theme = useTheme();
  const ref = useRef<ViewRef>(null);
  const [local, setLocal] = useState(false);
  const open = (openProp ?? local) && !disabled;
  const [box, setBox] = useState<Rect | null>(null);
  const [point, setPoint] = useState<Rect | null>(null);
  const tap = !hasPress(trigger);

  // Measured each time it opens, so a scrolled or rotated screen still lines up.
  useEffect(() => {
    if (!open) return;
    ref.current?.measureInWindow((x, y, width, height) => setBox({ x, y, width, height }));
  }, [open]);

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setLocal(next);
    onOpenChange?.(next);
  };
  const show = (e: GestureResponderEvent) => {
    if (disabled) return;
    // A screen reader's press has no point: the card then opens beside the trigger.
    const { pageX, pageY } = e?.nativeEvent ?? {};
    setPoint(
      typeof pageX === "number" && typeof pageY === "number"
        ? { x: pageX, y: pageY, width: 0, height: 0 }
        : null,
    );
    setOpen(true);
  };

  const held = chainPress(trigger, "onLongPress", show);
  const cursor = placement === "cursor";

  return (
    <>
      <Pressable
        ref={ref}
        collapsable={false}
        // A trigger with its own press stays the screen reader's element.
        accessible={tap && !disabled}
        accessibilityRole={tap ? "button" : undefined}
        aria-expanded={tap ? open : undefined}
        disabled={disabled}
        onPress={tap ? show : undefined}
        onLongPress={show}
        style={[{ alignSelf: "flex-start" }, style]}
      >
        {tap ? chainPress(held, "onPress", show) : held}
      </Pressable>
      <FloatingLayer
        open={open}
        onClose={() => setOpen(false)}
        anchor={cursor ? (point ?? box) : box}
        placement={cursor ? "top" : placement}
        gap={theme.space(cursor ? "24" : "8")}
      >
        <View accessibilityViewIsModal testID={testID} style={{ flexShrink: 1 }}>
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} bounces={false}>
            {wrapText(children)}
          </ScrollView>
        </View>
      </FloatingLayer>
    </>
  );
}

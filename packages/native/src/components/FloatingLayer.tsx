import { type ReactNode, useEffect, useState } from "react";
import { type LayoutRectangle, Modal, Pressable, useWindowDimensions, View } from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";

/** Core's `Placement`: a side of the trigger, and which edge of it the menu or card lines up with. */
export type Placement =
  | "top"
  | "right"
  | "bottom"
  | "left"
  | `${"top" | "right" | "bottom" | "left"}-${"start" | "end"}`;

export type Rect = Pick<LayoutRectangle, "x" | "y" | "width" | "height">;

/**
 * Where the menu's top-left corner goes, and how tall it may be, for a menu
 * of `size` next to `anchor` inside `bounds`. A point (core ContextMenu's
 * pointer) is an anchor of no size.
 *
 * As floating-ui does on the web: the menu opens on `placement`'s side,
 * `gap` away, unless it only fits on the other one; with room on neither it
 * takes the larger and scrolls. Along the side it lines up with the start,
 * end or middle of the anchor, mirrored when that runs off screen, then held
 * inside `bounds`.
 */
export function placeMenu(
  placement: Placement,
  anchor: Rect,
  size: { width: number; height: number },
  bounds: { top: number; right: number; bottom: number; left: number },
  gap: number,
): { left: number; top: number; maxHeight: number } {
  const [side, align] = placement.split("-");
  const vertical = side === "top" || side === "bottom";
  const after = side === "bottom" || side === "right";

  const main = (start: number, length: number, s: number, lo: number, hi: number) => {
    const roomAfter = hi - (start + length + gap);
    const roomBefore = start - gap - lo;
    const preferred = after ? roomAfter : roomBefore;
    const other = after ? roomBefore : roomAfter;
    const useAfter =
      preferred >= s ? after : other >= s ? !after : preferred >= other ? after : !after;
    const room = Math.max(0, useAfter ? roomAfter : roomBefore);
    return {
      pos: useAfter ? start + length + gap : start - gap - Math.min(s, room),
      room,
    };
  };
  const cross = (start: number, length: number, s: number, lo: number, hi: number) => {
    const at = (a: string | undefined) =>
      a === "start" ? start : a === "end" ? start + length - s : start + length / 2 - s / 2;
    let pos = at(align);
    if (align && (pos < lo || pos + s > hi)) pos = at(align === "start" ? "end" : "start");
    return Math.max(lo, Math.min(pos, hi - s));
  };

  if (vertical) {
    const y = main(anchor.y, anchor.height, size.height, bounds.top, bounds.bottom);
    const left = cross(anchor.x, anchor.width, size.width, bounds.left, bounds.right);
    return { left, top: y.pos, maxHeight: y.room };
  }
  const x = main(anchor.x, anchor.width, size.width, bounds.left, bounds.right);
  const top = cross(anchor.y, anchor.height, size.height, bounds.top, bounds.bottom);
  return { left: x.pos, top, maxHeight: bounds.bottom - bounds.top };
}

export interface FloatingLayerProps {
  open: boolean;
  onClose: () => void;
  /** The trigger in window coordinates, or the press point as a rect of no size. */
  anchor: Rect | null;
  placement: Placement;
  /** Points between the anchor and the panel. */
  gap: number;
  /** Sizes in points. The panel never outgrows the screen. */
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  children: ReactNode;
}

/**
 * Content floated beside `anchor` in a transparent `Modal`: a menu or a
 * `HoverCard`. It is placed once it has been laid out once. A press outside it
 * or the back button closes it.
 */
export function FloatingLayer({
  open,
  onClose,
  anchor,
  placement,
  gap,
  width,
  minWidth,
  maxWidth = Number.POSITIVE_INFINITY,
  minHeight,
  children,
}: FloatingLayerProps) {
  const theme = useTheme();
  const words = useWords("overlay");
  const screen = useWindowDimensions();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  useEffect(() => {
    if (!open) setSize(null);
  }, [open]);

  const margin = theme.space("8");
  const bounds = {
    top: theme.insets.top + margin,
    right: screen.width - theme.insets.right - margin,
    bottom: screen.height - theme.insets.bottom - margin,
    left: theme.insets.left + margin,
  };
  const place = anchor && size ? placeMenu(placement, anchor, size, bounds, gap) : null;

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={words.close}
        onPress={onClose}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />
      <View
        style={{
          position: "absolute",
          left: place?.left ?? bounds.left,
          top: place?.top ?? bounds.top,
          // Hidden until it is measured and placed, so it never shows at the corner first.
          opacity: place ? 1 : 0,
          width,
          minWidth,
          maxWidth: Math.min(maxWidth, bounds.right - bounds.left),
          minHeight,
          maxHeight: place?.maxHeight ?? bounds.bottom - bounds.top,
        }}
        onLayout={(e) => {
          const next = e.nativeEvent.layout;
          if (next.width !== size?.width || next.height !== size?.height) {
            setSize({ width: next.width, height: next.height });
          }
        }}
      >
        {children}
      </View>
    </Modal>
  );
}

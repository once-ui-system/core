import { useMemo, useRef } from "react";
import { Animated, type GestureResponderHandlers, PanResponder } from "react-native";
import { nativeDriver } from "./motion";

/** Slides `progress` to `value`, at once when motion is reduced. */
export function slideTo(
  progress: Animated.Value,
  value: number,
  reduce: boolean,
  done?: () => void,
) {
  Animated.timing(progress, {
    toValue: value,
    duration: reduce ? 0 : 200,
    useNativeDriver: nativeDriver,
  }).start(done);
}

/**
 * Where a released drag settles: a flick decides by its direction, a slow
 * release by whether the panel is more than half in. `velocity` is in points
 * per millisecond, positive towards open.
 */
export function settleOpen(progress: number, velocity: number): boolean {
  if (Math.abs(velocity) > 0.5) return velocity > 0;
  return progress > 0.5;
}

export const clamp = (n: number) => Math.min(1, Math.max(0, n));

export interface SheetDragOptions {
  /** 1 open, 0 shut: what the sheet's slide is drawn from. */
  progress: Animated.Value;
  /** How far the sheet travels between the two, in points. */
  distance: number;
  open: boolean;
  onClose: () => void;
  reduceMotion: boolean;
}

/**
 * Pulls a bottom sheet down to close it. Spread the handlers over the sheet's
 * grabber and header, never its content: a drag there scrolls. Taps on buttons
 * inside still go through, since only a downward move is claimed.
 */
export function useSheetDrag(options: SheetDragOptions): GestureResponderHandlers {
  const latest = useRef(options);
  latest.current = options;
  return useMemo(() => {
    const at = (dy: number) => clamp(1 - dy / Math.max(1, latest.current.distance));
    const back = () => slideTo(latest.current.progress, 1, latest.current.reduceMotion);
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && g.dy > Math.abs(g.dx),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => latest.current.progress.stopAnimation(),
      onPanResponderMove: (_, g) => latest.current.progress.setValue(at(g.dy)),
      onPanResponderRelease: (_, g) => {
        if (settleOpen(at(g.dy), -g.vy)) return back();
        latest.current.onClose();
        // The owner may keep it open, to ask about unsaved changes: then it slides back.
        requestAnimationFrame(() => {
          if (latest.current.open) back();
        });
      },
      onPanResponderTerminate: back,
    }).panHandlers;
  }, []);
}

import { type ComponentRef, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  LayoutAnimation,
  Platform,
  type View,
} from "react-native";

export interface KeyboardInset {
  /** Points of the view that the open keyboard covers; 0 while it is closed. */
  keyboard: number;
  keyboardOpen: boolean;
  /** Points between the view's bottom edge and the window's, such as a tab bar's height. */
  below: number;
  /** Give it to the view as `onLayout`. */
  onLayout: () => void;
}

/**
 * How much of a view the keyboard covers, measured in the window. So it holds
 * with a header above the view or a tab bar below it, where
 * KeyboardAvoidingView needs an offset by hand, and it is 0 on an Android
 * window that has already resized for the keyboard.
 */
export function useKeyboardInset(view: RefObject<ComponentRef<typeof View> | null>): KeyboardInset {
  const [inset, setInset] = useState({ keyboard: 0, keyboardOpen: false, below: 0 });
  /** The keyboard's top edge in the window, or null while it is closed. */
  const top = useRef<number | null>(null);

  const measure = useCallback(
    (event?: KeyboardEvent) => {
      view.current?.measureInWindow((_x, y, _width, height) => {
        const bottom = y + height;
        const next = {
          keyboard: top.current === null ? 0 : Math.max(0, bottom - top.current),
          keyboardOpen: top.current !== null,
          below: Math.max(0, Dimensions.get("window").height - bottom),
        };
        // iOS says how the keyboard moves before it does, so the view moves with it.
        if (event && Platform.OS === "ios" && event.duration > 0) {
          LayoutAnimation.configureNext({
            duration: Math.max(event.duration, 10),
            update: { type: "keyboard" },
          });
        }
        setInset((now) =>
          now.keyboard === next.keyboard &&
          now.keyboardOpen === next.keyboardOpen &&
          now.below === next.below
            ? now
            : next,
        );
      });
    },
    [view],
  );

  useEffect(() => {
    const show = (event: KeyboardEvent) => {
      const { screenY, height } = event.endCoordinates;
      // A keyboard sliding out reports a frame below the window.
      top.current = height > 0 && screenY < Dimensions.get("window").height ? screenY : null;
      measure(event);
    };
    const hide = (event: KeyboardEvent) => {
      top.current = null;
      measure(event);
    };
    const ios = Platform.OS === "ios";
    const subscriptions = [
      Keyboard.addListener(ios ? "keyboardWillChangeFrame" : "keyboardDidShow", show),
      Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", hide),
    ];
    return () => {
      for (const subscription of subscriptions) subscription?.remove();
    };
  }, [measure]);

  const onLayout = useCallback(() => measure(), [measure]);
  return { ...inset, onLayout };
}

import { type ReactNode, useEffect, useRef } from "react";
import { Animated, useWindowDimensions, View } from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Drawer } from "./Drawer";
import { IconButton } from "./IconButton";
import { nativeDriver } from "./motion";
import { NotificationSheetContext } from "./NotificationSheet";
import { useControlledValue } from "./useControllable";
import { useReduceMotion } from "./useReduceMotion";

export interface NotificationBellProps {
  /** Unread notifications: a dot on the bell, and the count in its name. */
  unreadCount?: number;
  /** What opens: a NotificationPanel. */
  children: ReactNode;
  /** The bell's name. Default "Notifications". */
  label?: string;
  /** How the count is read out, after the label. Default `${n} unread`. */
  unreadLabel?: (count: number) => string;
  /** The bell rings when this changes (the count went up). */
  ring?: number | string;
  variant?: "secondary" | "tertiary" | "ghost";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Finds the bell in end-to-end tests; its sheet gets `${testID}-sheet`. */
  testID?: string;
}

/**
 * Core's `NotificationBell`: a header's bell with an unread dot. It opens its
 * NotificationPanel as a bottom sheet, as core does on a phone.
 */
export function NotificationBell({
  unreadCount = 0,
  children,
  label: labelProp,
  unreadLabel,
  ring,
  variant = "secondary",
  open: openProp,
  onOpenChange,
  testID,
}: NotificationBellProps) {
  const theme = useTheme();
  const words = useWords("notificationBell");
  const label = labelProp ?? words.label;
  const window = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const [open, setOpen] = useControlledValue(openProp, false, onOpenChange);

  const swing = useRef(new Animated.Value(0)).current;
  const rung = useRef(ring);
  useEffect(() => {
    if (rung.current === ring) return;
    rung.current = ring;
    if (reduceMotion) return;
    swing.setValue(0);
    const animation = Animated.timing(swing, {
      toValue: 1,
      duration: 600,
      useNativeDriver: nativeDriver,
    });
    animation.start();
    return () => animation.stop();
  }, [ring, reduceMotion, swing]);
  const rotate = swing.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: ["0deg", "14deg", "-12deg", "8deg", "-4deg", "0deg"],
  });

  return (
    <>
      <View style={{ alignSelf: "center" }}>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <IconButton
            icon="bell"
            variant={variant}
            aria-label={
              unreadCount > 0 ? `${label}, ${(unreadLabel ?? words.unread)(unreadCount)}` : label
            }
            aria-expanded={open}
            onPress={() => setOpen(true)}
            testID={testID}
          />
        </Animated.View>
        {unreadCount > 0 && (
          <View
            aria-hidden
            style={{
              position: "absolute",
              top: theme.space("2"),
              right: theme.space("2"),
              width: theme.space("8"),
              height: theme.space("8"),
              borderRadius: theme.radius("full"),
              backgroundColor: theme.color("brand-solid-strong"),
              pointerEvents: "none",
            }}
          />
        )}
      </View>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side="bottom"
        size="l"
        flush
        showClose={false}
        aria-label={label}
        testID={testID && `${testID}-sheet`}
      >
        <NotificationSheetContext.Provider
          value={{
            close: () => setOpen(false),
            maxHeight: Math.round((window.height - theme.insets.top - theme.insets.bottom) * 0.6),
          }}
        >
          {children}
        </NotificationSheetContext.Provider>
      </Drawer>
    </>
  );
}

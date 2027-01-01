import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  View,
  type ViewStyle,
} from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Column, Row } from "./Flex";
import { Grabber } from "./Grabber";
import { IconButton } from "./IconButton";
import { nativeDriver } from "./motion";
import { Scrim } from "./Scrim";
import { useSheetDrag } from "./sheetMotion";
import { Heading, Text } from "./Text";
import { useReduceMotion } from "./useReduceMotion";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /**
   * Shows the close button. On by default, as in core 3.0 (2.x's
   * `hideClose` is `showClose={false}`); the back gesture and a tap on the
   * backdrop still close it.
   */
  showClose?: boolean;
  /**
   * The dialog's shape. `"sheet"` (the default on a phone) rises from the
   * bottom edge; `"center"` is a card in the middle of the screen, core's
   * default on the web.
   */
  variant?: "center" | "sheet";
  /** Drawn inside the overlay, behind the panel: an image or a tint. Position it yourself. */
  backdrop?: ReactNode;
  /** The panel's minimum height, in points (px, as in core). */
  minHeight?: number;
  /** Called with the panel's height whenever it changes. */
  onHeightChange?: (height: number) => void;
  /** A tap on the backdrop closes the dialog. Defaults to true, as in core. */
  closeOnClickaway?: boolean;
  /**
   * The content scrolls when it is taller than the dialog. `false` for content
   * that scrolls itself, such as a `FlatList`, which cannot sit in a ScrollView.
   */
  scrollable?: boolean;
  /** Edge to edge, without the sheet's padding, as core's `flush`. */
  flush?: boolean;
  style?: ViewStyle;
  /** Finds the sheet in end-to-end tests while it is open. */
  testID?: string;
}

/**
 * Core's `Dialog`, shown as a bottom sheet by default: the shape phones use
 * for a modal task (`variant="center"` for a card in the middle). Same props
 * (`open`, `onClose`, `title`, `description`, `footer`, `showClose`); the
 * Android back button closes it, and so does pulling the sheet down by its top.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  showClose = true,
  variant = "sheet",
  backdrop,
  minHeight,
  onHeightChange,
  closeOnClickaway = true,
  scrollable = true,
  flush = false,
  style,
  testID,
}: DialogProps) {
  const theme = useTheme();
  const words = useWords("overlay");
  const pad = flush ? 0 : theme.space("24");
  const sheet = variant === "sheet";

  const reduceMotion = useReduceMotion();
  const progress = useRef(new Animated.Value(open ? 1 : 0)).current;
  // Stays mounted through the slide down, then unmounts.
  const [mounted, setMounted] = useState(open);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (open) setMounted(true);
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: reduceMotion ? 0 : 240,
      useNativeDriver: nativeDriver,
    });
    animation.start(({ finished }) => {
      if (finished && !open) setMounted(false);
    });
    return () => animation.stop();
  }, [open, progress, reduceMotion]);

  // Pulled down by its grabber or header, unless it is a sheet that must be answered.
  const pulls = sheet && (showClose || closeOnClickaway);
  const pull = useSheetDrag({ progress, distance: height, open, onClose, reduceMotion });

  // The scrim fades while the sheet slides up from below its own height (a centred card fades in).
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [height || 1000, 0],
  });

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      {/* Lifts the panel above the keyboard. It has to fill the window: around a
          field inside the panel it measures from the panel's own top and does nothing.
          Android resizes the modal's window itself. */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <Scrim theme={theme} progress={progress} onPress={closeOnClickaway ? onClose : undefined} />
        {backdrop}
        <View
          pointerEvents="box-none"
          style={{
            flex: 1,
            justifyContent: sheet ? "flex-end" : "center",
            padding: sheet ? 0 : theme.space("16"),
          }}
        >
          <Animated.View
            accessibilityViewIsModal
            onLayout={(event) => {
              setHeight(event.nativeEvent.layout.height);
              onHeightChange?.(event.nativeEvent.layout.height);
            }}
            aria-modal
            role="dialog"
            testID={testID}
            style={[
              {
                maxHeight: "90%",
                minHeight,
                backgroundColor: theme.color("page-background"),
                borderColor: theme.color("neutral-border-medium"),
                borderWidth: 1,
                paddingTop: theme.space("8"),
                // Clear the home indicator: the sheet sits on the screen's bottom edge.
                paddingBottom: theme.insets.bottom,
              },
              sheet
                ? {
                    borderBottomWidth: 0,
                    borderTopLeftRadius: theme.radius("xl"),
                    borderTopRightRadius: theme.radius("xl"),
                    transform: [{ translateY }],
                  }
                : { borderRadius: theme.radius("xl"), ...theme.shadow("xl"), opacity: progress },
              style,
            ]}
          >
            <View testID={testID && `${testID}-grab`} {...(pulls ? pull : {})}>
              {sheet && <Grabber />}
              {(title || description || showClose) && (
                <Row paddingX="24" paddingTop="16" gap="12" vertical="start">
                  <Column flex={1} gap="4">
                    {title && <Heading textVariant="heading-strong-l">{title}</Heading>}
                    {description && (
                      <Text textVariant="body-default-s" onBackground="neutral-weak">
                        {description}
                      </Text>
                    )}
                  </Column>
                  {showClose && (
                    <IconButton
                      icon="close"
                      size="m"
                      variant="tertiary"
                      tooltip={words.close}
                      onPress={onClose}
                    />
                  )}
                </Row>
              )}
            </View>
            {scrollable ? (
              <ScrollView
                style={{ flexGrow: 0 }}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ padding: pad, paddingTop: flush ? 0 : theme.space("16") }}
              >
                {children}
              </ScrollView>
            ) : (
              <View
                style={{ flexShrink: 1, padding: pad, paddingTop: flush ? 0 : theme.space("16") }}
              >
                {children}
              </View>
            )}
            {footer && (
              <Row
                paddingX="24"
                paddingTop="16"
                paddingBottom={sheet ? "32" : "24"}
                gap="8"
                horizontal="end"
                style={{ borderTopWidth: 1, borderColor: theme.color("neutral-border-weak") }}
              >
                {footer}
              </Row>
            )}
            {!footer && <View style={{ height: theme.space("16") }} />}
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Modal,
  PanResponder,
  type PanResponderGestureState,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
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
import { clamp, settleOpen, slideTo, useSheetDrag } from "./sheetMotion";
import { Heading, Text } from "./Text";
import { useReduceMotion } from "./useReduceMotion";

export interface DrawerProps {
  /** Whether the drawer is open. The drawer never opens or closes itself: it asks. */
  open: boolean;
  /** Called on the back button, a tap on the backdrop, the close button and a swipe closed. */
  onClose?: () => void;
  /**
   * Called with the state the drawer asks for: `true` when a swipe from the
   * edge opens it, `false` wherever `onClose` is called. Set `open` from it.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * A `left` or `right` drawer opens with a swipe from that screen edge, as
   * side drawers do on iOS and Android: the panel follows the finger and
   * settles open or shut on release, by how far and how fast it went. Place
   * the drawer at the screen's root, since the edge it listens on is its
   * parent's. A drag back on the open panel closes it.
   */
  swipeFromEdge?: boolean;
  /** How far in from the edge a swipe may start, in points. Default 20. */
  edgeWidth?: number;
  /**
   * Dragging the open panel towards its edge closes it. On by default for a
   * drawer with `swipeFromEdge`, and for a `bottom` one, which is pulled down
   * by the bar and the header at its top. Its content scrolls as usual.
   */
  swipeToClose?: boolean;
  /** The edge the drawer slides in from. */
  side?: "left" | "right" | "top" | "bottom";
  /**
   * The width of a `left` or `right` drawer, the maximum height of a `top` or
   * `bottom` one: 20, 28 or 40 rem as in core, never wider than the screen
   * less the inset. `full` covers the screen, less the inset.
   */
  size?: "s" | "m" | "l" | "full";
  title?: ReactNode;
  description?: ReactNode;
  /** Actions pinned to the bottom of the drawer, below the scrolling content. */
  footer?: ReactNode;
  /** Show the close button in the corner. Defaults to true, as in core. */
  showClose?: boolean;
  /** A tap on the backdrop closes the drawer. Defaults to true, as in core. */
  closeOnClickaway?: boolean;
  /** No header and no padding: the children reach the edges. For a navigation list or media. */
  flush?: boolean;
  "aria-label"?: string;
  children?: ReactNode;
  style?: ViewStyle;
  /** Finds the panel in end-to-end tests while it is open. */
  testID?: string;
}

const SIZES = { s: 20, m: 28, l: 40 } as const;

/**
 * Core's `Drawer`: a panel that slides in from one edge and floats a step in
 * from it, clear of the notch and the home indicator. Same props as core.
 */
export function Drawer({
  open,
  onClose,
  onOpenChange,
  swipeFromEdge = false,
  edgeWidth = 20,
  swipeToClose,
  side = "right",
  size = "m",
  title,
  description,
  footer,
  showClose = true,
  closeOnClickaway = true,
  flush = false,
  "aria-label": ariaLabel,
  children,
  style,
  testID,
}: DrawerProps) {
  const theme = useTheme();
  const words = useWords("overlay");
  const window = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const progress = useRef(new Animated.Value(open ? 1 : 0)).current;
  // Stays mounted through the slide out, then unmounts.
  const [mounted, setMounted] = useState(open);
  // A swipe from the edge is under way while the drawer is still shut: the
  // panel follows the finger in the screen's own layer, since opening the
  // modal mid-touch would end the touch.
  const [dragging, setDragging] = useState(false);
  const requestClose = () => {
    onClose?.();
    onOpenChange?.(false);
  };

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

  const inset = theme.space("8");
  const edges = {
    top: Math.max(inset, theme.insets.top),
    right: Math.max(inset, theme.insets.right),
    bottom: Math.max(inset, theme.insets.bottom),
    left: Math.max(inset, theme.insets.left),
  };
  const horizontal = side === "left" || side === "right";
  const room = horizontal
    ? window.width - edges.left - edges.right
    : window.height - edges.top - edges.bottom;
  const extent = size === "full" ? room : Math.min(theme.space(`${SIZES[size]}rem`), room);

  // Slides from beyond its edge, as core's `translateX(calc(-100% - inset))`.
  const distance = extent + edges[side];
  const offscreen = side === "left" || side === "top" ? -distance : distance;
  const translate = progress.interpolate({ inputRange: [0, 1], outputRange: [offscreen, 0] });

  // Swipes. `toward` is the sign of a finger moving the panel in.
  const swipes = horizontal && swipeFromEdge;
  const closes = horizontal && (swipeToClose ?? swipeFromEdge);
  // A drawer with no close button and no backdrop tap is not one to swipe away by accident.
  const pulls = side === "bottom" && (swipeToClose ?? (showClose || closeOnClickaway));
  const pull = useSheetDrag({ progress, distance, open, onClose: requestClose, reduceMotion });
  const toward = side === "left" ? 1 : -1;
  const latest = useRef({ distance, open, onOpenChange, requestClose, reduceMotion });
  latest.current = { distance, open, onOpenChange, requestClose, reduceMotion };
  const edgePan = useMemo(() => {
    const at = (g: PanResponderGestureState) => clamp((toward * g.dx) / latest.current.distance);
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => toward * g.dx > 4 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        progress.stopAnimation();
        progress.setValue(0);
        setDragging(true);
      },
      onPanResponderMove: (_, g) => progress.setValue(at(g)),
      onPanResponderRelease: (_, g) => {
        if (settleOpen(at(g), toward * g.vx) && latest.current.onOpenChange) {
          // The modal takes over from here at the same place, and the open
          // animation finishes the slide.
          latest.current.onOpenChange(true);
          setDragging(false);
        } else slideTo(progress, 0, latest.current.reduceMotion, () => setDragging(false));
      },
      onPanResponderTerminate: () =>
        slideTo(progress, 0, latest.current.reduceMotion, () => setDragging(false)),
    });
  }, [toward, progress]);
  const panelPan = useMemo(() => {
    const at = (g: PanResponderGestureState) =>
      clamp(1 + (toward * g.dx) / latest.current.distance);
    return PanResponder.create({
      // Only a drag towards the edge, clearly sideways: taps and vertical
      // scrolls in the panel stay with its content.
      onMoveShouldSetPanResponderCapture: (_, g) =>
        toward * g.dx < -8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => progress.stopAnimation(),
      onPanResponderMove: (_, g) => progress.setValue(at(g)),
      onPanResponderRelease: (_, g) => {
        if (settleOpen(at(g), toward * g.vx)) slideTo(progress, 1, latest.current.reduceMotion);
        else latest.current.requestClose();
      },
      onPanResponderTerminate: () => slideTo(progress, 1, latest.current.reduceMotion),
    });
  }, [toward, progress]);

  const panel: ViewStyle = {
    position: "absolute",
    backgroundColor: theme.background("neutral-weak"),
    borderColor: theme.border("neutral-medium"),
    borderWidth: 1,
    borderRadius: theme.radius("xl"),
    overflow: "hidden",
    ...theme.shadow("xl"),
    ...(horizontal
      ? { top: edges.top, bottom: edges.bottom, width: extent, [side]: edges[side] }
      : {
          left: edges.left,
          right: edges.right,
          [side]: edges[side],
          ...(size === "full" ? { height: extent } : { maxHeight: extent }),
        }),
  };
  const showHeader = !flush && !!(title || description || showClose);
  const onClosePress = () => requestClose();
  const header = (
    <>
      {pulls && (
        <Column fillWidth paddingTop="8" paddingBottom={showHeader ? "4" : "12"}>
          <Grabber />
        </Column>
      )}
      {showHeader && (
        <Row
          paddingX="24"
          paddingTop={pulls ? "8" : "20"}
          paddingBottom="12"
          gap="12"
          vertical="start"
        >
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
              variant="tertiary"
              aria-label={words.close}
              onPress={onClosePress}
            />
          )}
        </Row>
      )}
    </>
  );
  const content = (
    <>
      {pulls ? (
        <View testID={testID && `${testID}-grab`} {...pull}>
          {header}
        </View>
      ) : (
        header
      )}
      <ScrollView
        style={{ flexGrow: horizontal || size === "full" ? 1 : 0 }}
        contentContainerStyle={
          flush
            ? undefined
            : {
                paddingHorizontal: theme.space("24"),
                paddingTop: showHeader || pulls ? 0 : theme.space("24"),
                paddingBottom: theme.space("24"),
              }
        }
      >
        {children}
      </ScrollView>
      {flush && showClose && (
        <View style={{ position: "absolute", top: theme.space("12"), right: theme.space("12") }}>
          <IconButton
            icon="close"
            variant="secondary"
            aria-label={words.close}
            onPress={onClosePress}
          />
        </View>
      )}
      {footer && (
        <Row paddingX="24" paddingY="16" gap="8" horizontal="end" borderTop="neutral-alpha-weak">
          {footer}
        </Row>
      )}
    </>
  );
  const slide = { transform: [horizontal ? { translateX: translate } : { translateY: translate }] };

  return (
    <>
      {swipes && !open && !mounted && (
        <View
          testID={testID && `${testID}-edge`}
          style={{ position: "absolute", top: 0, bottom: 0, [side]: 0, width: edgeWidth }}
          {...edgePan.panHandlers}
        />
      )}
      {dragging && !mounted && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Scrim theme={theme} progress={progress} />
          <Animated.View style={[panel, slide, style]}>{content}</Animated.View>
        </View>
      )}
      <Modal visible={mounted} transparent animationType="none" onRequestClose={requestClose}>
        <Scrim
          theme={theme}
          progress={progress}
          onPress={closeOnClickaway ? requestClose : undefined}
        />
        <Animated.View
          accessibilityViewIsModal
          aria-modal
          aria-label={ariaLabel}
          role="dialog"
          testID={testID}
          style={[panel, slide, style]}
          {...(closes ? panelPan.panHandlers : {})}
        >
          {content}
        </Animated.View>
      </Modal>
    </>
  );
}

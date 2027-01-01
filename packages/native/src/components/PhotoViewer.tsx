import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Image,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  PanResponder,
  Pressable,
  Text as RNText,
  ScrollView,
  StatusBar,
  useWindowDimensions,
  View,
} from "react-native";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "./Icon";
import { useReduceMotion } from "./useReduceMotion";

export interface PhotoViewerItem {
  src: string;
  alt: string;
  /** Shown under the photo. */
  title?: string;
  /** A line under the title. */
  caption?: string;
  /** The photo's own size, so it lays out before it loads. */
  width?: number;
  height?: number;
}

export interface PhotoViewerLabels {
  dialog?: string;
  close?: string;
  previous?: string;
  next?: string;
  counter?: (current: number, total: number) => string;
  error?: string;
  retry?: string;
  /** What a double tap does, for a screen reader. */
  zoomIn?: string;
  zoomOut?: string;
}

export interface PhotoViewerProps {
  /** The photos, in order. */
  items: PhotoViewerItem[];
  /** The photo on screen, controlled. Leave it out to let the viewer keep its own. */
  index?: number;
  /** The first photo of an uncontrolled viewer. Defaults to 0. */
  defaultIndex?: number;
  /** Called with the photo the viewer moves to. */
  onIndexChange?: (index: number) => void;
  /**
   * Called with the photo it closed on, after a tap on close, a swipe down or
   * the back gesture. Unmount the viewer here: it shows while it is mounted.
   */
  onClose: (index: number) => void;
  /** The viewer's own words, for a translated interface. */
  labels?: PhotoViewerLabels;
  /** Accepted for core's JSX: a phone has no page to scroll back to. */
  getOrigin?: unknown;
  /** Accepted for core's JSX. */
  scrollToOrigin?: boolean;
  /** Accepted for core's JSX: an app has no search parameters. */
  deepLink?: string;
  /** Accepted for core's JSX. */
  unoptimized?: boolean;
  testID?: string;
}

const DEFAULT_LABELS: Required<PhotoViewerLabels> = {
  dialog: "Photo viewer",
  close: "Close photo viewer",
  previous: "Previous photo",
  next: "Next photo",
  counter: (current, total) => `Photo ${current} of ${total}`,
  error: "Couldn't load this photo",
  retry: "Try again",
  zoomIn: "Double-tap to zoom in",
  zoomOut: "Double-tap to zoom out",
};

// The stage is black in both themes, as photo viewers are, so its chrome is drawn in white.
const STAGE = "#000000";
const ON_STAGE = "#ffffff";
const CHROME = "rgba(255,255,255,0.14)";
const ZOOM = 2.5;

/**
 * Core's `PhotoViewer` on a phone: photos full screen on black. Swipe
 * sideways to move between them, swipe down to close, double-tap to zoom in
 * and drag to look around, double-tap again to zoom out.
 */
export function PhotoViewer({
  items,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  onClose,
  labels: labelsProp,
  testID,
}: PhotoViewerProps) {
  const theme = useTheme();
  const labels = useLabels("photoViewer", DEFAULT_LABELS, labelsProp);
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const last = Math.max(items.length - 1, 0);
  const [own, setOwn] = useState(Math.min(Math.max(defaultIndex, 0), last));
  const index = indexProp === undefined ? own : Math.min(Math.max(indexProp, 0), last);
  const [zoomed, setZoomed] = useState(false);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const drag = useRef(new Animated.Value(0)).current;

  const move = (next: number, animated = true) => {
    if (next < 0 || next > last) return;
    pager.current?.scrollTo({ x: next * width, animated: animated && !reduceMotion });
    if (next === index) return;
    setOwn(next);
    setZoomed(false);
    onIndexChange?.(next);
    AccessibilityInfo.announceForAccessibility(labels.counter(next + 1, items.length));
  };

  // Opens on the right photo, and follows a controlled index.
  useEffect(() => {
    pager.current?.scrollTo({ x: index * width, animated: false });
  }, [index, width]);

  const settle = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    move(Math.round(event.nativeEvent.contentOffset.x / width), false);
  };

  // Swipe down to close: the photo follows the finger and the black fades.
  const dismiss = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) =>
          !zoomed && g.dy > 12 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5,
        onPanResponderMove: (_e, g) => drag.setValue(Math.max(g.dy, 0)),
        onPanResponderRelease: (_e, g) => {
          if (g.dy > 120 || g.vy > 1) {
            onClose(index);
            return;
          }
          Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () =>
          Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(),
      }),
    [zoomed, index, onClose, drag],
  );

  const backdrop = drag.interpolate({
    inputRange: [0, 300],
    outputRange: [1, 0.2],
    extrapolate: "clamp",
  });
  const item = items[index];
  const top = theme.insets.top + theme.space("12");
  const bottom = theme.insets.bottom + theme.space("16");

  return (
    <Modal
      visible
      transparent
      animationType={reduceMotion ? "none" : "fade"}
      onRequestClose={() => onClose(index)}
      statusBarTranslucent
    >
      <StatusBar barStyle="light-content" />
      <View
        accessibilityViewIsModal
        accessibilityLabel={labels.dialog}
        testID={testID}
        style={{ flex: 1 }}
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: STAGE,
            opacity: backdrop,
          }}
        />
        <Animated.View
          style={{ flex: 1, transform: [{ translateY: drag }] }}
          {...dismiss.panHandlers}
        >
          <ScrollView
            ref={pager}
            horizontal
            pagingEnabled
            scrollEnabled={!zoomed}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={settle}
            testID="photo-viewer-pager"
            contentOffset={{ x: index * width, y: 0 }}
          >
            {items.map((photo, i) => (
              <View
                key={photo.src}
                style={{ width, height }}
                importantForAccessibility={i === index ? "auto" : "no-hide-descendants"}
              >
                <ZoomablePhoto
                  photo={photo}
                  width={width}
                  height={height}
                  active={i === index}
                  zoomed={i === index && zoomed}
                  onZoom={setZoomed}
                  labels={labels}
                />
              </View>
            ))}
          </ScrollView>
        </Animated.View>

        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            top,
            left: theme.space("12"),
            right: theme.space("12"),
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <RNText
            accessibilityLiveRegion="polite"
            style={{ color: ON_STAGE, ...theme.text("label-default-s"), opacity: 0.8 }}
          >
            {items.length > 1 ? `${index + 1} / ${items.length}` : ""}
          </RNText>
          <StageButton
            icon="close"
            label={labels.close}
            onPress={() => onClose(index)}
            testID="photo-viewer-close"
          />
        </View>

        {items.length > 1 && !zoomed && (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: theme.space("8"),
              right: theme.space("8"),
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <StageButton
              icon="chevronLeft"
              label={labels.previous}
              disabled={index === 0}
              onPress={() => move(index - 1)}
            />
            <StageButton
              icon="chevronRight"
              label={labels.next}
              disabled={index === last}
              onPress={() => move(index + 1)}
            />
          </View>
        )}

        {item && (item.title || item.caption) && !zoomed && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: theme.space("20"),
              right: theme.space("20"),
              bottom,
              gap: theme.space("4"),
            }}
          >
            {item.title ? (
              <RNText style={{ color: ON_STAGE, ...theme.text("heading-strong-s") }}>
                {item.title}
              </RNText>
            ) : null}
            {item.caption ? (
              <RNText style={{ color: ON_STAGE, opacity: 0.75, ...theme.text("body-default-s") }}>
                {item.caption}
              </RNText>
            ) : null}
          </View>
        )}
      </View>
    </Modal>
  );
}

function StageButton({
  icon,
  label,
  onPress,
  disabled,
  testID,
}: {
  icon: "close" | "chevronLeft" | "chevronRight";
  label: string;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      testID={testID}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: CHROME,
        opacity: disabled ? 0 : pressed ? 0.7 : 1,
      })}
    >
      <Icon name={icon} size="s" color={ON_STAGE} decorative />
    </Pressable>
  );
}

function ZoomablePhoto({
  photo,
  width,
  height,
  active,
  zoomed,
  onZoom,
  labels,
}: {
  photo: PhotoViewerItem;
  width: number;
  height: number;
  active: boolean;
  zoomed: boolean;
  onZoom: (zoomed: boolean) => void;
  labels: Required<PhotoViewerLabels>;
}) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const pan = useRef(new Animated.ValueXY()).current;
  const offset = useRef({ x: 0, y: 0 });
  const lastTap = useRef(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Leaving a photo, or zooming out, recentres it.
  useEffect(() => {
    const to = zoomed ? ZOOM : 1;
    if (!zoomed) offset.current = { x: 0, y: 0 };
    const anims = [Animated.spring(scale, { toValue: to, useNativeDriver: true, friction: 8 })];
    if (!zoomed)
      anims.push(Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true }));
    if (reduceMotion) {
      scale.setValue(to);
      if (!zoomed) pan.setValue({ x: 0, y: 0 });
    } else Animated.parallel(anims).start();
  }, [zoomed, scale, pan, reduceMotion]);

  // Drag to look around a zoomed photo, kept inside its edges.
  const looking = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_e, g) =>
          zoomed && (Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4),
        onPanResponderMove: (_e, g) => {
          const maxX = (width * (ZOOM - 1)) / 2 / ZOOM;
          const maxY = (height * (ZOOM - 1)) / 2 / ZOOM;
          pan.setValue({
            x: clamp(offset.current.x + g.dx / ZOOM, -maxX, maxX),
            y: clamp(offset.current.y + g.dy / ZOOM, -maxY, maxY),
          });
        },
        onPanResponderRelease: (_e, g) => {
          const maxX = (width * (ZOOM - 1)) / 2 / ZOOM;
          const maxY = (height * (ZOOM - 1)) / 2 / ZOOM;
          offset.current = {
            x: clamp(offset.current.x + g.dx / ZOOM, -maxX, maxX),
            y: clamp(offset.current.y + g.dy / ZOOM, -maxY, maxY),
          };
        },
      }),
    [zoomed, width, height, pan],
  );

  const tap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      lastTap.current = 0;
      onZoom(!zoomed);
    } else lastTap.current = now;
  };

  if (failed) {
    return (
      <View
        style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: theme.space("12") }}
      >
        <RNText style={{ color: ON_STAGE, opacity: 0.8 }}>{labels.error}</RNText>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setFailed(false);
            setAttempt((a) => a + 1);
          }}
          style={{
            paddingHorizontal: theme.space("16"),
            paddingVertical: theme.space("8"),
            borderRadius: theme.radius("full"),
            backgroundColor: CHROME,
          }}
        >
          <RNText style={{ color: ON_STAGE }}>{labels.retry}</RNText>
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      onPress={tap}
      accessibilityRole="image"
      accessibilityLabel={photo.alt}
      accessibilityHint={active ? (zoomed ? labels.zoomOut : labels.zoomIn) : undefined}
      accessibilityActions={[{ name: "magicTap" }]}
      onAccessibilityAction={() => onZoom(!zoomed)}
      style={{ flex: 1 }}
      testID={active ? "photo-viewer-photo" : undefined}
    >
      <Animated.View
        {...looking.panHandlers}
        style={{ flex: 1, transform: [{ scale }, { translateX: pan.x }, { translateY: pan.y }] }}
      >
        <Image
          key={attempt}
          source={{ uri: photo.src }}
          resizeMode="contain"
          onError={() => setFailed(true)}
          style={{ width: "100%", height: "100%" }}
        />
      </Animated.View>
    </Pressable>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

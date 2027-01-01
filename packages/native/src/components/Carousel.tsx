import {
  type ComponentRef,
  isValidElement,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AccessibilityInfo,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  View,
  type ViewStyle,
} from "react-native";
import { useWords } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import { Row } from "./Flex";
import { IconButton } from "./IconButton";
import { Media, parseAspectRatio } from "./Media";
import { useReduceMotion } from "./useReduceMotion";

export interface CarouselItem {
  /** An image URI, or any content. */
  slide: string | ReactNode;
  alt?: string;
}

export interface CarouselThumbnail {
  /** The thumbnails' height in points. Defaults to 56. */
  height?: number;
}

export interface CarouselProps {
  items: CarouselItem[];
  /**
   * Accepted so the same JSX works. A phone always pages with a swipe, as
   * core's `"snap"` mode; there is no cross-fade.
   */
  mode?: "fade" | "snap";
  /** Previous and next buttons over the slides. Off by default on a phone: a swipe pages. */
  controls?: boolean | "contained";
  /** `"line"` (the default) draws a bar per slide, `"thumbnail"` a strip of the images, false none. */
  indicator?: "line" | "thumbnail" | false;
  /** The slides' shape. Defaults to `"16 / 9"`; `"original"` follows the first image. */
  aspectRatio?: string;
  /** Fill the box the carousel is in instead of keeping an aspect ratio. */
  stretch?: boolean;
  thumbnail?: CarouselThumbnail;
  /** The slide shown first. */
  defaultIndex?: number;
  /** Called when another slide comes into view. */
  onIndexChange?: (index: number) => void;
  /**
   * Autoplay: `auto` starts it every `interval` ms (3000 by default). It
   * stops when the reader swipes and does not start with reduce motion.
   */
  play?: { auto?: boolean; interval?: number };
  /** Round the slides. Defaults to `"l"`. */
  radius?: "none" | "s" | "m" | "l" | "xl";
  style?: ViewStyle;
  testID?: string;
}

/**
 * Core's `Carousel`: slides that page with a swipe, with bars or
 * thumbnails under them. A string slide is an image; anything else is drawn
 * as given.
 */
export function Carousel({
  items,
  mode: _mode,
  controls = false,
  indicator = "line",
  aspectRatio = "16 / 9",
  stretch = false,
  thumbnail,
  defaultIndex = 0,
  onIndexChange,
  play,
  radius = "l",
  style,
  testID,
}: CarouselProps) {
  const words = useWords("carousel");
  const theme = useTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(Math.min(defaultIndex, Math.max(items.length - 1, 0)));
  const reduceMotion = useReduceMotion();
  const [playing, setPlaying] = useState(Boolean(play?.auto));
  const ratio = parseAspectRatio(aspectRatio);
  const round = radius === "none" ? 0 : theme.radius(radius);

  useEffect(() => setPlaying(Boolean(play?.auto) && !reduceMotion), [play?.auto, reduceMotion]);

  const goTo = useCallback(
    (next: number, animated = true) => {
      if (items.length === 0) return;
      const target = (next + items.length) % items.length;
      scroll.current?.scrollTo({ x: target * width, animated: animated && !reduceMotion });
      setIndex(target);
      onIndexChange?.(target);
    },
    [items.length, width, reduceMotion, onIndexChange],
  );

  // Starts on `defaultIndex` once the width is known.
  const placed = useRef(false);
  useEffect(() => {
    if (width > 0 && !placed.current) {
      placed.current = true;
      if (index > 0) scroll.current?.scrollTo({ x: index * width, animated: false });
    }
  }, [width, index]);

  useEffect(() => {
    if (!playing || items.length < 2) return;
    const timer = setInterval(() => goTo(index + 1), play?.interval ?? 3000);
    return () => clearInterval(timer);
  }, [playing, index, items.length, play?.interval, goTo]);

  const settle = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== index && next >= 0 && next < items.length) {
      setIndex(next);
      onIndexChange?.(next);
      AccessibilityInfo.announceForAccessibility(`${next + 1} / ${items.length}`);
    }
  };

  const slideStyle: ViewStyle = stretch
    ? { width, height: "100%" }
    : ratio
      ? { width, aspectRatio: ratio }
      : { width };

  return (
    <View style={[{ gap: theme.space("12") }, stretch ? { flex: 1 } : null, style]} testID={testID}>
      <View
        style={[{ borderRadius: round, overflow: "hidden" }, stretch ? { flex: 1 } : null]}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      >
        <ScrollView
          ref={scroll}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScrollBeginDrag={() => setPlaying(false)}
          onMomentumScrollEnd={settle}
          testID="carousel-pager"
          accessibilityRole="adjustable"
          accessibilityValue={{ min: 1, max: items.length, now: index + 1 }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) =>
            goTo(e.nativeEvent.actionName === "increment" ? index + 1 : index - 1)
          }
        >
          {width > 0 &&
            items.map((item, i) => (
              <View
                // biome-ignore lint/suspicious/noArrayIndexKey: slides keep their order
                key={i}
                style={slideStyle}
                importantForAccessibility={i === index ? "auto" : "no-hide-descendants"}
              >
                {typeof item.slide === "string" ? (
                  <Media
                    src={item.slide}
                    alt={item.alt}
                    aspectRatio={stretch ? undefined : aspectRatio}
                    stretch={stretch}
                    radius="none"
                  />
                ) : isValidElement(item.slide) ? (
                  item.slide
                ) : null}
              </View>
            ))}
        </ScrollView>
        {controls && items.length > 1 && (
          <Row
            position="absolute"
            left="8"
            right="8"
            horizontal="between"
            vertical="center"
            pointerEvents="box-none"
            style={{ top: 0, bottom: 0 }}
          >
            <IconButton
              icon="chevronLeft"
              variant="secondary"
              aria-label={words.previous}
              onClick={() => goTo(index - 1)}
            />
            <IconButton
              icon="chevronRight"
              variant="secondary"
              aria-label={words.next}
              onClick={() => goTo(index + 1)}
            />
          </Row>
        )}
      </View>
      {indicator === "line" && items.length > 1 && (
        <Row gap="4" fillWidth>
          {items.map((_, i) => (
            <Pressable
              // biome-ignore lint/suspicious/noArrayIndexKey: one bar per slide
              key={i}
              accessibilityRole="button"
              accessibilityLabel={words.slide(i + 1)}
              accessibilityState={{ selected: i === index }}
              testID={`carousel-bar-${i}`}
              onPress={() => {
                setPlaying(false);
                goTo(i);
              }}
              hitSlop={12}
              style={{
                flex: 1,
                height: 4,
                borderRadius: 2,
                backgroundColor: theme.color(
                  i === index ? "neutral-solid-strong" : "neutral-alpha-medium",
                ),
              }}
            />
          ))}
        </Row>
      )}
      {indicator === "thumbnail" && items.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Row gap="8">
            {items.map((item, i) => {
              const h = thumbnail?.height ?? 56;
              return (
                <Pressable
                  // biome-ignore lint/suspicious/noArrayIndexKey: one thumbnail per slide
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={item.alt || words.slide(i + 1)}
                  accessibilityState={{ selected: i === index }}
                  onPress={() => {
                    setPlaying(false);
                    goTo(i);
                  }}
                  style={{
                    width: h * (ratio ?? 1),
                    height: h,
                    borderRadius: theme.radius("m"),
                    overflow: "hidden",
                    borderWidth: 2,
                    borderColor: i === index ? theme.color("neutral-border-strong") : "transparent",
                    opacity: i === index ? 1 : 0.6,
                  }}
                >
                  {typeof item.slide === "string" ? (
                    <Media src={item.slide} stretch radius="none" />
                  ) : null}
                </Pressable>
              );
            })}
          </Row>
        </ScrollView>
      )}
    </View>
  );
}

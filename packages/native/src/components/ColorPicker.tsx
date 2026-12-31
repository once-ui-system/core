import { type ReactNode, useId, useMemo, useRef, useState } from "react";
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  PanResponder,
  Pressable,
  View,
  type ViewStyle,
} from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useLabels } from "../labels/useLabels";
import { useTheme } from "../theme/ThemeProvider";
import {
  type ColorFormat,
  detectFormat,
  formatColor,
  type Hsva,
  hsvToRgb,
  parseHsva,
  toHex,
} from "./colorPickerMath";
import { Column, Row } from "./Flex";
import { Input } from "./Input";
import { SegmentedControl } from "./SegmentedControl";
import { Text } from "./Text";

export interface ColorPickerLabels {
  area?: string;
  hue?: string;
  alpha?: string;
  /** Accepted for core's labels: a phone has no screen eyedropper. */
  eyeDropper?: string;
  format?: string;
  red?: string;
  green?: string;
  blue?: string;
  swatches?: string;
  brand?: string;
  accent?: string;
  neutral?: string;
}

export interface ColorPickerProps {
  /** The colour, controlled: hex, `rgb()`/`rgba()` or `oklch()`. */
  value?: string;
  /** The starting colour when the picker keeps its own. Defaults to `#808080`. */
  defaultValue?: string;
  /** Every change, while dragging too, written in the current `format`. */
  onValueChange?: (value: string) => void;
  /** Once a change is done: the finger lifts, a swatch, a typed value. */
  onValueCommit?: (value: string) => void;
  /** Show the opacity track and keep the alpha in the value. */
  supportAlpha?: boolean;
  /** The format the value is written in and the field shows. Defaults to the format of `value`, else hex. */
  format?: ColorFormat;
  /** Called when the person switches format. Without `format`, the picker keeps the choice itself. */
  onFormatChange?: (format: ColorFormat) => void;
  /** Colours offered in the swatch row, after the theme's own. */
  swatches?: string[];
  /** Offer the theme's brand, accent and neutral colours as swatches. Defaults to true. */
  themeSwatches?: boolean;
  /** Accepted for core's JSX: there is no screen eyedropper on a phone. */
  eyeDropper?: boolean;
  disabled?: boolean;
  /** The picker's text, for a translated interface. */
  labels?: ColorPickerLabels;
  style?: ViewStyle;
  testID?: string;
}

const DEFAULT_LABELS: Required<ColorPickerLabels> = {
  area: "Saturation and brightness",
  hue: "Hue",
  alpha: "Opacity",
  eyeDropper: "Pick a colour from the screen",
  format: "Format",
  red: "Red",
  green: "Green",
  blue: "Blue",
  swatches: "Swatches",
  brand: "Brand",
  accent: "Accent",
  neutral: "Neutral",
};

const FORMATS: { label: string; value: ColorFormat }[] = [
  { label: "HEX", value: "hex" },
  { label: "RGB", value: "rgb" },
  { label: "OKLCH", value: "oklch" },
];

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const TRACK = 24;
const THUMB = 22;

/**
 * Core's `ColorPicker` on a phone: a saturation and brightness area, a hue
 * track and an opacity track that follow the finger, a field that reads and
 * writes hex, RGB or OKLCH, and the theme's colours and your own as swatches.
 * Each track is an adjustable element for screen readers.
 */
export function ColorPicker({
  value,
  defaultValue = "#808080",
  onValueChange,
  onValueCommit,
  supportAlpha = false,
  format: formatProp,
  onFormatChange,
  swatches,
  themeSwatches = true,
  eyeDropper: _eyeDropper,
  disabled = false,
  labels: labelsProp,
  style,
  testID,
}: ColorPickerProps) {
  const theme = useTheme();
  const labels = useLabels("colorPicker", DEFAULT_LABELS, labelsProp);
  // Gradient ids are global on the web: one set per picker.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [hsva, setHsva] = useState<Hsva>(
    () => parseHsva(value ?? defaultValue) ?? { h: 0, s: 0, v: 0.5, a: 1 },
  );
  const [ownFormat, setOwnFormat] = useState<ColorFormat>(
    () => detectFormat(value ?? defaultValue) ?? "hex",
  );
  const format = formatProp ?? ownFormat;
  const shown = formatColor(supportAlpha ? hsva : { ...hsva, a: 1 }, format);
  const [draft, setDraft] = useState<string | null>(null);

  // Follow a CHANGED `value` (a reset, an undo), keeping the hue on greys.
  const lastEmitted = useRef<string | undefined>(undefined);
  const [followed, setFollowed] = useState(value);
  if (value !== followed) {
    setFollowed(value);
    if (value !== lastEmitted.current) {
      const next = parseHsva(value, hsva.h);
      if (next) setHsva(next);
    }
  }

  const emit = (next: Hsva, commit: boolean) => {
    setHsva(next);
    const out = formatColor(supportAlpha ? next : { ...next, a: 1 }, format);
    lastEmitted.current = out;
    onValueChange?.(out);
    if (commit) onValueCommit?.(out);
  };
  // The drag handlers are made once; they read the latest colour through this.
  const live = useRef({ hsva, emit });
  live.current = { hsva, emit };

  const hueColor = toHex({ ...hsvToRgb({ h: hsva.h, s: 1, v: 1, a: 1 }), a: 1 });
  const solid = toHex({ ...hsvToRgb({ ...hsva, a: 1 }), a: 1 });
  const radius = theme.radius("m");

  const commitDraft = () => {
    if (draft === null) return;
    const next = parseHsva(draft, hsva.h);
    setDraft(null);
    if (!next) return;
    const typed = detectFormat(draft);
    if (typed && typed !== format && !formatProp) setOwnFormat(typed);
    emit(supportAlpha ? next : { ...next, a: 1 }, true);
  };

  const themeColors = themeSwatches
    ? [
        { color: theme.color("brand-solid-strong"), label: labels.brand },
        { color: theme.color("accent-solid-strong"), label: labels.accent },
        { color: theme.color("neutral-solid-strong"), label: labels.neutral },
      ]
    : [];
  const allSwatches = [
    ...themeColors,
    ...(swatches ?? []).map((color) => ({ color, label: color })),
  ];

  return (
    <Column gap="12" style={[disabled ? { opacity: 0.5 } : null, style] as never} testID={testID}>
      <Surface
        label={labels.area}
        value={`${Math.round(hsva.s * 100)}%, ${Math.round(hsva.v * 100)}%`}
        disabled={disabled}
        testID="color-picker-area"
        height={160}
        onStep={(dir) =>
          live.current.emit(
            { ...live.current.hsva, s: clamp(live.current.hsva.s + dir * 0.05) },
            true,
          )
        }
        onDrag={(x, y, done) =>
          live.current.emit({ ...live.current.hsva, s: clamp(x), v: clamp(1 - y) }, done)
        }
        thumb={{ x: hsva.s, y: 1 - hsva.v, color: solid }}
        radius={radius}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={`white${uid}`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#ffffff" stopOpacity="1" />
              <Stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id={`black${uid}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000000" stopOpacity="0" />
              <Stop offset="1" stopColor="#000000" stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={hueColor} />
          <Rect width="100%" height="100%" fill={`url(#white${uid})`} />
          <Rect width="100%" height="100%" fill={`url(#black${uid})`} />
        </Svg>
      </Surface>

      <Surface
        label={labels.hue}
        value={`${Math.round(hsva.h)}°`}
        disabled={disabled}
        testID="color-picker-hue"
        height={TRACK}
        inset
        onStep={(dir) =>
          live.current.emit(
            { ...live.current.hsva, h: (live.current.hsva.h + dir * 10 + 360) % 360 },
            true,
          )
        }
        onDrag={(x, _y, done) =>
          live.current.emit({ ...live.current.hsva, h: clamp(x) * 359.9 }, done)
        }
        thumb={{ x: hsva.h / 360, y: 0.5, color: hueColor }}
        radius={TRACK / 2}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={`hue${uid}`} x1="0" y1="0" x2="1" y2="0">
              {["#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff", "#ff0000"].map(
                (c, i) => (
                  <Stop key={c + String(i)} offset={String(i / 6)} stopColor={c} />
                ),
              )}
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#hue${uid})`} />
        </Svg>
      </Surface>

      {supportAlpha && (
        <Surface
          label={labels.alpha}
          value={`${Math.round(hsva.a * 100)}%`}
          disabled={disabled}
          testID="color-picker-alpha"
          height={TRACK}
          inset
          onStep={(dir) =>
            live.current.emit(
              { ...live.current.hsva, a: clamp(live.current.hsva.a + dir * 0.05) },
              true,
            )
          }
          onDrag={(x, _y, done) => live.current.emit({ ...live.current.hsva, a: clamp(x) }, done)}
          thumb={{ x: hsva.a, y: 0.5, color: toHex({ ...hsvToRgb(hsva), a: hsva.a }) }}
          radius={TRACK / 2}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={`alpha${uid}`} x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={solid} stopOpacity="0" />
                <Stop offset="1" stopColor={solid} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            {Array.from({ length: 200 }, (_, i) => (
              <Rect
                // biome-ignore lint/suspicious/noArrayIndexKey: a fixed checkerboard
                key={i}
                x={(i >> 1) * 12}
                y={(i & 1) * 12}
                width={12}
                height={12}
                fill={((i >> 1) + (i & 1)) % 2 ? "#cccccc" : "#ffffff"}
              />
            ))}
            <Rect width="100%" height="100%" fill={`url(#alpha${uid})`} />
          </Svg>
        </Surface>
      )}

      <Row gap="8" vertical="center">
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            width: 40,
            height: 40,
            borderRadius: theme.radius("m"),
            backgroundColor: toHex({ ...hsvToRgb(hsva), a: supportAlpha ? hsva.a : 1 }),
            borderWidth: 1,
            borderColor: theme.color("neutral-alpha-medium"),
          }}
        />
        <View style={{ flex: 1 }}>
          <Input
            label={labels.format}
            value={draft ?? shown}
            disabled={disabled}
            autoCapitalize="none"
            autoCorrect={false}
            onValueChange={setDraft}
            onBlur={commitDraft}
            onSubmitEditing={commitDraft}
            testID="color-picker-field"
          />
        </View>
      </Row>
      <SegmentedControl
        buttons={FORMATS}
        value={format}
        disabled={disabled}
        onValueChange={(next) => {
          const f = next as ColorFormat;
          if (!formatProp) setOwnFormat(f);
          onFormatChange?.(f);
          setDraft(null);
          const out = formatColor(supportAlpha ? hsva : { ...hsva, a: 1 }, f);
          lastEmitted.current = out;
          onValueChange?.(out);
          onValueCommit?.(out);
        }}
      />

      {allSwatches.length > 0 && (
        <Column gap="8">
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            {labels.swatches}
          </Text>
          <Row gap="8" wrap>
            {allSwatches.map(({ color, label }) => (
              <Pressable
                key={label + color}
                accessibilityRole="button"
                accessibilityLabel={label}
                disabled={disabled}
                hitSlop={4}
                onPress={() => {
                  const next = parseHsva(color, hsva.h);
                  if (next) emit(supportAlpha ? next : { ...next, a: 1 }, true);
                }}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: color,
                  borderWidth: 1,
                  borderColor: theme.color("neutral-alpha-medium"),
                }}
              />
            ))}
          </Row>
        </Column>
      )}
    </Column>
  );
}

/** A drag surface: the area or a track, with its thumb, adjustable for screen readers. */
function Surface({
  label,
  value,
  disabled,
  height,
  radius,
  thumb,
  onDrag,
  onStep,
  children,
  testID,
  inset = false,
}: {
  inset?: boolean;
  label: string;
  value: string;
  disabled: boolean;
  height: number;
  radius: number;
  thumb: { x: number; y: number; color: string };
  onDrag: (x: number, y: number, done: boolean) => void;
  onStep: (direction: 1 | -1) => void;
  children: ReactNode;
  testID?: string;
}) {
  const size = useRef({ width: 1, height: 1 });
  const origin = useRef({ x: 0, y: 0 });
  const drag = useRef(onDrag);
  const insetRef = useRef(inset);
  insetRef.current = inset;
  drag.current = onDrag;
  const [width, setWidth] = useState(0);

  const at = (e: GestureResponderEvent, done: boolean) => {
    const pad = insetRef.current ? THUMB / 2 : 0;
    const x =
      (e.nativeEvent.pageX - origin.current.x - pad) / Math.max(size.current.width - pad * 2, 1);
    const y = (e.nativeEvent.pageY - origin.current.y) / size.current.height;
    drag.current(clamp(x), clamp(y), done);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: `at` reads refs only.
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: () => !disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          // The surface's own corner on the page, from where the finger landed.
          origin.current = {
            x: e.nativeEvent.pageX - e.nativeEvent.locationX,
            y: e.nativeEvent.pageY - e.nativeEvent.locationY,
          };
          at(e, false);
        },
        onPanResponderMove: (e) => at(e, false),
        onPanResponderRelease: (e) => at(e, true),
      }),
    [disabled],
  );

  return (
    <View
      {...responder.panHandlers}
      onLayout={(e: LayoutChangeEvent) => {
        size.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
        setWidth(e.nativeEvent.layout.width);
      }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      accessibilityState={{ disabled }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => onStep(e.nativeEvent.actionName === "increment" ? 1 : -1)}
      testID={testID}
      style={{ height, width: "100%" }}
    >
      <View style={{ flex: 1, borderRadius: radius, overflow: "hidden" }} pointerEvents="none">
        {children}
      </View>
      {width > 0 && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            // On a track the thumb stays inside its rounded ends.
            left: inset ? clamp(thumb.x) * (width - THUMB) : clamp(thumb.x) * width - THUMB / 2,
            top: clamp(thumb.y) * height - THUMB / 2,
            width: THUMB,
            height: THUMB,
            borderRadius: THUMB / 2,
            borderWidth: 3,
            borderColor: "#ffffff",
            backgroundColor: thumb.color,
            shadowColor: "#000000",
            shadowOpacity: 0.3,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 1 },
            elevation: 3,
          }}
        />
      )}
    </View>
  );
}

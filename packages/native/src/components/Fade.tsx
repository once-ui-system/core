import { forwardRef } from "react";
import { View, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Mask, Path, Pattern, Rect, Stop } from "react-native-svg";
import { useTheme } from "../theme/ThemeProvider";
import type { Colors, SpacingToken } from "../types";
import { useGradientId } from "./charts/Swatch";
import { parseColor } from "./colorPickerMath";
import { type FlexProps, flexStyle, wrapText } from "./Flex";
import type { RefComponent, ViewRef } from "./refs";

export type BaseColor = Colors | "surface" | "overlay" | "page" | "transparent";

export interface FadeProps extends FlexProps {
  /** Where it fades to: `"bottom"` is solid at the top and clear at the bottom. */
  to?: "bottom" | "top" | "left" | "right";
  /** The solid end. Match it to the background it blends into; the page by default. */
  base?: BaseColor;
  /** A dot screen over the gradient; `size` is the space between dots. */
  pattern?: { display?: boolean; size?: SpacingToken };
}

const DIRECTION = {
  bottom: { x1: "0", y1: "0", x2: "0", y2: "1" },
  top: { x1: "0", y1: "1", x2: "0", y2: "0" },
  right: { x1: "0", y1: "0", x2: "1", y2: "0" },
  left: { x1: "1", y1: "0", x2: "0", y2: "0" },
} as const;

/** Core's mask over its gradient: solid for the first fifth, then clear at the end. */
const mask = (at: number) => (at <= 0.2 ? 1 : (1 - at) / 0.8);
const STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1];

/** One tile of the dot screen: a square with a hole of radius 1 in its middle. */
const screen = (size: number) =>
  `M0 0H${size}V${size}H0ZM${size / 2 - 1} ${size / 2}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z`;

const RADII = [
  "borderRadius",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
] as const satisfies (keyof ViewStyle)[];

/**
 * Core's `Fade`: a gradient from a background colour to clear, for the edge of
 * a scrolling list or text over a photo. It is drawn behind its children and
 * lets touches through to what it covers. Phones have no backdrop blur, so
 * core's `blur` is left out.
 */
export const Fade: RefComponent<FadeProps, ViewRef> = forwardRef<ViewRef, FadeProps>(function Fade(
  { to = "bottom", base = "page", pattern, children, ...props },
  ref,
) {
  const theme = useTheme();
  const id = useGradientId("fade");
  const { style, rest, userStyle, hidden } = flexStyle(theme, {
    fillWidth: true,
    pointerEvents: "box-none",
    ...props,
  });
  if (hidden) return null;

  // The gradient's stops carry their own opacity, so a translucent base (an
  // alpha token) is split into its colour and its alpha.
  const token = theme.background(base);
  const parsed = parseColor(token);
  const color = parsed
    ? `rgb(${Math.round(parsed.r)}, ${Math.round(parsed.g)}, ${Math.round(parsed.b)})`
    : token;
  const alpha = parsed?.a ?? (base === "transparent" ? 0 : 1);

  const radii: ViewStyle = {};
  for (const key of RADII) {
    if (style[key] !== undefined) Object.assign(radii, { [key]: style[key] });
  }
  const dots = theme.space(pattern?.size ?? "4");

  return (
    <View ref={ref} {...rest} style={[style, userStyle]}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        aria-hidden
        style={[
          { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, overflow: "hidden" },
          radii,
        ]}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={id} {...DIRECTION[to]}>
              {STOPS.map((at) => (
                <Stop
                  key={at}
                  offset={at}
                  stopColor={color}
                  stopOpacity={alpha * mask(at) * (1 - at)}
                />
              ))}
            </LinearGradient>
            {pattern?.display && (
              <>
                <LinearGradient id={`${id}m`} {...DIRECTION[to]}>
                  {STOPS.map((at) => (
                    <Stop key={at} offset={at} stopColor="#fff" stopOpacity={mask(at)} />
                  ))}
                </LinearGradient>
                <Mask id={`${id}e`}>
                  <Rect width="100%" height="100%" fill={`url(#${id}m)`} />
                </Mask>
                <Pattern id={`${id}d`} width={dots} height={dots} patternUnits="userSpaceOnUse">
                  <Path d={screen(dots)} fill={color} fillOpacity={alpha} fillRule="evenodd" />
                </Pattern>
              </>
            )}
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
          {pattern?.display && (
            <Rect width="100%" height="100%" fill={`url(#${id}d)`} mask={`url(#${id}e)`} />
          )}
        </Svg>
      </View>
      {wrapText(children)}
    </View>
  );
});

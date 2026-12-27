import type { CSSProperties, ElementType, HTMLAttributes, Ref } from "react";
import type { GridBreakpointProps, GridLayoutProps, GridProps } from "../interfaces.js";
import { warnRemMaxWidth } from "../internal/remHabit.js";
import type { ColorScheme, ColorWeight } from "../types.js";
import { alphaColorStyle } from "../utils/colorAlpha.js";
import { cursorProps } from "../utils/cursor.js";
import classNames from "../utils/cx.js";
import {
  BELOW_HEADER,
  breakpointSizes,
  elementReset,
  hiddenAboveBreakpoints,
  isCSSUnit,
  isZeroLength,
  offsetClasses,
  offsetValue,
  scrollsOn,
  sizeValue,
  spacingClass,
  spacingClasses,
  spacingValue,
  textClasses,
  themeAttributes,
  translateTransform,
  withTokenLengths,
} from "../utils/layoutClasses.js";
import { numericSpacingStyle } from "../utils/spacingStyle.js";

/** What the two halves of Grid take; `Grid` is the typed face. */
export type ServerGridProps = GridLayoutProps &
  Omit<HTMLAttributes<HTMLElement>, keyof GridLayoutProps> & { as?: ElementType };

/**
 * Every class one breakpoint object resolves to.
 *
 * `Grid` used to send any breakpoint prop to the client component, which needs
 * a `LayoutProvider` and lays the grid out only after an effect. The classes
 * were already there — `.m-grid-columns-2` and its siblings are generated for every
 * breakpoint, and `ClientGrid` relied on them itself — so a breakpoint object
 * whose values all have one renders here now, under the same rule `Flex` uses.
 * This writes the same families `ServerFlex` does for its breakpoints, `xl`
 * included, plus the grid's own `columns` and `rows`.
 */
function breakpointClasses(
  breakpoint: string,
  props: GridBreakpointProps | undefined,
  hiddenAbove = false,
): (string | false | undefined)[] {
  if (!props) return [];
  return [
    ...spacingClasses(breakpoint, props),
    props.position && `${breakpoint}-position-${props.position}`,
    props.hide === true && `${breakpoint}-grid-hide`,
    // A show class only undoes a wider hide, so it is emitted only under one.
    props.hide === false && hiddenAbove && `${breakpoint}-grid-show`,
    props.columns && `${breakpoint}-grid-columns-${props.columns}`,
    props.rows && `${breakpoint}-rows-${props.rows}`,
    props.overflow && `${breakpoint}-overflow-${props.overflow}`,
    props.overflowX && `${breakpoint}-overflow-x-${props.overflowX}`,
    props.overflowY && `${breakpoint}-overflow-y-${props.overflowY}`,
    props.scrollbar && `${breakpoint}-scrollbar-${props.scrollbar}`,
    ...offsetClasses(breakpoint, props),
    props.pointerEvents && `${breakpoint}-pointer-events-${props.pointerEvents}`,
    props.opacity !== undefined && `${breakpoint}-opacity-${props.opacity}`,
    props.zIndex !== undefined && `${breakpoint}-z-index-${props.zIndex}`,
    props.transition && `${breakpoint}-transition-${props.transition}`,
  ];
}

/** `${family}-${weight}-${size}` as its three font classes. */
function variantClasses(variant: string): string[] {
  const parts = variant.split("-");
  const size = parts.pop();
  const weight = parts.pop();
  return [`font-${parts.join("-")}`, `font-${weight}`, `font-${size}`];
}

const ServerGrid = ({
  ref,
  as: Component = "div",
  inline,
  columns,
  rows,
  minColumnWidth,
  gap,
  position = "relative",
  xl,
  l,
  m,
  s,
  xs,
  hide,
  aspectRatio,
  align,
  textVariant,
  padding,
  paddingLeft,
  paddingRight,
  paddingTop,
  paddingBottom,
  paddingX,
  paddingY,
  margin,
  marginLeft,
  marginRight,
  marginTop,
  marginBottom,
  marginX,
  marginY,
  showIn,
  width,
  height,
  maxWidth,
  minWidth,
  minHeight,
  maxHeight,
  top,
  right,
  bottom,
  left,
  translateX,
  translateY,
  fit,
  fill,
  fillWidth = false,
  fillHeight = false,
  fitWidth,
  fitHeight,
  background,
  solid,
  opacity,
  transition,
  pointerEvents,
  border,
  borderTop,
  borderRight,
  borderBottom,
  borderLeft,
  borderX,
  borderY,
  borderStyle,
  borderWidth,
  radius,
  topRadius,
  rightRadius,
  bottomRadius,
  leftRadius,
  topLeftRadius,
  topRightRadius,
  bottomLeftRadius,
  bottomRightRadius,
  overflow,
  overflowX,
  overflowY,
  scrollbar = "minimal",
  cursor,
  zIndex,
  shadow,
  emphasis,
  userSelect,
  blendMode,
  blur,
  backdropBlur,
  theme,
  themeBorder,
  themeSolid,
  themeSurface,
  className,
  style,
  children,
  ...rest
}: ServerGridProps & { ref?: Ref<HTMLElement> }) => {
  warnRemMaxWidth("Grid", maxWidth);

  // Cascade breakpoints: larger breakpoint styles flow down to smaller ones
  // Order: xl > l > m > s > xs
  // `xl` leads the cascade; the code used to start at `l` and drop it.
  const cascadedXl = xl ? { ...xl } : undefined;
  const cascadedL = l || cascadedXl ? { ...cascadedXl, ...l } : undefined;
  const cascadedM = m ? { ...cascadedL, ...m } : cascadedL;
  const cascadedS = s ? { ...cascadedM, ...s } : cascadedM;
  const cascadedXs = xs ? { ...cascadedS, ...xs } : cascadedS;
  const hiddenAbove = hiddenAboveBreakpoints(hide, [cascadedXl, cascadedL, cascadedM, cascadedS]);

  const generateDynamicClass = (type: string, value: string | "-1" | undefined) => {
    if (!value) return undefined;

    // See ServerFlex: `transparent` is a value of background and solid as
    // well as border, so the class has to follow the type.
    if (value === "transparent") {
      return `transparent-${type}`;
    }

    // A value with an opacity, `brand/12` or `brand-strong/40`, has no class:
    // `alphaColorStyle` writes it inline.
    if (value.includes("/")) return undefined;

    if (["surface", "floating", "page", "overlay", "gradient"].includes(value)) {
      return `${value}-${type}`;
    }

    const parts = value.split("-");
    if (parts.includes("alpha")) {
      const [scheme, , weight] = parts;
      return `${scheme}-${type}-alpha-${weight}`;
    }

    const [scheme, weight] = value.split("-") as [ColorScheme, ColorWeight];
    return `${scheme}-${type}-${weight}`;
  };

  // Auto-fit: one class, with the width as a custom property beside it, so
  // any px number or CSS length works without a class per size and the grid stays
  // a server component.
  const minColumnWidthValue = sizeValue(minColumnWidth, "width");

  const cursorProp = cursorProps(cursor);

  const text = textClasses(align, undefined);

  let classes = classNames(
    ...text.classes,
    position && `position-${position}`,
    inline ? "display-inline-grid" : "display-grid",
    elementReset(Component),
    hide && "grid-hide",
    fit && "fit",
    fitWidth && "fit-width",
    fitHeight && "fit-height",
    fill && "fill",
    (fillWidth || maxWidth) && "fill-width",
    maxWidth && ["xs", "s", "m", "l", "xl"].includes(maxWidth as string) && `max-width-${maxWidth}`,
    (fillHeight || maxHeight) && "fill-height",
    height === BELOW_HEADER && "height-below-header",
    minHeight === BELOW_HEADER && "min-height-below-header",
    isZeroLength(minWidth) && "min-width-0",
    isZeroLength(minHeight) && "min-height-0",
    maxHeight === BELOW_HEADER && "max-height-below-header",
    minColumnWidthValue ? "grid-columns-auto-fit" : columns && `grid-columns-${columns}`,
    // Taken out of the props here, so it never reaches the DOM as a `rows`
    // attribute, which is where it used to end up.
    rows && `rows-${rows}`,
    overflow && `overflow-${overflow}`,
    overflowX && `overflow-x-${overflowX}`,
    overflowY && `overflow-y-${overflowY}`,
    (scrollsOn(overflow) || scrollsOn(overflowX) || scrollsOn(overflowY)) &&
      `scrollbar-${scrollbar}`,
    spacingClass("padding", padding),
    spacingClass("padding-left", paddingLeft),
    spacingClass("padding-right", paddingRight),
    spacingClass("padding-top", paddingTop),
    spacingClass("padding-bottom", paddingBottom),
    spacingClass("padding-x", paddingX),
    spacingClass("padding-y", paddingY),
    spacingClass("margin", margin),
    spacingClass("margin-left", marginLeft),
    spacingClass("margin-right", marginRight),
    spacingClass("margin-top", marginTop),
    spacingClass("margin-bottom", marginBottom),
    spacingClass("margin-x", marginX),
    spacingClass("margin-y", marginY),
    spacingClass("g", gap),
    typeof top === "string" && !isCSSUnit(top) && top && `offset-top-${top}`,
    typeof right === "string" && !isCSSUnit(right) && right && `offset-right-${right}`,
    typeof bottom === "string" && !isCSSUnit(bottom) && bottom && `offset-bottom-${bottom}`,
    typeof left === "string" && !isCSSUnit(left) && left && `offset-left-${left}`,
    generateDynamicClass("background", background),
    generateDynamicClass("solid", solid),
    // Handle border color: boolean uses default-border, string uses dynamic class
    (border === true ||
      borderTop === true ||
      borderRight === true ||
      borderBottom === true ||
      borderLeft === true ||
      borderX === true ||
      borderY === true) &&
      "default-border",
    typeof border === "string" && generateDynamicClass("border", border),
    typeof borderTop === "string" && generateDynamicClass("border", borderTop),
    typeof borderRight === "string" && generateDynamicClass("border", borderRight),
    typeof borderBottom === "string" && generateDynamicClass("border", borderBottom),
    typeof borderLeft === "string" && generateDynamicClass("border", borderLeft),
    typeof borderX === "string" && generateDynamicClass("border", borderX),
    typeof borderY === "string" && generateDynamicClass("border", borderY),
    (border || borderTop || borderRight || borderBottom || borderLeft || borderX || borderY) &&
      !borderStyle &&
      "border-solid",
    border && !borderWidth && `border-1`,
    (borderTop || borderRight || borderBottom || borderLeft || borderX || borderY) &&
      "border-reset",
    borderTop && "border-top-1",
    borderRight && "border-right-1",
    borderBottom && "border-bottom-1",
    borderLeft && "border-left-1",
    borderX && "border-x-1",
    borderY && "border-y-1",
    borderWidth && `border-${borderWidth}`,
    borderStyle && `border-${borderStyle}`,
    radius === "full" ? "radius-full" : radius && `radius-${radius}`,
    topRadius && `radius-${topRadius}-top`,
    rightRadius && `radius-${rightRadius}-right`,
    bottomRadius && `radius-${bottomRadius}-bottom`,
    leftRadius && `radius-${leftRadius}-left`,
    topLeftRadius && `radius-${topLeftRadius}-top-left`,
    topRightRadius && `radius-${topRightRadius}-top-right`,
    bottomLeftRadius && `radius-${bottomLeftRadius}-bottom-left`,
    bottomRightRadius && `radius-${bottomRightRadius}-bottom-right`,
    pointerEvents && `pointer-events-${pointerEvents}`,
    transition && `transition-${transition}`,
    shadow && `shadow-${shadow}`,
    emphasis && "fx-emphasis",
    emphasis && `fx-emphasis-${emphasis === true ? "glow" : emphasis}`,
    zIndex && `z-index-${zIndex}`,
    // The preset's three classes, as Flex writes them. 2.x typed
    // `textVariant` here and never applied it.
    ...(textVariant ? variantClasses(textVariant) : []),
    cursorProp.className,
    userSelect && `user-select-${userSelect}`,
    blendMode && `blend-mode-${blendMode}`,
    typeof blur === "string" && !isCSSUnit(blur) && `blur-${blur}`,
    typeof backdropBlur === "string" && !isCSSUnit(backdropBlur) && `backdrop-blur-${backdropBlur}`,
    showIn === "dark" && "dark-grid",
    showIn === "light" && "light-grid",
    className,
  );

  const sizes = breakpointSizes([
    ["xl", cascadedXl],
    ["l", cascadedL],
    ["m", cascadedM],
    ["s", cascadedS],
    ["xs", cascadedXs],
  ]);

  classes +=
    " " +
    classNames(
      ...sizes.classes,
      ...breakpointClasses("xl", cascadedXl, hiddenAbove.xl),
      ...breakpointClasses("l", cascadedL, hiddenAbove.l),
      ...breakpointClasses("m", cascadedM, hiddenAbove.m),
      ...breakpointClasses("s", cascadedS, hiddenAbove.s),
      ...breakpointClasses("xs", cascadedXs, hiddenAbove.xs),
    );

  // A spacing token as well as a number or a CSS unit, as on ServerFlex.
  const transform = translateTransform(translateX, translateY);

  const combinedStyle: CSSProperties = {
    ...alphaColorStyle({
      background,
      solid,
      border,
      borderTop,
      borderRight,
      borderBottom,
      borderLeft,
      borderX,
      borderY,
    }),
    maxWidth: ["xs", "s", "m", "l", "xl"].includes(maxWidth as string)
      ? undefined
      : sizeValue(maxWidth, "width"),
    minWidth: isZeroLength(minWidth) ? undefined : sizeValue(minWidth, "width"),
    minHeight: isZeroLength(minHeight) ? undefined : sizeValue(minHeight, "height"),
    maxHeight: sizeValue(maxHeight, "height"),
    width: sizeValue(width, "width"),
    height: sizeValue(height, "height"),
    aspectRatio: aspectRatio,
    ...text.style,
    cursor: cursorProp.style,
    ...numericSpacingStyle({
      padding,
      paddingX,
      paddingY,
      paddingTop,
      paddingRight,
      paddingBottom,
      paddingLeft,
      margin,
      marginX,
      marginY,
      marginTop,
      marginRight,
      marginBottom,
      marginLeft,
    }),
    gap: spacingValue(gap),
    top: offsetValue(top),
    right: offsetValue(right),
    bottom: offsetValue(bottom),
    left: offsetValue(left),
    transform,
    // A size is a class; a number is inline, and has no class to reach for.
    filter: spacingValue(blur) ? `blur(${spacingValue(blur)})` : undefined,
    ...(spacingValue(backdropBlur) && {
      WebkitBackdropFilter: `blur(${spacingValue(backdropBlur)})`,
      backdropFilter: `blur(${spacingValue(backdropBlur)})`,
    }),
    ...(minColumnWidthValue && { "--grid-min-column-width": minColumnWidthValue }),
    ...sizes.style,
    ...style,
  };

  return (
    <Component
      ref={ref}
      {...(Component === "button" && { type: "button" })}
      className={classes}
      style={withTokenLengths(combinedStyle)}
      {...cursorProp.attributes}
      {...rest}
      {...themeAttributes({ theme, themeBorder, themeSolid, themeSurface })}
    >
      {children}
    </Component>
  );
};

ServerGrid.displayName = "ServerGrid";

export type { GridProps };
export { ServerGrid };

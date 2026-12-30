import type { CSSProperties, ElementType, HTMLAttributes, Ref } from "react";
import type { FlexLayoutProps } from "../interfaces.js";
import { warnRemMaxWidth } from "../internal/remHabit.js";
import { type ColorScheme, type ColorWeight, SpacingToken, type TextVariant } from "../types.js";
import { alphaColorStyle } from "../utils/colorAlpha.js";
import { cursorProps } from "../utils/cursor.js";
import classNames from "../utils/cx.js";
import {
  BELOW_HEADER,
  breakpointSizes,
  crossAxisClass,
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

/**
 * What the two halves of Flex take: the layout props, plus the attributes of
 * whatever element `as` names, typed loosely here. `Flex` is the typed face.
 */
export type ServerFlexProps = FlexLayoutProps &
  Omit<HTMLAttributes<HTMLElement>, keyof FlexLayoutProps> & { as?: ElementType };

/**
 * The style without its unset keys, or `undefined` when none is set. React
 * writes every key of a style object on mount, an unset one as an empty
 * string, so the ~25 keys a Flex resolves cost ~25 DOM style writes per
 * element even when all of them are unset.
 */
function definedStyle(style: CSSProperties): CSSProperties | undefined {
  let out: Record<string, unknown> | undefined;
  for (const key in style) {
    const value = (style as Record<string, unknown>)[key];
    if (value === undefined || value === null) continue;
    out ??= {};
    out[key] = value;
  }
  return out as CSSProperties | undefined;
}

const ServerFlex = ({
  ref,
  as: Component = "div",
  inline,
  hide,
  showIn,
  direction,
  xl,
  l,
  m,
  s,
  xs,
  wrap = false,
  horizontal,
  vertical,
  flex,
  textVariant,
  onBackground,
  onSolid,
  align,
  top,
  right,
  bottom,
  left,
  translateX,
  translateY,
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
  gap,
  position = "relative",
  center,
  width,
  height,
  maxWidth,
  minWidth,
  minHeight,
  maxHeight,
  scrollbar = "minimal",
  fit = false,
  fitWidth = false,
  fitHeight = false,
  fill = false,
  fillWidth = false,
  fillHeight = false,
  aspectRatio,
  transition,
  background,
  solid,
  opacity,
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
  zIndex,
  shadow,
  emphasis,
  cursor,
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
}: ServerFlexProps & { ref?: Ref<HTMLElement> }) => {
  // Prop-misuse hints are for development; production logged them on every render.
  warnRemMaxWidth("Flex", maxWidth);

  if (process.env.NODE_ENV !== "production" && onBackground && onSolid) {
    console.warn(
      "You cannot use both 'onBackground' and 'onSolid' props simultaneously. Only one will be applied.",
    );
  }

  if (process.env.NODE_ENV !== "production" && background && solid) {
    console.warn(
      "You cannot use both 'background' and 'solid' props simultaneously. Only one will be applied.",
    );
  }

  // Cascade breakpoints: larger breakpoint styles flow down to smaller ones
  // Order: xl > l > m > s > xs
  // `xl` leads the cascade, as the comment above always claimed it did — the
  // code used to start at `l` and drop it on the floor, so an `xl` object
  // only ever reached the client component.
  const cascadedXl = xl ? { direction, ...xl } : { direction };
  const cascadedL = l ? { ...cascadedXl, ...l } : cascadedXl;
  const cascadedM = m ? { ...cascadedL, ...m } : cascadedL;
  const cascadedS = s ? { ...cascadedM, ...s } : cascadedM;
  const cascadedXs = xs ? { ...cascadedS, ...xs } : cascadedS;
  // A show class only undoes a wider hide, so it is emitted only under one:
  // `s={{ hide: open }}` with `open` false must not hide the element on desktop.
  const hiddenAbove = hiddenAboveBreakpoints(hide, [cascadedXl, cascadedL, cascadedM, cascadedS]);

  const getVariantClasses = (variant: TextVariant) => {
    const parts = variant.split("-");
    const size = parts.pop()!;
    const weight = parts.pop()!;
    const fontType = parts.join("-");
    return [`font-${fontType}`, `font-${weight}`, `font-${size}`];
  };

  const variantClasses = textVariant ? getVariantClasses(textVariant) : [];

  let colorClass = "";
  if (onBackground) {
    const [scheme, weight] = onBackground.split("-") as [ColorScheme, ColorWeight];
    colorClass = `${scheme}-on-background-${weight}`;
  } else if (onSolid) {
    const [scheme, weight] = onSolid.split("-") as [ColorScheme, ColorWeight];
    colorClass = `${scheme}-on-solid-${weight}`;
  }

  const generateDynamicClass = (type: string, value: string | undefined) => {
    if (!value) return undefined;

    // Not hardcoded to `border`: this helper is called for background and
    // solid too, and returning the border class for them applied nothing to
    // the background while clearing the border the author asked for.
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

  const cursorProp = cursorProps(cursor);
  const text = textClasses(align, undefined);

  let classes = classNames(
    ...text.classes,
    inline ? "display-inline-flex" : "display-flex",
    elementReset(Component),
    position && `position-${position}`,
    hide && "flex-hide",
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
    gap === "-1"
      ? direction === "column" || direction === "column-reverse"
        ? "g-vertical--1"
        : "g-horizontal--1"
      : spacingClass("g", gap),
    typeof top === "string" && !isCSSUnit(top) && top
      ? `offset-top-${top}`
      : position === "sticky" && top === undefined
        ? "offset-top-0"
        : undefined,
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
    border && !borderWidth && "border-1",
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
    direction && `flex-${direction}`,
    pointerEvents && `pointer-events-${pointerEvents}`,
    transition && `transition-${transition}`,
    opacity !== undefined && `opacity-${opacity}`,
    wrap && "flex-wrap",
    overflow && `overflow-${overflow}`,
    overflowX && `overflow-x-${overflowX}`,
    overflowY && `overflow-y-${overflowY}`,
    (scrollsOn(overflow) || scrollsOn(overflowX) || scrollsOn(overflowY)) &&
      `scrollbar-${scrollbar}`,
    flex && `flex-${flex}`,
    horizontal &&
      (direction === "row" || direction === "row-reverse" || direction === undefined
        ? `justify-${horizontal}`
        : `align-${horizontal}`),
    vertical && crossAxisClass("", vertical, direction),
    center && "center",
    fit && "fit",
    fitWidth && "fit-width",
    fitHeight && "fit-height",
    fill && "fill",
    // `minWidth={0}` is the class too, not an inline `min-width: 0px`.
    ((fillWidth && !minWidth) || isZeroLength(minWidth)) && "min-width-0",
    ((fillHeight && !minHeight) || isZeroLength(minHeight)) && "min-height-0",
    fill && "min-height-0",
    fill && "min-width-0",
    (fillWidth || maxWidth) && "fill-width",
    maxWidth && ["xs", "s", "m", "l", "xl"].includes(maxWidth as string) && `max-width-${maxWidth}`,
    (fillHeight || maxHeight) && "fill-height",
    height === BELOW_HEADER && "height-below-header",
    minHeight === BELOW_HEADER && "min-height-below-header",
    maxHeight === BELOW_HEADER && "max-height-below-header",
    shadow && `shadow-${shadow}`,
    emphasis && "fx-emphasis",
    emphasis && `fx-emphasis-${emphasis === true ? "glow" : emphasis}`,
    zIndex !== undefined && `z-index-${zIndex}`,
    cursorProp.className,
    userSelect && `user-select-${userSelect}`,
    blendMode && `blend-mode-${blendMode}`,
    typeof blur === "string" && !isCSSUnit(blur) && `blur-${blur}`,
    typeof backdropBlur === "string" && !isCSSUnit(backdropBlur) && `backdrop-blur-${backdropBlur}`,
    showIn === "dark" && "dark-flex",
    showIn === "light" && "light-flex",
    colorClass,
    className,
    ...variantClasses,
  );

  // Without a breakpoint object every cascaded step holds only `direction`,
  // which writes no class here, so the whole pass is skipped: it is most of a
  // Flex's render cost, and most Flexes have no breakpoint object.
  let sizes: Record<string, string> | undefined;
  if (xl || l || m || s || xs) {
    const breakpoint = breakpointSizes([
      ["xl", cascadedXl],
      ["l", cascadedL],
      ["m", cascadedM],
      ["s", cascadedS],
      ["xs", cascadedXs],
    ]);
    sizes = breakpoint.style;
    classes +=
      " " +
      classNames(
        ...breakpoint.classes,
        ...spacingClasses("xl", cascadedXl),
        ...spacingClasses("l", cascadedL),
        ...spacingClasses("m", cascadedM),
        ...spacingClasses("s", cascadedS),
        ...spacingClasses("xs", cascadedXs),
        // Offsets cascade with the rest. Only a static step is a class
        // (`.m-top-16`); a px number or a CSS length is inline, on ClientFlex.
        ...offsetClasses("xl", cascadedXl),
        ...offsetClasses("l", cascadedL),
        ...offsetClasses("m", cascadedM),
        ...offsetClasses("s", cascadedS),
        ...offsetClasses("xs", cascadedXs),
        cascadedXl?.position && `xl-position-${cascadedXl.position}`,
        cascadedL?.position && `l-position-${cascadedL.position}`,
        cascadedM?.position && `m-position-${cascadedM.position}`,
        cascadedS?.position && `s-position-${cascadedS.position}`,
        cascadedXs?.position && `xs-position-${cascadedXs.position}`,
        cascadedXl?.hide === true && "xl-flex-hide",
        cascadedXl?.hide === false && hiddenAbove.xl && "xl-flex-show",
        cascadedL?.hide === true && "l-flex-hide",
        cascadedL?.hide === false && hiddenAbove.l && "l-flex-show",
        cascadedM?.hide === true && "m-flex-hide",
        cascadedM?.hide === false && hiddenAbove.m && "m-flex-show",
        cascadedS?.hide === true && "s-flex-hide",
        cascadedS?.hide === false && hiddenAbove.s && "s-flex-show",
        cascadedXs?.hide === true && "xs-flex-hide",
        cascadedXs?.hide === false && hiddenAbove.xs && "xs-flex-show",
        xl?.direction && `xl-flex-${xl.direction}`,
        l?.direction && `l-flex-${l.direction}`,
        m?.direction && `m-flex-${m.direction}`,
        s?.direction && `s-flex-${s.direction}`,
        xs?.direction && `xs-flex-${xs.direction}`,
        cascadedL?.horizontal &&
          (cascadedL?.direction === "row" ||
          cascadedL?.direction === "row-reverse" ||
          cascadedL?.direction === undefined
            ? `l-justify-${cascadedL.horizontal}`
            : `l-align-${cascadedL.horizontal}`),
        cascadedL?.vertical && crossAxisClass("l-", cascadedL.vertical, cascadedL.direction),
        cascadedM?.horizontal &&
          (cascadedM?.direction === "row" ||
          cascadedM?.direction === "row-reverse" ||
          cascadedM?.direction === undefined
            ? `m-justify-${cascadedM.horizontal}`
            : `m-align-${cascadedM.horizontal}`),
        cascadedM?.vertical && crossAxisClass("m-", cascadedM.vertical, cascadedM.direction),
        cascadedS?.horizontal &&
          (cascadedS?.direction === "row" ||
          cascadedS?.direction === "row-reverse" ||
          cascadedS?.direction === undefined
            ? `s-justify-${cascadedS.horizontal}`
            : `s-align-${cascadedS.horizontal}`),
        cascadedS?.vertical && crossAxisClass("s-", cascadedS.vertical, cascadedS.direction),
        cascadedXs?.horizontal &&
          (cascadedXs?.direction === "row" ||
          cascadedXs?.direction === "row-reverse" ||
          cascadedXs?.direction === undefined
            ? `xs-justify-${cascadedXs.horizontal}`
            : `xs-align-${cascadedXs.horizontal}`),
        cascadedXs?.vertical && crossAxisClass("xs-", cascadedXs.vertical, cascadedXs.direction),
        // Additional class-based properties. `xl` leads, as it does for spacing:
        // without it an `xl={{ overflow }}` reached every narrower step and
        // missed its own.
        cascadedXl?.overflow && `xl-overflow-${cascadedXl.overflow}`,
        cascadedL?.overflow && `l-overflow-${cascadedL.overflow}`,
        cascadedM?.overflow && `m-overflow-${cascadedM.overflow}`,
        cascadedS?.overflow && `s-overflow-${cascadedS.overflow}`,
        cascadedXs?.overflow && `xs-overflow-${cascadedXs.overflow}`,
        cascadedXl?.overflowX && `xl-overflow-x-${cascadedXl.overflowX}`,
        cascadedL?.overflowX && `l-overflow-x-${cascadedL.overflowX}`,
        cascadedM?.overflowX && `m-overflow-x-${cascadedM.overflowX}`,
        cascadedS?.overflowX && `s-overflow-x-${cascadedS.overflowX}`,
        cascadedXs?.overflowX && `xs-overflow-x-${cascadedXs.overflowX}`,
        cascadedXl?.overflowY && `xl-overflow-y-${cascadedXl.overflowY}`,
        cascadedL?.overflowY && `l-overflow-y-${cascadedL.overflowY}`,
        cascadedM?.overflowY && `m-overflow-y-${cascadedM.overflowY}`,
        cascadedS?.overflowY && `s-overflow-y-${cascadedS.overflowY}`,
        cascadedXs?.overflowY && `xs-overflow-y-${cascadedXs.overflowY}`,
        cascadedXl?.wrap !== undefined && `xl-flex-${cascadedXl.wrap ? "wrap" : "nowrap"}`,
        cascadedL?.wrap !== undefined && `l-flex-${cascadedL.wrap ? "wrap" : "nowrap"}`,
        cascadedM?.wrap !== undefined && `m-flex-${cascadedM.wrap ? "wrap" : "nowrap"}`,
        cascadedS?.wrap !== undefined && `s-flex-${cascadedS.wrap ? "wrap" : "nowrap"}`,
        cascadedXs?.wrap !== undefined && `xs-flex-${cascadedXs.wrap ? "wrap" : "nowrap"}`,
        cascadedL?.flex && `l-flex-${cascadedL.flex}`,
        cascadedM?.flex && `m-flex-${cascadedM.flex}`,
        cascadedS?.flex && `s-flex-${cascadedS.flex}`,
        cascadedXs?.flex && `xs-flex-${cascadedXs.flex}`,
        cascadedL?.align && `l-align-${cascadedL.align}`,
        cascadedM?.align && `m-align-${cascadedM.align}`,
        cascadedS?.align && `s-align-${cascadedS.align}`,
        cascadedXs?.align && `xs-align-${cascadedXs.align}`,
        cascadedL?.scrollbar && `l-scrollbar-${cascadedL.scrollbar}`,
        cascadedM?.scrollbar && `m-scrollbar-${cascadedM.scrollbar}`,
        cascadedS?.scrollbar && `s-scrollbar-${cascadedS.scrollbar}`,
        cascadedXs?.scrollbar && `xs-scrollbar-${cascadedXs.scrollbar}`,
        cascadedL?.pointerEvents && `l-pointer-events-${cascadedL.pointerEvents}`,
        cascadedM?.pointerEvents && `m-pointer-events-${cascadedM.pointerEvents}`,
        cascadedS?.pointerEvents && `s-pointer-events-${cascadedS.pointerEvents}`,
        cascadedXs?.pointerEvents && `xs-pointer-events-${cascadedXs.pointerEvents}`,
        cascadedL?.opacity !== undefined && `l-opacity-${cascadedL.opacity}`,
        cascadedM?.opacity !== undefined && `m-opacity-${cascadedM.opacity}`,
        cascadedS?.opacity !== undefined && `s-opacity-${cascadedS.opacity}`,
        cascadedXs?.opacity !== undefined && `xs-opacity-${cascadedXs.opacity}`,
        cascadedL?.zIndex !== undefined && `l-z-index-${cascadedL.zIndex}`,
        cascadedM?.zIndex !== undefined && `m-z-index-${cascadedM.zIndex}`,
        cascadedS?.zIndex !== undefined && `s-z-index-${cascadedS.zIndex}`,
        cascadedXs?.zIndex !== undefined && `xs-z-index-${cascadedXs.zIndex}`,
        cascadedL?.transition && `l-transition-${cascadedL.transition}`,
        cascadedM?.transition && `m-transition-${cascadedM.transition}`,
        cascadedS?.transition && `s-transition-${cascadedS.transition}`,
        cascadedXs?.transition && `xs-transition-${cascadedXs.transition}`,
      );
  }

  // A spacing token as well as a number or a CSS unit: `translateY="16"`
  // used to write no transform at all.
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
    ...sizes,
    ...style,
  };

  return (
    <Component
      ref={ref}
      // A button that is a layout box is an action, not a form submit.
      {...(Component === "button" && { type: "button" })}
      className={classes}
      style={definedStyle(withTokenLengths(combinedStyle))}
      {...cursorProp.attributes}
      {...rest}
      {...themeAttributes({ theme, themeBorder, themeSolid, themeSurface })}
    >
      {children}
    </Component>
  );
};

ServerFlex.displayName = "ServerFlex";

export { ServerFlex };

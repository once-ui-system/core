"use client";

import classNames from "clsx";
import type React from "react";
import type { CSSProperties } from "react";
import { useOwnRef } from "../internal/agentRegistry.js";
import { useLiquidGlass } from "../internal/liquidGlass.js";
import { Flex } from "./Flex.js";
import styles from "./LiquidGlass.module.scss";

export interface LiquidGlassProps extends React.ComponentProps<typeof Flex> {
  /** The element it renders: `nav` for a navbar, `header`, `div` (default). */
  as?: React.ElementType;
  /**
   * How strongly the rim bends what is behind it, 0 to 1. Default 0.6. Only
   * Chromium paints the bend; Safari and Firefox show the same glass without it.
   */
  refraction?: number;
  /** Blur of what shows through, in pixels. Default 1.5 where it bends, 12 elsewhere. */
  blur?: number;
  /** Colour saturation of what shows through. Default 1.6. */
  saturation?: number;
  /** How much of the page colour tints the glass, 0 to 100. Default 22 (30 on light). */
  tint?: number;
}

/**
 * A surface of liquid glass over live content: a floating navbar, a toolbar,
 * a tab bar, a card over a photo. The backdrop is blurred, saturated and lit
 * at the rim everywhere; in Chromium it also bends at the edge, as through a
 * lens, from a displacement map drawn for the element's own size and radius.
 * Give it a `radius` (a pill is `radius="full"`) and put it over something
 * worth seeing through. For a button, use `Button variant="glass"`.
 */
const LiquidGlass = ({
  ref,
  refraction = 0.6,
  blur,
  saturation = 1.6,
  tint,
  className,
  style,
  children,
  ...flex
}: LiquidGlassProps) => {
  const [ownRef, setOwnRef] = useOwnRef<HTMLElement>(ref as React.Ref<HTMLElement>);
  const glass = useLiquidGlass(ownRef, { refraction, blur: blur ?? 1.5, saturation });
  return (
    <Flex
      ref={setOwnRef}
      className={classNames(styles.glass, glass.backdropFilter && styles.refract, className)}
      style={
        {
          ...(glass.backdropFilter && { "--glass-filter": glass.backdropFilter }),
          ...(blur !== undefined && { "--glass-blur": `${blur}px` }),
          "--glass-saturation": saturation,
          ...(tint !== undefined && { "--glass-tint-mix": `${tint}%` }),
          ...style,
        } as CSSProperties
      }
      {...flex}
    >
      {children}
      {glass.svg}
    </Flex>
  );
};

LiquidGlass.displayName = "LiquidGlass";

export { LiquidGlass };

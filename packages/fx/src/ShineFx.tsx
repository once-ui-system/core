"use client";

import { Text, useReducedMotion } from "@once-ui-system/core";
import type React from "react";
import classNames from "./internal/cx.js";
import styles from "./ShineFx.module.scss";

export interface ShineFxProps extends Omit<React.ComponentProps<typeof Text>, "ref"> {
  ref?: React.Ref<HTMLSpanElement>;
  /**
   * Milliseconds one sweep takes; each sweep is followed by a rest as long. Was `speed` until 3.0 (and seconds until 2.0).
   */
  duration?: number;
  disabled?: boolean;
  inverse?: boolean;
  baseOpacity?: number;
  reducedMotion?: boolean | "auto";
  children?: React.ReactNode;
}

const ShineFx = ({
  ref,
  duration = 2000,
  disabled = false,
  inverse = false,
  baseOpacity = 0.3,
  reducedMotion = "auto",
  children,
  className,
  style,
  ...text
}: ShineFxProps) => {
  const { shouldAnimate } = useReducedMotion(reducedMotion);
  const isDisabled = disabled || !shouldAnimate;
  // The keyframes sweep in the first half of the cycle and rest in the second.
  const animationDuration = `${duration * 2}ms`;

  return (
    <Text
      {...text}
      ref={ref}
      className={classNames(
        styles.shineFx,
        isDisabled ? styles.disabled : "",
        inverse ? styles.inverse : styles.default,
        className,
      )}
      style={{
        ...style,
        animationDuration,
        ["--shine-base-opacity" as string]: baseOpacity,
      }}
    >
      {children}
    </Text>
  );
};

ShineFx.displayName = "ShineFx";

export { ShineFx };

import React from "react";
import { IconName } from "../icons.js";
import type { LeafPropsOf } from "../interfaces.js";
import { CondensedTShirtSizes, CSSUnit, Tone, TShirtSizes } from "../types.js";
import { isCSSUnit, tokenLength, withTokenLengths } from "../utils/layoutClasses.js";
import styles from "./Avatar.module.scss";
import { Flex } from "./Flex.js";
import { Icon } from "./Icon.js";
import { Media } from "./Media.js";
import { Skeleton } from "./Skeleton.js";
import { StatusIndicator, type StatusIndicatorScheme } from "./StatusIndicator.js";
import { Text } from "./Text.js";

interface AvatarProps extends LeafPropsOf<"div"> {
  /**
   * A t-shirt size, a number on the token scale (`40` is 2.5rem), or a CSS length.
   */
  size?: TShirtSizes | number | CSSUnit;
  /** Initials, shown when there is no `src`; with both, the image wins. */
  value?: string;
  src?: string;
  unoptimized?: boolean;
  loading?: boolean;
  empty?: boolean;
  icon?: IconName;
  /**
   * A status dot on the avatar, as StatusIndicator draws it: `scheme` is a
   * palette hue (2.x called it `color`), `tone` a theme role such as
   * `"success"` that follows the theme. Every hue StatusIndicator takes works,
   * so `"orange"` for "away" is no longer a type error.
   */
  statusIndicator?:
    | { scheme: StatusIndicatorScheme; tone?: undefined }
    | { tone: Tone; scheme?: undefined };
}

const sizeMapping: Record<TShirtSizes, number> = {
  xs: 20,
  s: 24,
  m: 32,
  l: 48,
  xl: 160,
};

const statusIndicatorSizeMapping: Record<TShirtSizes, CondensedTShirtSizes> = {
  xs: "s",
  s: "s",
  m: "m",
  l: "m",
  xl: "l",
};

/** A custom size in px at the default root size, as far as it can be read (`"10rem"` reads as 160). */
function approxPx(size: unknown): number {
  if (typeof size === "number") return size;
  const match = typeof size === "string" ? /^(\d*\.?\d+)(px|rem|em)$/.exec(size) : null;
  if (!match) return 0;
  return Number(match[1]) * (match[2] === "px" ? 1 : 16);
}

const Avatar = ({
  ref,
  size = "m",
  value,
  src,
  unoptimized,
  loading,
  empty,
  icon,
  statusIndicator,
  className,
  style = {},
  ...rest
}: AvatarProps) => {
  // A t-shirt size is a class; a number is on the token scale and a CSS
  // length is as written.
  const customSize =
    typeof size === "number" ? tokenLength(size) : isCSSUnit(size) ? (size as string) : undefined;
  const sizeStyle = customSize
    ? {
        width: customSize,
        height: customSize,
        minWidth: customSize,
        minHeight: customSize,
        ...style,
      }
    : style;
  const scale = customSize ? undefined : (size as TShirtSizes);
  const isEmpty = empty || (!src && !value);

  // With both, the image wins and the initials are the fallback for when there is no image:
  // an account menu can pass both without checking which it has.
  if (loading) {
    return (
      <Skeleton
        {...rest}
        border="neutral-medium"
        shape="circle"
        {...(customSize
          ? { width: customSize as CSSUnit, height: customSize as CSSUnit }
          : { size: scale })}
        className={`${styles.avatar} ${className || ""}`}
        aria-busy="true"
        aria-label="Loading avatar"
      />
    );
  }

  const renderContent = () => {
    if (isEmpty) {
      return (
        <Icon
          onBackground="neutral-medium"
          name={icon || "person"}
          size="m"
          style={
            customSize
              ? // The third is taken in a custom property: jsdom throws on a
                // `font-size` that is a `calc()` holding a `var()`.
                withTokenLengths({
                  "--avatar-icon-size": `calc(${customSize} / 3)`,
                  fontSize: "var(--avatar-icon-size)",
                } as React.CSSProperties)
              : undefined
          }
          className={styles.icon}
        />
      );
    }

    if (src) {
      return (
        <Media
          radius="full"
          src={src}
          stretch
          alt="Avatar"
          aspectRatio="1"
          // An image hint, in device pixels: a `var()` is no `sizes` value.
          sizes={
            scale ? `${sizeMapping[scale]}px` : typeof size === "number" ? `${size}px` : customSize
          }
          unoptimized={unoptimized}
          className={styles.image}
        />
      );
    }

    if (value) {
      return (
        // Sized from the circle in CSS (two fifths of it), not from a body
        // text size: body-m filled the 32px circle edge to edge and sat
        // low on its line height, and a custom size kept body-m whatever it was.
        <Text as="span" onBackground="neutral-medium" weight="medium" className={styles.value}>
          {value}
        </Text>
      );
    }

    return null;
  };

  // role="img" makes everything inside presentational, so the name the
  // children used to carry lives on the wrapper (axe: role-img-alt).
  const baseLabel =
    value && !src ? `Avatar with initials ${value}` : isEmpty ? "Empty avatar" : "Avatar";
  const status = statusIndicator && (statusIndicator.tone ?? statusIndicator.scheme);
  const label = status ? `${baseLabel}, status: ${status}` : baseLabel;

  return (
    <Flex
      ref={ref}
      role="img"
      aria-label={label}
      horizontal="center"
      vertical="center"
      radius="full"
      border={value && !src ? "neutral-alpha-weak" : "neutral-strong"}
      background={value && !src ? "neutral-alpha-weak" : "surface"}
      style={sizeStyle}
      className={`${styles.avatar} ${scale ? styles[scale] : ""} ${className || ""}`}
      {...rest}
    >
      {renderContent()}
      {statusIndicator && (
        <StatusIndicator
          position="absolute"
          size={scale ? statusIndicatorSizeMapping[scale] : "l"}
          scheme={statusIndicator.scheme}
          tone={statusIndicator.tone}
          className={`${styles.className || ""} ${styles.indicator} ${size === "xl" || approxPx(size) >= 160 ? styles.position : ""}`}
          aria-label={`Status: ${status}`}
        />
      )}
    </Flex>
  );
};

Avatar.displayName = "Avatar";

export type { AvatarProps };
export { Avatar };

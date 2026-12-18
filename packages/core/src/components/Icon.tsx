"use client";

import React, { lazy, type ReactNode, Suspense, useEffect, useRef, useState } from "react";
import { useIcons } from "../contexts/IconProvider.js";
import { type IconMotionTrigger, iconMotions } from "../icons/motion.js";
import type { IconComponent, IconName } from "../icons.js";
import type { LeafPropsOf } from "../interfaces.js";
import { splitAlpha, withAlpha } from "../internal/alpha.js";
import type { ColorAlpha, ColorScheme, Colors, ColorWeight, Tone, TShirtSizes } from "../types.js";
import classNames from "../utils/cx.js";
import { Flex } from "./Flex.js";
import styles from "./Icon.module.scss";

const IconTooltip = lazy(() => import("./IconTooltip.js"));

interface IconProps extends LeafPropsOf<"div"> {
  name: IconName;
  onBackground?: `${ColorScheme}-${ColorWeight}`;
  onSolid?: `${ColorScheme}-${ColorWeight}`;
  size?: TShirtSizes;
  decorative?: boolean;
  tooltip?: ReactNode;
  tooltipPosition?: "top" | "bottom" | "left" | "right";
  /**
   * Plays the icon's own motion, CSS only. `true` uses the trigger the icon is
   * made for: `check` draws in when it appears; `bell`, the arrows, `refresh`,
   * `eye` and `trash` move while the icon or the control around it (a button,
   * link, menu item, option, tab, label) is hovered or keyboard-focused;
   * `checkbox`, `plus`, the chevrons, `heart` and `menu` follow `active`.
   * `"hover"`, `"in"` or `"active"` picks the trigger. Icons without a motion
   * ignore it. Timing follows the theme's `border` shape; nothing moves under
   * reduced motion.
   */
  animate?: boolean | IconMotionTrigger;
  /**
   * The on state of a moving icon: open (chevrons flip, `plus` turns into a
   * cross, `menu` folds into one), checked (`checkbox` fills and ticks), liked
   * (`heart` fills). Implies `animate`.
   */
  active?: boolean;
  /**
   * Plays the motion once more each time this value changes: a bell that rings when the unread count goes up
   * (`replay={unreadCount}`), a refresh that turns when new data lands. Not on
   * the first render. For `bell`, `refresh`, `eye` and `check`; state icons
   * keep `active`. Implies `animate`.
   */
  replay?: string | number;
  /**
   * `solid` draws the filled version, for a selected tab or nav item, say.
   * Needs the solid set registered on `IconProvider` (`solidIcons`, from
   * `@once-ui-system/core/icons/solid`); without it, or for a name that has no
   * solid version, the line icon is drawn.
   */
  variant?: "line" | "solid";
  /**
   * Draws the icon in a box, for a feature list, a stat, an empty state or a
   * panel's section heading: the box you would otherwise build from a `Row`
   * with padding, radius and a background. `solid` fills it in the tone,
   * `transparent` is a tinted box with a hairline, `gradient` runs the tone's
   * solid from light to deep. The box grows with `size` and its corners follow
   * the theme's radius. Colour it with `tone`; `onBackground` and `onSolid`
   * still recolour the glyph.
   */
  box?: boolean | "tint" | "outline" | "solid" | "gradient";
  /** The box's shape: `square` follows the theme's radius, `circle` is round. */
  shape?: "square" | "circle";
  /** The palette of the `box` (default `neutral`). Ignored without `box`. */
  tone?: Tone;
  /**
   * The box's fill, over what `box` and `tone` give it: a role colour or a
   * colour at an opacity (`"brand/12"`, `"accent-alpha-weak"`). Ignored
   * without `box`.
   */
  background?: Colors | ColorAlpha;
  /** The box's hairline colour, as `background`. */
  border?: Colors | ColorAlpha;
}

/**
 * A box colour as CSS: `"brand-medium"` reads the role's own token
 * (`--brand-background-medium`, `--brand-border-medium`), `"brand-alpha-weak"`
 * the alpha token, and an opacity after a slash mixes either, or the tone
 * itself (`"brand/12"`), with transparent. Kept here rather than importing
 * utils/colorAlpha, which every Icon would then carry.
 */
function boxColor(role: "background" | "border", value: string): string {
  const [base, alpha] = splitAlpha(value);
  const [tone, step, weight] = base.split("-");
  const color = !step
    ? `var(--${tone}-alpha)`
    : step === "alpha"
      ? `var(--${tone}-alpha-${weight})`
      : `var(--${tone}-${role}-${step})`;
  return alpha === undefined ? color : withAlpha(color, alpha);
}

const Icon = ({
  ref,
  name,
  onBackground,
  onSolid,
  size = "m",
  decorative = true,
  tooltip,
  tooltipPosition = "top",
  animate,
  active,
  replay,
  variant = "line",
  box: boxProp,
  shape = "square",
  tone = "neutral",
  background,
  border,
  className,
  style,
  ...rest
}: IconProps) => {
  const { icons, solidIcons } = useIcons();
  const box = boxProp === true ? "tint" : boxProp || undefined;
  const motion = (iconMotions as Partial<Record<string, IconMotionTrigger>>)[name];

  // `replay`: each change plays the motion as an appearance ("in") once, on a
  // fresh drawing so the animation starts over, then goes back to its trigger.
  const [replays, setReplays] = useState(0);
  const [replaying, setReplaying] = useState(false);
  const lastReplay = useRef(replay);
  useEffect(() => {
    if (replay === lastReplay.current) return;
    lastReplay.current = replay;
    // A state icon (chevron, plus, heart…) shows its state with `active`.
    if (!motion || motion === "active") return;
    setReplays((n) => n + 1);
    setReplaying(true);
    const done = setTimeout(() => setReplaying(false), 1600);
    return () => clearTimeout(done);
  }, [replay, motion]);
  const IconComponent: IconComponent | undefined =
    (variant === "solid" ? solidIcons[name] : undefined) ?? icons[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" does not exist in the library.`);
    return null;
  }

  if (onBackground && onSolid) {
    console.warn(
      "You cannot use both 'onBackground' and 'onSolid' props simultaneously. Only one will be applied.",
    );
  }

  let colorClass = "color-inherit";
  if (onBackground) {
    const [scheme, weight] = onBackground.split("-") as [ColorScheme, ColorWeight];
    colorClass = `${scheme}-on-background-${weight}`;
  } else if (onSolid) {
    const [scheme, weight] = onSolid.split("-") as [ColorScheme, ColorWeight];
    colorClass = `${scheme}-on-solid-${weight}`;
  }

  // A built-in that moves: `animate` (or `active` alone) picks its trigger.
  const ownTrigger =
    motion &&
    (animate === true || (animate === undefined && (active !== undefined || replay !== undefined))
      ? motion
      : animate || undefined);

  const trigger = replaying ? "in" : ownTrigger;

  // An explicit aria-label means the icon carries meaning. A label is only
  // exposed on an element with a role, so a labelled icon is an image.
  const label = rest["aria-label"] ?? (decorative ? undefined : name);

  const icon = (
    <Flex
      inline
      fit
      as="span"
      ref={ref}
      className={classNames(
        box && !onBackground && !onSolid ? undefined : colorClass,
        styles.icon,
        styles[size],
        box && styles.box,
        className,
      )}
      data-box={box}
      data-tone={box ? tone : undefined}
      data-shape={box ? shape : undefined}
      aria-hidden={label ? undefined : "true"}
      aria-label={label}
      role={label ? "img" : undefined}
      data-icon={trigger ? name : undefined}
      data-animate={trigger}
      data-active={trigger && active ? "" : undefined}
      style={
        box && (background || border)
          ? ({
              ...(background && {
                "--icon-box-background": boxColor("background", background),
              }),
              ...(border && { "--icon-box-border": boxColor("border", border) }),
              ...style,
            } as React.CSSProperties)
          : style
      }
      {...rest}
    >
      <IconComponent key={replays} />
    </Flex>
  );

  if (tooltip) {
    return (
      <Suspense fallback={icon}>
        <IconTooltip trigger={icon} tooltip={tooltip} placement={tooltipPosition} />
      </Suspense>
    );
  }

  return icon;
};

Icon.displayName = "Icon";

export { Icon };

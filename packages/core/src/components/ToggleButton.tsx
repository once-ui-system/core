"use client";

import type React from "react";
import type { ReactNode } from "react";
import { useContext } from "react";
import type { IconName } from "../icons.js";
import type { LeafProps } from "../interfaces.js";
import { controlIconMotion } from "../internal/controlIconMotion.js";
import { InsideControlContext } from "../internal/InsideControlContext.js";
import type { RadiusSize, Tone, TShirtSizes } from "../types.js";
import classNames from "../utils/cx.js";
import { leafLayout, takeLeafProps } from "../utils/leafLayout.js";
import { useControlRadius } from "./ControlLabelContext.js";
import { dropdownTriggerProps, useDropdownTrigger } from "./DropdownTriggerContext.js";
import { ElementType } from "./ElementType.js";
import { Flex } from "./Flex.js";
import { Icon } from "./Icon.js";
import styles from "./ToggleButton.module.scss";

interface ToggleButtonCommonProps extends LeafProps {
  label?: ReactNode;
  selected?: boolean;
  variant?: "ghost" | "outline" | "subtle";
  /**
   * The palette the selected state draws in, as on Button. `neutral` is the
   * grey fill; any other tone tints the fill and colours the label and icons,
   * the way a sidebar marks the page you are on. Left out, it follows the
   * nearest `data-tint` (brand, accent or neutral), grey when there is none.
   */
  tone?: Tone;
  /**
   * Left out, the theme's `density` picks it: s when compact, m when normal
   * (the default), l when spacious. A size given here always wins.
   */
  size?: TShirtSizes;
  /**
   * Corner roundness. Defaults to the button's `size`, which is right for a
   * standalone control and wrong for a tall row in a sidebar — that wants the
   * height of an `l` and the corners of an `m`. Every fleet sidebar was
   * reaching for an inline `borderRadius` to get it.
   */
  radius?: RadiusSize;
  corners?:
    | "none"
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "top-left"
    | "top-right"
    | "bottom-right"
    | "bottom-left";
  rounded?: boolean;
  horizontal?: "start" | "center" | "end" | "between";
  weight?: "default" | "strong";
  /**
   * End a label that does not fit in an ellipsis instead of letting it run out
   * of the button and push the suffix with it. Left out, a `fillWidth` button
   * truncates (a sidebar row) and a fit-width one keeps its full label (a pill
   * in a strip, which scrolls instead of squeezing its options).
   */
  truncate?: boolean;
  disabled?: boolean;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  children?: ReactNode;
  href?: string;
}

export type ToggleButtonProps = ToggleButtonCommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement>;

const ToggleButton = ({
  ref,
  label,
  selected = false,
  variant = "ghost",
  tone,
  size: sizeProp,
  radius,
  corners,
  rounded = false,
  horizontal = "center",
  fillWidth,
  weight = "default",
  truncate: truncateProp,
  disabled = false,
  prefixIcon,
  suffixIcon,
  className,
  style,
  children,
  href,
  ...rest
}: ToggleButtonProps & { ref?: React.Ref<HTMLElement> }) => {
  const [leaf, props] = takeLeafProps(rest);
  // As a Dropdown's trigger it is the control: it says what it opens, and the
  // Dropdown's wrapper stops claiming role="button" around it.
  const trigger = useDropdownTrigger();
  const rowRadius = useControlRadius();
  const triggerProps = dropdownTriggerProps(trigger, href, props.onClick);
  // Without an href it is a button even with no handler yet: as a div it
  // was skipped by Tab. A plain toggle says whether it is on with
  // aria-pressed; one that carries its own state role (tab, menuitemradio)
  // or aria-expanded/-selected/-checked keeps that instead.
  const ownsState =
    triggerProps !== undefined ||
    props.role !== undefined ||
    props["aria-selected"] !== undefined ||
    props["aria-checked"] !== undefined ||
    props["aria-expanded"] !== undefined ||
    props["aria-pressed"] !== undefined;
  // Inside a control core already drew (Kbar's trigger) a toggle with no
  // href, handler or type only decorates that control: it stays a plain div,
  // as Button does there, instead of a <button> nested in a button.
  const decorates =
    useContext(InsideControlContext) &&
    !href &&
    !props.onClick &&
    props.type === undefined &&
    triggerProps === undefined;
  const layout = leafLayout(leaf);
  // Left out, the size is m, restyled by the theme's `density` in CSS.
  const size = sizeProp ?? "m";
  const auto = sizeProp === undefined;
  const iconClass = auto ? styles.icon : undefined;
  const truncate = truncateProp ?? Boolean(fillWidth);
  // The label, wrapped so `truncate` can end a long one in an ellipsis.
  const content = label || children;
  return (
    <ElementType
      ref={ref}
      {...triggerProps}
      href={href}
      type={href || decorates ? undefined : (props.type ?? "button")}
      aria-pressed={href || ownsState || decorates ? undefined : selected}
      disabled={disabled}
      data-disabled={disabled ? true : undefined}
      data-border={rounded ? "rounded" : undefined}
      className={classNames(
        styles.button,
        styles[variant],
        styles[size],
        auto && styles.auto,
        auto && radius === undefined && styles.autoRadius,
        selected && styles.selected,
        tone === "neutral" ? styles.untinted : tone && [styles.toned, styles[`tone-${tone}`]],
        corners === "none" || radius === "none"
          ? "radius-none"
          : corners
            ? `radius-${radius ?? size}-${corners}`
            : `radius-${radius ?? rowRadius ?? size}`,
        "text-decoration-none",
        "button",
        disabled ? "cursor-not-allowed" : "cursor-interactive",
        {
          ["fill-width"]: fillWidth,
          ["fit-width"]: !fillWidth,
          ["justify-" + horizontal]: horizontal,
        },
        ...layout.classes,
        className,
      )}
      style={{ ...layout.style, ...style }}
      {...props}
    >
      {prefixIcon && (
        <Icon
          name={prefixIcon}
          size={size === "xl" ? "m" : size === "l" ? "s" : "xs"}
          className={classNames(iconClass, styles.fixed)}
          {...controlIconMotion(prefixIcon, selected)}
        />
      )}
      {content && (
        <Flex
          fillWidth={fillWidth}
          horizontal={horizontal}
          paddingX={size === "xl" ? "12" : size === "l" ? "8" : size === "s" ? "4" : "2"}
          textVariant={`label-${weight}-${size === "xl" ? "l" : size === "l" ? "m" : "s"}`}
          position="static"
          className={classNames(auto && styles.label, truncate && "min-width-0")}
        >
          {truncate && (typeof content === "string" || typeof content === "number") ? (
            <span className="truncate">{content}</span>
          ) : (
            content
          )}
        </Flex>
      )}
      {suffixIcon && (
        <Icon
          name={suffixIcon}
          size={size === "xl" ? "m" : size === "l" ? "s" : "xs"}
          className={classNames(iconClass, styles.fixed)}
          {...controlIconMotion(suffixIcon, selected)}
        />
      )}
    </ElementType>
  );
};

ToggleButton.displayName = "ToggleButton";

export { ToggleButton };

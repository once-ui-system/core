"use client";

import classNames from "clsx";
import type React from "react";
import type { ReactNode } from "react";
import type { IconName } from "../icons.js";
import type { LeafProps } from "../interfaces.js";
import { accessibleName, useAgentControl, useOwnRef } from "../internal/agentRegistry.js";
import { defaultButtonTone } from "../internal/buttonTone.js";
import { controlIconMotion } from "../internal/controlIconMotion.js";
import type { Tone, TShirtSizes } from "../types.js";
import { leafLayout, takeLeafProps } from "../utils/leafLayout.js";
import { Arrow } from "./Arrow.js";
import styles from "./Button.module.scss";
import { dropdownTriggerProps, useDropdownTrigger } from "./DropdownTriggerContext.js";
import { ElementType } from "./ElementType.js";
import { Flex } from "./Flex.js";
import { Icon } from "./Icon.js";
import { Spinner } from "./Spinner.js";

/** A button's appearance. 2.x's `quaternary` is `ghost`. */
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "ghost" | "link" | "subtle";

interface ButtonCommonProps extends LeafProps {
  /** How the button looks. The palette it draws in is `tone`. */
  variant?: ButtonVariant;
  /**
   * Which palette the button draws in: the solid fill of a `primary` button,
   * the label and icons of the others. Defaults to `brand` on `primary` and
   * `neutral` on the rest. 2.x's `variant="danger"` is `tone="danger"`.
   */
  tone?: Tone;
  /**
   * Left out, the theme's `density` picks it: s when compact, m when normal
   * (the default), l when spacious. A size given here always wins.
   */
  size?: TShirtSizes;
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
  label?: string;
  weight?: "default" | "strong";
  rounded?: boolean;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  horizontal?: "start" | "center" | "end" | "between";
  children?: ReactNode;
  href?: string;
  id?: string;
  arrowIcon?: boolean;
  /**
   * The state a state icon shows (chevrons flip, `plus` turns into a cross,
   * `heart` fills): for a button that opens or toggles something, such as
   * `suffixIcon="chevronDown" iconActive={open}`. Swapping the icon name
   * instead jumps; this turns it.
   */
  iconActive?: boolean;
  /**
   * Called on a press. Typed on the element both renders (a button, or a link
   * with `href`), so an inline `(event) => …` handler is typed under strict.
   */
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export type ButtonProps = ButtonCommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">;
export type AnchorProps = ButtonCommonProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "onClick">;

const Button = ({
  ref,
  variant = "primary",
  tone,
  size: sizeProp,
  corners,
  rounded,
  label,
  weight = "strong",
  children,
  prefixIcon,
  suffixIcon,
  loading = false,
  disabled = false,
  fillWidth,
  horizontal = "center",
  href,
  id,
  arrowIcon = false,
  iconActive,
  className,
  style,
  ...rest
}: (ButtonProps | AnchorProps) & { ref?: React.Ref<HTMLButtonElement> }) => {
  const [leaf, props] = takeLeafProps(rest);
  const layout = leafLayout(leaf);
  // Left out, the size is m, restyled by the theme's `density` in CSS
  // (`styles.auto`); a `size` given here always wins.
  const size = sizeProp ?? "m";
  const auto = sizeProp === undefined;
  const iconSize = size === "l" || size === "xl" ? "s" : size === "m" ? "s" : "xs";
  const radiusSize = size === "xs" ? "s" : size === "s" || size === "m" ? "m" : "l";
  const trigger = useDropdownTrigger();
  const [ownRef, setOwnRef] = useOwnRef<HTMLButtonElement>(ref);
  useAgentControl({
    kind: href ? "link" : "button",
    element: () => ownRef.current,
    // Without href or onClick it renders a plain element, which has no name of its own.
    label: () =>
      accessibleName(ownRef.current) ??
      (ownRef.current?.textContent?.replace(/\s+/g, " ").trim() || null),
    state: () => (loading ? { busy: true } : {}),
    disabled: () => Boolean(disabled || loading),
    actions: { press: () => ownRef.current?.click() },
  });

  return (
    <ElementType
      id={id}
      href={href}
      ref={setOwnRef}
      decorationOf="Button"
      {...dropdownTriggerProps(trigger, href, props.onClick)}
      disabled={disabled}
      // A loading button is still there but busy, which a screen reader can
      // announce; the spinner alone says nothing.
      aria-busy={loading || undefined}
      data-disabled={disabled ? true : undefined}
      data-border={rounded ? "rounded" : undefined}
      className={classNames(
        styles.button,
        styles[variant],
        styles[`tone-${tone ?? defaultButtonTone(variant)}`],
        styles[size],
        auto && styles.auto,
        corners === "none"
          ? "radius-none"
          : corners
            ? `radius-${radiusSize}-${corners}`
            : `radius-${radiusSize}`,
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
      {prefixIcon && !loading && (
        <Icon
          name={prefixIcon}
          size={iconSize}
          className={auto ? styles.icon : undefined}
          {...controlIconMotion(prefixIcon, iconActive)}
        />
      )}
      {loading && <Spinner size={size} />}
      {(label || children) && (
        <Flex
          paddingX="4"
          paddingY="0"
          textVariant={`label-${weight}-${size}`}
          className={auto ? styles.label : undefined}
        >
          {label || children}
        </Flex>
      )}
      {arrowIcon && (
        // Follows this button's hover and focus with CSS: no trigger needed.
        <Arrow
          style={{
            marginLeft: "calc(-1 * var(--static-space-4))",
          }}
          scale={size === "s" ? 0.8 : size === "m" ? 0.9 : 1}
          color={variant === "primary" ? "onSolid" : "onBackground"}
        />
      )}
      {suffixIcon && (
        <Icon
          name={suffixIcon}
          size={iconSize}
          className={auto ? styles.icon : undefined}
          {...controlIconMotion(suffixIcon, iconActive)}
        />
      )}
    </ElementType>
  );
};

Button.displayName = "Button";

export { Button };

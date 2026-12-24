"use client";

import type React from "react";
import type { ReactNode } from "react";
import type { IconName } from "../icons.js";
import classNames from "../utils/cx.js";
import { Icon } from "./Icon.js";
import { useNavStyle } from "./Nav.js";
import styles from "./Nav.module.scss";
import { NavTrailing, showsBadge } from "./NavTrailing.js";
import { Row } from "./Row.js";
import { ToggleButton } from "./ToggleButton.js";

interface NavItemProps
  extends Omit<React.ComponentProps<typeof ToggleButton>, "label" | "prefixIcon" | "prefix"> {
  /** The text. */
  label: ReactNode;
  /** Leading icon. Omit it for a child item inside a NavGroup, which is indented instead. */
  icon?: IconName;
  /**
   * Any node before the label, such as an `Avatar` for a link to a person or
   * a team. Takes the icon's place in the row; pass `icon` too and the icon
   * comes first. It is decorative: hidden from assistive tech, so the row is
   * named by its label alone ("Ada Lovelace", not "Avatar Ada Lovelace").
   */
  prefix?: ReactNode;
  /**
   * A pill at the end of the row. A number is a count: 0 hides it, anything
   * above 9 prints as 9+ and a screen reader hears "12 unread". Anything else
   * (`"New"`, `"Beta"`) prints as given and is read as its text.
   */
  badge?: number | ReactNode;
  /** A dot at the end of the row, for unread with no number worth showing. */
  indicator?: boolean;
  /** Any node at the very end of the row, after the badge: a chevron, a shortcut. Decorative. */
  suffix?: ReactNode;
  /**
   * End a label too long for the row with an ellipsis, on one line. On by
   * default; `false` lets a long label overflow the row as before.
   */
  truncate?: boolean;
}

/**
 * One row of navigation: a link that knows whether it is the current page.
 *
 * Height, text size and how the current row stands out come from the nearest
 * Nav (`density`, `variant`). Outside one it is a 40px row with `radius="m"`
 * corners and a filled current row. An explicit `size` still wins.
 */
const NavItem = ({
  ref,
  label,
  icon,
  prefix,
  badge,
  indicator,
  suffix,
  size,
  truncate = true,
  tone: ownTone,
  className,
  ...toggle
}: NavItemProps) => {
  const { variant, density, sizes, collapsed, tone: navTone } = useNavStyle();
  const tone = ownTone ?? navTone;
  // A number shows above 0, as it always did; any other badge shows unless empty.
  const hasSuffix = suffix !== undefined && suffix !== null && suffix !== false;
  const trailing = indicator || showsBadge(badge) || hasSuffix;
  const selected = Boolean(toggle.selected);
  // `solid` keeps today's look: every row at full contrast, the current one
  // filled. The other two dim the rest and set the current row in strong.
  const emphasis = variant !== "solid";
  // A toned current row takes its label and icon colour from ToggleButton.
  const toned = Boolean(tone) && tone !== "neutral" && selected;
  // With no tone, the current row's label and icon follow a `data-tint`.
  const tintable = !tone && emphasis && selected;
  return (
    <ToggleButton
      ref={ref}
      fillWidth
      horizontal="start"
      size={size ?? sizes.toggle}
      radius="m"
      aria-current={toggle.href && selected ? "page" : undefined}
      truncate={truncate}
      tone={tone}
      className={classNames(
        variant === "minimal" ? styles.quiet : selected ? !toned && styles.current : styles.row,
        !size && sizes.toggle === "l" && styles.inset,
        !size && density === "spacious" && styles.spacious,
        className,
      )}
      {...toggle}
    >
      <Row
        fillWidth
        gap={sizes.iconGap}
        vertical="center"
        horizontal={trailing ? "between" : "start"}
        textVariant={`label-${emphasis && selected ? "strong" : "default"}-${sizes.text}`}
        onBackground={
          emphasis && !toned && !tintable
            ? selected
              ? "neutral-strong"
              : "neutral-weak"
            : undefined
        }
        className={tintable ? styles.currentText : undefined}
      >
        <Row gap={sizes.iconGap} vertical="center" className={truncate ? "min-width-0" : undefined}>
          {icon && (
            <Icon
              name={icon}
              onBackground={
                toned || tintable
                  ? undefined
                  : emphasis && selected
                    ? "neutral-strong"
                    : "neutral-weak"
              }
              className={tintable ? styles.currentIcon : undefined}
              size="xs"
            />
          )}
          {prefix !== undefined && prefix !== null && prefix !== false && (
            <Row vertical="center" aria-hidden="true">
              {prefix}
            </Row>
          )}
          {collapsed ? (
            <Row
              opacity={0}
              transition="micro-medium"
              className={truncate ? "min-width-0" : undefined}
            >
              {truncate ? <span className="truncate">{label}</span> : label}
            </Row>
          ) : truncate ? (
            <span className="truncate">{label}</span>
          ) : (
            label
          )}
        </Row>
        {!collapsed && (badge !== undefined || indicator || hasSuffix) && (
          <Row gap="8" vertical="center">
            <NavTrailing badge={badge} indicator={indicator} />
            {hasSuffix && (
              <Row vertical="center" aria-hidden="true">
                {suffix}
              </Row>
            )}
          </Row>
        )}
      </Row>
    </ToggleButton>
  );
};

NavItem.displayName = "NavItem";

export type { NavItemProps };
export { NavItem };

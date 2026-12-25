"use client";

import type React from "react";
import { type ReactNode, useImperativeHandle, useRef, useState } from "react";
import type { IconName } from "../icons.js";
import { RenameField } from "../internal/RenameField.js";
import actions from "../internal/RowActions.module.scss";
import { RowMenu } from "../internal/RowMenu.js";
import { hasMenu, useRowRename } from "../internal/rowActions.js";
import type { TShirtSizes } from "../types.js";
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
  /**
   * The row's own actions, as Options: a "…" button at the end of the row
   * opens them. It shows on hover and keyboard focus, and always on touch.
   */
  menu?: ReactNode;
  /**
   * Lets people rename the row in place: a double-click, F2, or Rename in its
   * menu. Enter saves, Escape cancels, clicking away saves. Called with the
   * new name, trimmed; an empty or unchanged one is not reported.
   */
  onRename?: (name: string) => void;
  /** The name the field starts from, for a `label` that is not plain text. */
  renameValue?: string;
  /** Whether the name is being edited, when the host owns it: a new chat that opens ready to name. */
  renaming?: boolean;
  /** Called as editing starts and ends. */
  onRenamingChange?: (renaming: boolean) => void;
}

// ToggleButton's height and side paddings per size, so a row keeps its place
// while its name is edited.
const EDIT_ROW = {
  xs: { height: "20", outer: "8", inner: "2" },
  s: { height: "24", outer: "8", inner: "4" },
  m: { height: "32", outer: "8", inner: "2" },
  l: { height: "40", outer: "16", inner: "8" },
  xl: { height: "48", outer: "20", inner: "12" },
} as const satisfies Record<TShirtSizes, unknown>;

/**
 * One row of navigation: a link that knows whether it is the current page.
 *
 * Height, text size and how the current row stands out come from the nearest
 * Nav (`density`, `variant`). Outside one it is a 40px row with `radius="m"`
 * corners and a filled current row. An explicit `size` still wins.
 *
 * `menu` and `onRename` give the row its own actions and a name people can
 * edit in place.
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
  menu,
  onRename,
  renameValue,
  renaming: renamingProp,
  onRenamingChange,
  onDoubleClick,
  onKeyDown,
  ...toggle
}: NavItemProps) => {
  const { variant, density, sizes, collapsed, tone: navTone } = useNavStyle();
  const tone = ownTone ?? navTone;
  const rowRef = useRef<HTMLElement>(null);
  useImperativeHandle(ref as React.Ref<HTMLElement>, () => rowRef.current as HTMLElement);
  const rename = useRowRename({ rowRef, onRename, renaming: renamingProp, onRenamingChange });
  const [menuOpen, setMenuOpen] = useState(false);
  const [overMenu, setOverMenu] = useState(false);
  const name = renameValue ?? (typeof label === "string" ? label : undefined);
  const hasActions = hasMenu(menu) || onRename !== undefined;
  const showsActions = hasActions && !collapsed && !toggle.disabled;
  const renamable = showsActions && onRename !== undefined;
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
  const leading = (
    <>
      {icon && (
        <Icon
          name={icon}
          onBackground={
            toned || tintable ? undefined : emphasis && selected ? "neutral-strong" : "neutral-weak"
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
    </>
  );

  if (rename.renaming && renamable) {
    const edit = EDIT_ROW[size ?? sizes.toggle];
    return (
      <Row
        fillWidth
        height={size ? edit.height : sizes.height}
        vertical="center"
        radius="m"
        // A nav row narrows the `l` button's side padding (`.inset`).
        paddingX={size ? edit.outer : "8"}
        className={classNames(actions.editing, className)}
      >
        <Row
          fillWidth
          gap={sizes.iconGap}
          vertical="center"
          paddingX={edit.inner}
          textVariant={`label-${emphasis && selected ? "strong" : "default"}-${sizes.text}`}
        >
          {leading}
          <RenameField value={name ?? ""} onDone={rename.done} />
        </Row>
      </Row>
    );
  }

  const row = (
    <ToggleButton
      ref={rowRef}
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
      data-held={showsActions && (menuOpen || overMenu) ? "" : undefined}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (renamable && !event.defaultPrevented) rename.start();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (renamable && event.key === "F2" && !event.defaultPrevented) {
          event.preventDefault();
          rename.start();
        }
      }}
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
        className={classNames(
          tintable && styles.currentText,
          showsActions && actions.room,
          showsActions && "min-width-0",
        )}
      >
        <Row gap={sizes.iconGap} vertical="center" className={truncate ? "min-width-0" : undefined}>
          {leading}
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
          <Row gap="8" vertical="center" className={showsActions ? actions.trailing : undefined}>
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
  if (!hasActions) return row;
  // The menu's button sits beside the link or button, never inside it.
  return (
    <Row fillWidth minWidth={0} data-row-host="">
      {row}
      {showsActions && (
        <RowMenu
          placement="over"
          name={name}
          onRename={onRename && rename.start}
          open={menuOpen}
          onOpenChange={setMenuOpen}
          slotProps={{
            className: density === "compact" ? styles.actionsCompact : styles.actions,
            onPointerEnter: () => setOverMenu(true),
            onPointerLeave: () => setOverMenu(false),
          }}
        >
          {menu}
        </RowMenu>
      )}
    </Row>
  );
};

NavItem.displayName = "NavItem";

export type { NavItemProps };
export { NavItem };

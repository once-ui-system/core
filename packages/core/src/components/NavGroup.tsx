"use client";

import type React from "react";
import {
  type ReactNode,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { IconName } from "../icons.js";
import { getFocusableElements } from "../internal/focusable.js";
import { focusFirst, focusPath, trackFocus } from "../internal/focusReturn.js";
import { RenameField } from "../internal/RenameField.js";
import actions from "../internal/RowActions.module.scss";
import { RowMenu } from "../internal/RowMenu.js";
import { hasMenu, useRowRename } from "../internal/rowActions.js";
import { SidebarRailContext } from "../internal/sidebarRail.js";
import { useControllableState } from "../internal/useControllableState.js";
import classNames from "../utils/cx.js";
import { Accordion } from "./Accordion.js";
import { Column } from "./Column.js";
import { Dropdown } from "./Dropdown.js";
import { Icon } from "./Icon.js";
import { Line } from "./Line.js";
import { Nav, NavSection, useNavStyle } from "./Nav.js";
import styles from "./Nav.module.scss";
import { NavItem } from "./NavItem.js";
import { NavTrailing, showsBadge } from "./NavTrailing.js";
import { Row } from "./Row.js";

// Layout effects warn during a server render; this one only matters in the browser.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface NavGroupProps extends Omit<React.ComponentProps<typeof Row>, "title" | "onToggle"> {
  /** The group's own text. */
  label: ReactNode;
  /** Leading icon, matching the NavItems beside it. */
  icon?: IconName;
  /** The rows inside. Usually NavItems with no icon of their own. */
  children: ReactNode;
  /** Open state, when the host owns it — to keep one group open at a time, say. */
  open?: boolean;
  /** Starting state when the group manages its own (no `open`). */
  defaultOpen?: boolean;
  /** Called with the state the group moves to: `true` when it opens. */
  onOpenChange?: (open: boolean) => void;
  /** Mark the header itself as the current page, for a group that is also a link. */
  selected?: boolean;
  /**
   * A pill at the end of the header, as on a NavItem: a number is a count
   * (0 hides it, above 9 prints 9+), anything else (`"New"`) prints as given.
   * It sits at the header's right edge, before the chevron, so it lines up
   * with the items' badges instead of trailing the label.
   */
  badge?: number | ReactNode;
  /** A dot at the end of the header, for unread with no number worth showing. */
  indicator?: boolean;
  /**
   * `accordion` expands the rows under the header; `flyout` opens them in a
   * menu beside the row, which gets a chevron. Left out, the Nav's `groups`.
   * A collapsed Nav always uses the menu.
   */
  display?: "accordion" | "flyout";
  /** With `flyout`: `"click"` or `"hover"` (a tap on touch). Left out, the Nav's `groupsOpenOn`, else click. */
  openOn?: "click" | "hover";
  /**
   * The group's own actions, as Options: a "…" button before the chevron
   * opens them, as on a NavItem. Not drawn on a `flyout` group, whose row
   * already opens a menu.
   */
  menu?: ReactNode;
  /**
   * Lets people rename the group in place: a double-click on the header, F2,
   * or Rename in its menu. Works as NavItem's.
   */
  onRename?: (name: string) => void;
  /** The name the field starts from, for a `label` that is not plain text. */
  renameValue?: string;
  /** Whether the name is being edited, when the host owns it. */
  renaming?: boolean;
  /** Called as editing starts and ends. */
  onRenamingChange?: (renaming: boolean) => void;
}

/**
 * A collapsible set of NavItems, indented behind a rail.
 *
 * The rail is a vertical Line rather than padding, because indentation alone
 * stops reading as hierarchy once a label wraps. The open group takes a faint
 * background so the collapsed ones recede.
 *
 * Inside a Nav, the header takes the nav's row height, the rail follows its
 * `rail`, and a `minimal` nav drops the tint.
 *
 * Uncontrolled by default. Pass `open` and `onOpenChange` to drive it — which is
 * what a sidebar does when it opens the group containing the current route.
 *
 * A closed group opens when a Sortable row is held over it, so a row can be
 * dragged into it.
 *
 * In a collapsed Nav (an icon rail) the group is its icon, and a click opens
 * its rows in a menu beside it, so they stay one click away without the rail
 * opening.
 */
const NavGroup = ({
  ref,
  label,
  icon,
  children,
  open,
  onOpenChange,
  defaultOpen = false,
  selected = false,
  badge,
  indicator,
  display: ownDisplay,
  openOn: ownOpenOn,
  menu,
  onRename,
  renameValue,
  renaming: renamingProp,
  onRenamingChange,
  ...row
}: NavGroupProps) => {
  const { variant, rail, sizes, collapsed, density, tone, groups, groupsOpenOn } = useNavStyle();
  const flyout = (ownDisplay ?? groups) === "flyout";
  const openOn = ownOpenOn ?? groupsOpenOn ?? "click";
  const emphasis = variant !== "solid";
  const [openState, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  // A collapsed nav shows the header's icon alone; the group reopens with the labels.
  const isOpen = openState && !collapsed;

  const headerRef = useRef<HTMLDivElement>(null);
  const rename = useRowRename({
    rowRef: headerRef,
    onRename,
    renaming: renamingProp,
    onRenamingChange,
  });
  const name = renameValue ?? (typeof label === "string" ? label : undefined);
  const hasActions = hasMenu(menu) || onRename !== undefined;

  const asMenu = collapsed || flyout;
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!asMenu) setMenuOpen(false);
  }, [asMenu]);
  // Picking a row closes the menu, as in any menu: a page may keep its sidebar
  // mounted while it changes. Not a row that opens more (a group in the menu,
  // a row's own actions), nor a link opened in a new tab.
  const closeOnPick = (event: React.MouseEvent<HTMLElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const picked = (event.target as Element).closest("a[href], button");
    if (!picked || !event.currentTarget.contains(picked)) return;
    if (picked.hasAttribute("aria-expanded") || picked.hasAttribute("aria-haspopup")) return;
    setMenuOpen(false);
  };

  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
  const latest = useRef({ isOpen, setOpen });
  latest.current = { isOpen, setOpen };
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const openForDrag = () => {
      if (!latest.current.isOpen) latest.current.setOpen(true);
    };
    const noteFocus = (event: FocusEvent) => {
      focused.current = event.target;
    };
    trackFocus();
    el.addEventListener("sortableopen", openForDrag);
    el.addEventListener("focusin", noteFocus);
    return () => {
      el.removeEventListener("sortableopen", openForDrag);
      el.removeEventListener("focusin", noteFocus);
    };
  }, []);

  // A folded rail unfolds as the keyboard reaches it, which swaps this row's
  // menu for its open header: focus goes on to the header, not to the page.
  const focused = useRef<EventTarget | null>(null);
  useIsomorphicLayoutEffect(() => {
    const [lost] = focusPath();
    if (!lost || lost.isConnected || lost !== focused.current || !rootRef.current) return;
    focusFirst(getFocusableElements(rootRef.current).slice(0, 1));
  }, [asMenu]);

  if (asMenu) {
    return (
      <Row ref={rootRef} fillWidth data-sortable-open="" {...row}>
        {/* fillWidth keeps the trigger to the rail's column, so its pill is
            the icon's and not the hidden label's width cut at the rail's edge;
            minWidth still opens the menu at full labels. */}
        <Dropdown
          sheet={false}
          placement="right-start"
          fillWidth
          minWidth={192}
          openOn={collapsed ? "click" : openOn}
          open={menuOpen}
          onOpenChange={setMenuOpen}
          trigger={
            <NavItem
              icon={icon}
              label={label}
              selected={selected}
              badge={badge}
              indicator={indicator}
              suffix={
                collapsed ? undefined : (
                  <Icon name="chevronRight" size="xs" onBackground="neutral-weak" />
                )
              }
            />
          }
        >
          {/* The menu is a Nav of its own at full labels, whatever the rail is. */}
          <SidebarRailContext.Provider value={null}>
            <Nav
              density={density}
              variant={variant}
              tone={tone}
              padding="4"
              onClick={closeOnPick}
              aria-label={typeof label === "string" ? label : undefined}
            >
              {/* Beside the rail the menu names its group; beside a labelled row it needn't. */}
              {collapsed ? <NavSection label={label}>{children}</NavSection> : children}
            </Nav>
          </SidebarRailContext.Provider>
        </Dropdown>
      </Row>
    );
  }

  const { renaming } = rename;
  return (
    <Row
      ref={rootRef}
      fillWidth
      radius="m"
      data-sortable-open=""
      transition="micro-medium"
      {...row}
      className={classNames(
        (isOpen || selected) && variant !== "minimal" && styles.group,
        row.className,
      )}
    >
      <Accordion
        open={isOpen}
        onOpenChange={setOpen}
        size={sizes.group.size}
        toggleOnHeaderClick={!renaming}
        action={
          hasActions && !renaming ? (
            <RowMenu
              placement="over"
              name={name}
              onRename={onRename && rename.start}
              slotProps={{
                className: density === "compact" ? styles.groupActionsCompact : styles.groupActions,
              }}
            >
              {menu}
            </RowMenu>
          ) : undefined
        }
        headerProps={{
          ref: headerRef,
          paddingLeft: sizes.group.inset,
          gap: "8",
          // Around a text field the header is a plain box, not a button.
          ...(renaming && {
            role: undefined,
            tabIndex: -1,
            "aria-expanded": undefined,
            "aria-controls": undefined,
          }),
          ...(onRename &&
            !renaming && {
              onDoubleClick: rename.start,
              onKeyDown: (event: React.KeyboardEvent) => {
                if (event.key !== "F2") return;
                event.preventDefault();
                rename.start();
              },
            }),
        }}
        contentProps={{ paddingTop: sizes.group.top, paddingBottom: sizes.group.bottom }}
        style={{ height: `var(--static-space-${sizes.height})` }}
        title={
          <Row
            fillWidth
            gap={sizes.iconGap}
            vertical="center"
            horizontal={indicator || showsBadge(badge) ? "between" : "start"}
            textVariant={`label-${emphasis && selected ? "strong" : "default"}-${sizes.text}`}
            onBackground={emphasis ? (selected ? "neutral-strong" : "neutral-weak") : undefined}
            className={hasActions && !renaming ? actions.room : undefined}
          >
            <Row gap={sizes.iconGap} vertical="center" minWidth={0} fillWidth={renaming}>
              {icon && <Icon name={icon} onBackground="neutral-weak" size="xs" />}
              {renaming ? (
                <RenameField value={name ?? ""} onDone={rename.done} />
              ) : (
                <Row opacity={collapsed ? 0 : 100} transition="micro-medium">
                  {label}
                </Row>
              )}
            </Row>
            {!collapsed &&
              !renaming &&
              (hasActions ? (
                <span className={actions.trailing}>
                  <NavTrailing badge={badge} indicator={indicator} />
                </span>
              ) : (
                <NavTrailing badge={badge} indicator={indicator} />
              ))}
          </Row>
        }
      >
        {/* The rail runs down the centre of the header's icon. */}
        <Row fillWidth gap="8" paddingLeft={sizes.group.rail} paddingRight="12">
          {/* Without the rail the children keep the indent, so switching it
              off never shifts a label. */}
          {rail ? (
            <Line vert background="neutral-alpha-medium" />
          ) : (
            <Row minWidth="1" aria-hidden="true" />
          )}
          <Column fillWidth gap={sizes.gap}>
            {children}
          </Column>
        </Row>
      </Accordion>
    </Row>
  );
};

NavGroup.displayName = "NavGroup";

export type { NavGroupProps };
export { NavGroup };

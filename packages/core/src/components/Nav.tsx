"use client";

import type React from "react";
import { createContext, type ReactNode, useContext } from "react";
import { useStyle } from "../contexts/ThemeProvider.js";
import { SidebarRailContext } from "../internal/sidebarRail.js";
import { useHoverExpand } from "../internal/useHoverExpand.js";
import type { SpacingToken, Tone } from "../types.js";
import classNames from "../utils/cx.js";
import type { Density } from "../utils/density.js";
import { tokenLength } from "../utils/layoutClasses.js";
import { Column } from "./Column.js";
import styles from "./Nav.module.scss";
import { Row } from "./Row.js";

/** The theme-wide density (`style.density`), which a Nav follows unless it sets its own. */
type NavDensity = Density;
type NavVariant = "solid" | "subtle" | "minimal";

interface NavStyle {
  density: NavDensity;
  variant: NavVariant;
  rail: boolean;
  /** The palette the current row is marked in; NavItems take it unless they set their own. Unset, the nearest `data-tint`. */
  tone?: Tone;
  /** Icons only right now: a collapsed Nav that is not expanded over the page. */
  collapsed: boolean;
  /** How NavGroups inside open their rows: inline (`accordion`) or in a menu beside the row (`flyout`). */
  groups?: NavGroups;
  /** What opens a flyout group's menu. */
  groupsOpenOn?: "click" | "hover";
}

type NavGroups = "accordion" | "flyout";

/**
 * The sizes behind each density. `toggle` is the ToggleButton size a row
 * borrows its height from. An `l` row narrows the button's side padding to
 * 8px (Nav.module.scss `.inset`), so with the label's 8px inset its icon sits
 * 16px in; spacious only grows the row, so its text lines up with a normal nav.
 */
const DENSITY = {
  compact: {
    toggle: "m",
    text: "s",
    height: "32",
    gap: "2",
    iconGap: "8",
    section: "xs",
    group: { size: "s", inset: "12", rail: "8", top: "4", bottom: "8" },
  },
  normal: {
    toggle: "l",
    text: "m",
    height: "40",
    gap: "4",
    iconGap: "12",
    section: "xs",
    group: { size: "m", inset: "16", rail: "8", top: "8", bottom: "16" },
  },
  spacious: {
    toggle: "l",
    text: "m",
    height: "48",
    gap: "4",
    iconGap: "12",
    section: "xs",
    group: { size: "m", inset: "16", rail: "8", top: "8", bottom: "16" },
  },
} as const satisfies Record<
  NavDensity,
  {
    toggle: "m" | "l";
    text: "s" | "m";
    height: SpacingToken;
    gap: SpacingToken;
    iconGap: SpacingToken;
    section: "xs" | "s";
    /**
     * The NavGroup's Accordion size, the header inset that puts its icon in
     * line with a NavItem's, the rail's inset inside the open group (so it
     * runs down the centre of that 16px icon: inset + 8, less the Accordion's
     * content padding), and the space above and below its rows.
     */
    group: {
      size: "s" | "m";
      inset: SpacingToken;
      rail: SpacingToken;
      top: SpacingToken;
      bottom: SpacingToken;
    };
  }
>;

const OUTSIDE: NavStyle = {
  density: "normal",
  variant: "solid",
  rail: true,
  collapsed: false,
};

const NavContext = createContext<NavStyle>(OUTSIDE);

/**
 * The look the nearest Nav set, or the defaults outside one. `inNav` says
 * which, for parts such as Sortable that only adapt inside a Nav.
 */
const useNavStyle = () => {
  const style = useContext(NavContext);
  return { ...style, inNav: style !== OUTSIDE, sizes: DENSITY[style.density] };
};

interface NavProps extends React.ComponentProps<typeof Column> {
  /**
   * How tight the rows sit: 32, 40 or 48px tall. Compact is the dashboard
   * size; it also drops the text to the small label. Left out, the theme's
   * `density` (ThemeProvider, `style.density` in the config); set, it wins
   * for this Nav.
   */
  density?: NavDensity;
  /**
   * How the current page stands out. `solid` fills its row. `subtle` fills it
   * and also dims every other row, the docs look. `minimal` drops fills
   * altogether and marks the current row by weight and contrast alone.
   */
  variant?: NavVariant;
  /**
   * The palette the current row is marked in, for every NavItem inside.
   * `neutral` is the grey fill; `brand` tints the current row and colours
   * its label and icon in the brand colour, which is how most apps show the
   * page you are on. Left out, the nearest `data-tint` decides (grey when
   * there is none). A NavItem's own `tone` still wins.
   */
  tone?: Tone;
  /** The vertical line down an open NavGroup. Off, the children keep the indent. */
  rail?: boolean;
  /**
   * Icons only. Labels, badges and section headings fade out but stay each
   * row's accessible name, and a NavGroup opens its rows in a menu beside its
   * icon. The Nav narrows to one icon column plus its own padding. Inside a
   * Sidebar this follows the Sidebar's rail, and the Sidebar sets the width.
   */
  collapsed?: boolean;
  /**
   * With `collapsed`, open over the page, labels and all, while a mouse rests
   * on it or the keyboard is in it, instead of showing a tooltip per icon.
   * The Nav keeps its collapsed width in the layout, so nothing beside it
   * moves. Touch never opens it.
   */
  expandOnHover?: boolean;
  /** How wide `expandOnHover` opens: a number on the px/token scale (default 256) or a spacing token. */
  expandedWidth?: number | SpacingToken;
  /**
   * How every NavGroup inside opens its rows. `accordion` (the default)
   * expands them under the header, behind a rail. `flyout` keeps the list
   * flat: the group is one row with a chevron, and its rows open in a menu
   * beside it, as OpenAI's and Vercel's dashboards do. A NavGroup's own
   * `display` wins.
   */
  groups?: NavGroups;
  /** With `groups="flyout"`: what opens the menu, `"click"` (default) or `"hover"` (a tap on touch). */
  groupsOpenOn?: "click" | "hover";
}

/**
 * A sidebar's navigation: sets density, variant, tone and rail once for every
 * NavItem, NavGroup and NavSection inside it. The rows still work without it,
 * at the defaults.
 */
const Nav = ({
  ref,
  density: own,
  variant = "solid",
  rail = true,
  tone,
  collapsed = false,
  expandOnHover = false,
  expandedWidth = 256,
  groups,
  groupsOpenOn,
  className,
  style,
  children,
  ...column
}: NavProps) => {
  const theme = useStyle().density;
  // One scale for the theme and the Nav: an unknown value falls back to normal.
  const density: NavDensity = own ?? (theme in DENSITY ? theme : "normal");
  // Inside a Sidebar, the Sidebar owns the width, the collapse and the peek:
  // the Nav only follows it into icons and back.
  const sidebar = useContext(SidebarRailContext);
  const standalone = sidebar === null;
  const ownCollapse = standalone && collapsed;
  const { expanded, handlers } = useHoverExpand(ownCollapse && expandOnHover, column);
  const iconsOnly = sidebar ? collapsed || sidebar.iconsOnly : collapsed && !expanded;
  return (
    <NavContext.Provider
      value={{ density, variant, rail, tone, collapsed: iconsOnly, groups, groupsOpenOn }}
    >
      <Column
        ref={ref}
        as="nav"
        fillWidth={!ownCollapse}
        gap={DENSITY[density].gap}
        data-density={density}
        data-variant={variant}
        data-collapsed={
          ownCollapse ? (expanded ? "expanded" : "collapsed") : iconsOnly ? "collapsed" : undefined
        }
        className={classNames(
          ownCollapse && styles.collapsed,
          ownCollapse && expandOnHover && styles.expandable,
          expanded && styles.expanded,
          className,
        )}
        style={
          ownCollapse && expandOnHover
            ? ({
                "--nav-expanded-width":
                  typeof expandedWidth === "number"
                    ? tokenLength(expandedWidth)
                    : `var(--static-space-${expandedWidth})`,
                ...style,
              } as React.CSSProperties)
            : style
        }
        {...column}
        {...handlers}
      >
        {children}
      </Column>
    </NavContext.Provider>
  );
};

Nav.displayName = "Nav";

interface NavSectionProps extends Omit<React.ComponentProps<typeof Column>, "title"> {
  /** The heading over the rows. Omit it for an untitled block. */
  label?: ReactNode;
  /** A control at the end of the heading, such as an add button. */
  action?: ReactNode;
}

/**
 * A titled block of rows: "Projects", "Pinned", "Resources". The heading is
 * small and strong, in line with the rows' icons, so it groups the rows
 * without a divider; it stays a step dimmer than them so the rows are what you read.
 * Sixteen pixels above the heading set sections apart, four below lift it off its rows.
 */
const NavSection = ({ ref, label, action, children, ...column }: NavSectionProps) => {
  const { sizes, collapsed } = useNavStyle();
  const inset = sizes.toggle === "m" ? "12" : "16";
  return (
    <Column ref={ref} fillWidth gap={sizes.gap} {...column}>
      {(label || action) && (
        <Row
          fillWidth
          position="relative"
          vertical="center"
          horizontal="between"
          gap="8"
          minHeight="24"
          paddingLeft={inset}
          paddingRight="4"
          paddingTop="16"
          paddingBottom="4"
          textVariant={`label-strong-${sizes.section}`}
          onBackground="neutral-medium"
        >
          <Row
            fillWidth
            vertical="center"
            horizontal="between"
            gap="8"
            opacity={collapsed ? 0 : 100}
            transition="micro-medium"
          >
            {label}
            {action}
          </Row>
          {/* Folded to icons, the heading keeps its height but shows
              nothing: space sets the groups apart, as the labels do open,
              and the rows don't jump when the rail opens. */}
        </Row>
      )}
      {children}
    </Column>
  );
};

NavSection.displayName = "NavSection";

export type { NavDensity, NavGroups, NavProps, NavSectionProps, NavVariant };
export { Nav, NavSection, useNavStyle };

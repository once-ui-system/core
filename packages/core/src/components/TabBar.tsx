"use client";

import type React from "react";
import {
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { IconName } from "../icons.js";
import type { Schemes } from "../types.js";
import classNames from "../utils/cx.js";
import { haptic } from "../utils/haptic.js";
import { Column } from "./Column.js";
import { Drawer } from "./Drawer.js";
import { ElementType } from "./ElementType.js";
import { Grid } from "./Grid.js";
import { Icon } from "./Icon.js";
import { Input } from "./Input.js";
import { Row } from "./Row.js";
import { useSidebar } from "./Sidebar.js";
import styles from "./TabBar.module.scss";
import { Text } from "./Text.js";
import { VisuallyHidden } from "./VisuallyHidden.js";

// The bend at the rim (Chromium), loaded only by glass bars.
const GlassFilter = lazy(() => import("../internal/liquidGlass.js"));

type TabBarBreakpoint = "xs" | "s" | "m" | "l";

interface TabBarProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** What the bar navigates, for a screen reader: "Product", "Main". */
  "aria-label": string;
  /**
   * Shown at and below this breakpoint, hidden above it, where a Sidebar does
   * the job. Default `"s"`, the edge where Sidebar turns into a drawer. `false`
   * shows it at every width.
   */
  showBelow?: TabBarBreakpoint | false;
  /**
   * Leave room for the bar in the layout: an empty block as tall as the bar,
   * where the TabBar is rendered, so the end of a page is never under it.
   * Default true. Turn it off and pad the scrolling column with
   * `var(--tab-bar-height)` yourself when the TabBar sits outside it.
   */
  spacer?: boolean;
  /**
   * `docked` (default): edge to edge along the bottom, behind a hairline.
   * `floating`: a rounded, translucent pill a step in from the edges, the
   * page showing through it, as Instagram's and iOS 26's bars do.
   * `glass`: the floating pill in liquid glass (as `LiquidGlass`): a lit rim
   * and sheen everywhere, the backdrop bending at the edge in Chromium.
   */
  variant?: "docked" | "floating" | "glass";
  /**
   * What the bar does while the page scrolls down, giving a phone's screen to
   * the content; the first scroll up brings it back.
   * `shrink`: a floating bar draws itself smaller and stays in reach, as
   * Instagram's does; a tap on it brings it back to full size. Suits long
   * screens people read or browse (feeds, chat, lists, docs), not forms or
   * screens with a sticky action near the bar. A docked bar hides instead.
   * `hide`: slides out of view. Default `none`.
   */
  collapseOnScroll?: "none" | "shrink" | "hide";
  /** Same as `collapseOnScroll="hide"`. */
  hideOnScroll?: boolean;
  /** Two to five TabBarItems; a TabBarSidebarTrigger as the last one. */
  children: ReactNode;
}

/**
 * The phone's navigation: a bar along the bottom edge with the few places
 * people go most, in thumb reach. Pairs with Sidebar: above `showBelow` the
 * Sidebar is the navigation and the bar is hidden; below it, the Sidebar is a
 * drawer that a TabBarSidebarTrigger ("More") opens, holding everything that
 * did not fit in the bar.
 *
 * It sits on the page background behind a hairline and keeps clear of the
 * home indicator (`env(safe-area-inset-bottom)`). The current item, `selected`,
 * is `aria-current="page"` and fills its slot with a soft tile: every item is
 * its full share of the bar, icon and label centred, so the tap target and the
 * highlight are the same shape.
 */
function TabBar({
  showBelow = "s",
  spacer = true,
  variant = "docked",
  hideOnScroll = false,
  collapseOnScroll = hideOnScroll ? "hide" : "none",
  className,
  children,
  ...nav
}: TabBarProps) {
  const shown = showBelow ? styles[`below-${showBelow}`] : styles.always;
  const floating = variant !== "docked";
  // Glass is the floating pill with a glass surface: it takes floating's shape.
  const look = classNames(styles[variant], variant === "glass" && styles.floating);
  const collapse = collapseOnScroll === "shrink" && !floating ? "hide" : collapseOnScroll;
  const [collapsed, expand] = useCollapseOnScroll(collapse !== "none");
  const navRef = useRef<HTMLElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const pillReady = useSlidingPill(navRef, pillRef);
  return (
    <>
      {spacer && <div className={classNames(styles.spacer, look, shown)} aria-hidden="true" />}
      <nav
        className={classNames(styles.bar, look, shown, className)}
        data-hidden={(collapsed && collapse === "hide") || undefined}
        data-shrunk={(collapsed && collapse === "shrink") || undefined}
        // A press on a shrunk bar brings it back; the tap still goes through.
        onPointerDown={collapsed && collapse === "shrink" ? expand : undefined}
        data-pill={pillReady || undefined}
        {...nav}
        ref={navRef}
      >
        <span ref={pillRef} className={styles.pill} aria-hidden="true" />
        {children}
        {variant === "glass" && (
          <Suspense fallback={null}>
            <GlassFilter target={navRef} refraction={0.5} blur={1.5} saturation={1.6} />
          </Suspense>
        )}
      </nav>
    </>
  );
}

TabBar.displayName = "TabBar";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * One tile behind the items that slides to the selected one, as
 * SegmentedControl's pill does: it only moves, and the items themselves show
 * no tile and change no colour over time, so nothing fades while it travels.
 * Until it is placed (and on the server) the selected item keeps its own tile.
 */
function useSlidingPill(
  navRef: React.RefObject<HTMLElement | null>,
  pillRef: React.RefObject<HTMLSpanElement | null>,
) {
  const [ready, setReady] = useState(false);
  const shown = useRef(false);

  // After every render, since selection is each item's own prop.
  useIsomorphicLayoutEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav || !pill) return;
    const selected = nav.querySelector<HTMLElement>("[data-selected]");
    if (!selected) {
      pill.style.opacity = "0";
      shown.current = false;
      return;
    }
    // Appearing (first paint, or after no item was selected), it starts in
    // place instead of sliding in from wherever it was last.
    const jump = !shown.current;
    if (jump) pill.style.transition = "none";
    pill.style.width = `${selected.offsetWidth}px`;
    pill.style.height = `${selected.offsetHeight}px`;
    pill.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
    pill.style.opacity = "1";
    if (jump) {
      void pill.offsetWidth;
      pill.style.removeProperty("transition");
    }
    shown.current = true;
    if (!ready) setReady(true);
  });

  // The bar resizing (rotation, a label changing) moves the item under the
  // pill: follow it there without the slide.
  useEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav || !pill || typeof ResizeObserver === "undefined") return;
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      const selected = nav.querySelector<HTMLElement>("[data-selected]");
      if (!selected) return;
      pill.style.transition = "none";
      pill.style.width = `${selected.offsetWidth}px`;
      pill.style.height = `${selected.offsetHeight}px`;
      pill.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
      void pill.offsetWidth;
      pill.style.removeProperty("transition");
    });
    observer.observe(nav);
    return () => observer.disconnect();
  }, [navRef, pillRef]);

  return ready;
}

/** Travel before a scroll counts as a direction, so a jitter does not flicker the bar. */
const SCROLL_SLOP = 8;

/**
 * How far a scroll event's box is scrolled, when it is the page's own scroll:
 * the window, or a box at least half the screen tall (an app shell's `main`
 * scrolls in its own box). Small inner scrollers return null.
 */
function pageScrollTop(target: EventTarget | null): number | null {
  if (!(target instanceof HTMLElement) || target === document.documentElement)
    return window.scrollY;
  return target.clientHeight >= window.innerHeight / 2 ? target.scrollTop : null;
}

/** True while the page has scrolled down since it last scrolled up; and a way to undo it. */
function useCollapseOnScroll(enabled: boolean): [boolean, () => void] {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  const source = useRef<EventTarget | null>(null);
  useEffect(() => {
    if (!enabled) {
      setHidden(false);
      return;
    }
    last.current = window.scrollY;
    source.current = null;
    const onScroll = (event: Event) => {
      const y = pageScrollTop(event.target);
      if (y === null) return;
      // Another box took over the scrolling: start measuring from it. The
      // window and the document are one page scroll.
      const box = event.target;
      const target =
        box instanceof HTMLElement && box !== document.documentElement ? box : document;
      if (source.current === null) source.current = document;
      if (target !== source.current) {
        source.current = target;
        last.current = y;
        return;
      }
      const delta = y - last.current;
      if (Math.abs(delta) < SCROLL_SLOP) return;
      // Near the top it always shows; past it, down hides and up shows.
      setHidden(delta > 0 && y > 64);
      last.current = y;
    };
    // Capture, so a scrolling box's events arrive too (they do not bubble).
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", onScroll, { capture: true });
  }, [enabled]);
  return [hidden, () => setHidden(false)];
}

interface TabBarItemProps {
  /** Where it goes. Rendered through the app's Link adapter, like NavItem. */
  href?: string;
  /** Instead of `href`, for an item that opens something. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  icon: IconName;
  /** Short: one word fits best, and a long one ends in an ellipsis. */
  label: ReactNode;
  /** The current page. */
  selected?: boolean;
  /**
   * A count on the icon: 0 hides it, more than 9 prints as 9+. `true` is a
   * dot, for unread with no number worth showing.
   */
  badge?: number | boolean;
  className?: string;
  style?: React.CSSProperties;
  /** For a TabBarSidebarTrigger and other items that open a dialog. */
  "aria-haspopup"?: "dialog" | "menu";
  "aria-expanded"?: boolean;
}

/** One place in a TabBar: an icon over a short label. */
function TabBarItem({
  href,
  onClick,
  icon,
  label,
  selected = false,
  badge,
  className,
  style,
  ...aria
}: TabBarItemProps) {
  const count = typeof badge === "number" ? badge : 0;
  // A light tick when the place changes, as a native tab bar gives.
  const press = (event: React.MouseEvent<HTMLElement>) => {
    if (!selected) haptic("selection");
    onClick?.(event);
  };
  const content = (
    <>
      <span className={styles.icon}>
        <Icon name={icon} size="s" />
        {badge === true && <span className={styles.dot} aria-hidden="true" />}
        {count > 0 && (
          <span className={styles.count} aria-hidden="true">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </span>
      <span className={styles.label}>{label}</span>
      {count > 0 && <VisuallyHidden>, {count} unread</VisuallyHidden>}
    </>
  );
  return (
    <ElementType
      href={href}
      onClick={press}
      type={href ? undefined : "button"}
      className={classNames(styles.item, className)}
      style={style}
      aria-current={selected && href ? "page" : undefined}
      data-selected={selected || undefined}
      {...aria}
    >
      {content}
    </ElementType>
  );
}

TabBarItem.displayName = "TabBarItem";

interface TabBarSidebarTriggerProps
  extends Omit<TabBarItemProps, "href" | "onClick" | "icon" | "label"> {
  /** The word under the icon; More by default. */
  label?: ReactNode;
  /** Default `moreHorizontal`. */
  icon?: IconName;
}

/**
 * The last item of a TabBar: opens the Sidebar's phone drawer, which holds
 * every other place. Selected while the drawer is open, and when the current
 * page is one of the places only the drawer lists (pass `selected`). Needs a
 * SidebarProvider around both, as SidebarTrigger does.
 */
function TabBarSidebarTrigger({ label, icon, selected, ...item }: TabBarSidebarTriggerProps) {
  const { mobileOpen, setMobileOpen } = useSidebar();
  return (
    <TabBarItem
      icon={icon ?? "moreHorizontal"}
      label={label ?? "More"}
      selected={selected || mobileOpen}
      aria-haspopup="dialog"
      aria-expanded={mobileOpen}
      onClick={() => setMobileOpen(!mobileOpen)}
      {...item}
    />
  );
}

TabBarSidebarTrigger.displayName = "TabBarSidebarTrigger";

/** One place on TabBarMore's page or sheet. */
interface TabBarMorePlace {
  href: string;
  icon: IconName;
  label: string;
  /** The current page. Marks the tile, and the More item too. */
  selected?: boolean;
  /** As on TabBarItem: a count, or `true` for a dot. */
  badge?: number | boolean;
  /**
   * A heading to group places under, such as the Sidebar section they come from. Groups
   * keep the order their first place has; places without a group come first, unheaded.
   */
  group?: string;
  /** The icon's colour in the `launcher` look. Left out, the places take turns through a set of hues. */
  hue?: Schemes;
}

/** The hues launcher tiles take turns through when a place names none. */
const LAUNCHER_HUES: Schemes[] = [
  "yellow",
  "blue",
  "cyan",
  "violet",
  "green",
  "orange",
  "pink",
  "aqua",
];

interface TabBarMoreProps extends Omit<TabBarItemProps, "href" | "onClick" | "icon" | "label"> {
  /** The places that did not fit in the bar, as a grid of tiles. */
  places: readonly TabBarMorePlace[];
  /** The word under the icon; More by default. */
  label?: string;
  /** Default `moreHorizontal`. */
  icon?: IconName;
  /** The sheet's heading, and the page's name for screen readers. Defaults to `label`. */
  title?: ReactNode;
  /** Above the tiles: the one link people open More for, such as their live site. */
  header?: ReactNode;
  /**
   * Under the tiles: the workspace switcher, the account, Help and Feedback,
   * whatever the Sidebar keeps at its foot.
   */
  footer?: ReactNode;
  /** Tiles per row. Default 2; 3 in the `sheet` look. */
  columns?: 2 | 3 | 4;
  /**
   * `launcher` (default): a page of big tiles above the bar, each with its
   * name top left and a coloured icon bottom left, and a search field over the
   * bar that filters them. `sheet`: a bottom sheet of small tiles, also the
   * default when `columns` is 3 or 4.
   */
  look?: "sheet" | "launcher";
  /** The launcher's search field placeholder. Default "Search". */
  searchLabel?: string;
  /** Open it from outside, with `onOpenChange`. Left out, the item keeps its own state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * The last item of a TabBar for an app with no Sidebar drawer: opens a page
 * with every other place as a tile, two to a row, then a foot slot for the
 * workspace and account. Tapping a tile or an item of the bar closes it. The
 * item is selected while it is open and when the current page is one of its
 * places. `look="sheet"` opens a bottom sheet instead.
 */
function TabBarMore({
  places,
  label: labelProp,
  icon = "moreHorizontal",
  title,
  header,
  footer,
  columns: columnsProp,
  look: lookProp,
  searchLabel = "Search",
  open: openProp,
  onOpenChange,
  selected,
  badge,
  ...item
}: TabBarMoreProps) {
  const label = labelProp ?? "More";
  const look = lookProp ?? (columnsProp && columnsProp > 2 ? "sheet" : "launcher");
  const columns = columnsProp ?? (look === "launcher" ? 2 : 3);
  const [ownOpen, setOwnOpen] = useState(false);
  const [query, setQuery] = useState("");
  // The launcher goes beside the bar, in the bar's own parent: the bar's
  // backdrop filter would hold a fixed child inside it, and a portal to the
  // body could land under the bar's stacking context.
  const [host, setHost] = useState<HTMLElement | null>(null);
  const barRef = useRef<HTMLElement | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const open = openProp ?? ownOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  };
  const inside = places.some((place) => place.selected);
  const groups: { name?: string; places: TabBarMorePlace[] }[] = [];
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? places.filter((place) => place.label.toLowerCase().includes(needle))
    : places;
  const hueOf = (place: TabBarMorePlace) =>
    place.hue ?? LAUNCHER_HUES[places.indexOf(place) % LAUNCHER_HUES.length];

  const isPage = open && look === "launcher";
  // The launcher closes on Escape, like the sheet, and on a tap on any link:
  // the bar stays in reach under it, and its page would open behind. It also
  // goes when the bar does, as on a phone turned on its side, since the bar
  // holds the item that closes it.
  useEffect(() => {
    if (!isPage) return;
    const onKey = (event: KeyboardEvent) => {
      // A menu open over it takes the key first.
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setOpen(false);
      barRef.current?.querySelector<HTMLElement>('[aria-haspopup="dialog"]')?.focus();
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) setOpen(false);
    };
    const onResize = () => {
      if (barRef.current?.getClientRects().length === 0) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
    };
  });
  // Focus goes to the page itself, not to the search field, whose keyboard
  // would cover the tiles.
  useEffect(() => {
    if (isPage) pageRef.current?.focus({ preventScroll: true });
  }, [isPage]);
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  for (const place of look === "launcher" ? shown : places) {
    const found = groups.find((g) => g.name === place.group);
    if (found) found.places.push(place);
    else if (place.group === undefined) groups.unshift({ places: [place] });
    else groups.push({ name: place.group, places: [place] });
  }
  const unread = badge ?? (places.some((place) => place.badge) ? true : undefined);

  return (
    <>
      {look === "launcher" && (
        <span
          hidden
          ref={(node) => {
            barRef.current = node?.parentElement ?? null;
            setHost(node?.parentElement?.parentElement ?? null);
          }}
        />
      )}
      <TabBarItem
        icon={icon}
        label={label}
        selected={selected || inside || open}
        badge={unread}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        {...item}
      />
      {look === "launcher" ? (
        open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={pageRef}
            className={styles.launcher}
            role="dialog"
            tabIndex={-1}
            aria-label={typeof title === "string" ? title : label}
          >
            <Column fillWidth gap="20" className={styles.launcherBody}>
              {!needle && header}
              {groups.map((group) => (
                <Column key={group.name ?? ""} fillWidth gap="12">
                  {group.name && (
                    <Row paddingX="4">
                      <Text as="h3" textVariant="label-strong-s" onBackground="neutral-weak">
                        {group.name}
                      </Text>
                    </Row>
                  )}
                  <Grid as="ul" columns={String(columns) as "2" | "3" | "4"} gap="16" fillWidth>
                    {group.places.map((place) => {
                      const count = typeof place.badge === "number" ? place.badge : 0;
                      return (
                        <Row as="li" key={place.href} className={styles.place}>
                          <ElementType
                            href={place.href}
                            onClick={() => setOpen(false)}
                            className={classNames(
                              styles.launcherTile,
                              "display-flex fill-width focus-ring text-decoration-none",
                            )}
                            aria-current={place.selected ? "page" : undefined}
                            data-selected={place.selected || undefined}
                          >
                            <Text
                              textVariant="heading-default-xs"
                              onBackground="neutral-strong"
                              className={styles.placeLabel}
                            >
                              {place.label}
                            </Text>
                            <span
                              className={styles.launcherIcon}
                              style={
                                {
                                  "--launcher-hue": `var(--scheme-${hueOf(place)}-600)`,
                                } as React.CSSProperties
                              }
                            >
                              <Icon name={place.icon} size="l" variant="solid" />
                              {place.badge === true && (
                                <span className={styles.dot} aria-hidden="true" />
                              )}
                              {count > 0 && (
                                <span className={styles.count} aria-hidden="true">
                                  {count > 9 ? "9+" : count}
                                </span>
                              )}
                            </span>
                            {count > 0 && <VisuallyHidden>, {count} unread</VisuallyHidden>}
                          </ElementType>
                        </Row>
                      );
                    })}
                  </Grid>
                </Column>
              ))}
              {!needle && footer}
            </Column>
            <div className={styles.launcherSearch}>
              <Input
                id="tab-bar-more-search"
                placeholder={searchLabel}
                aria-label={searchLabel}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                prefix={<Icon name="search" size="s" onBackground="neutral-weak" />}
              />
            </div>
          </div>,
          host ?? document.body,
        )
      ) : (
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          side="bottom"
          title={title ?? label}
          footer={footer}
        >
          <Column fillWidth gap="20">
            {header}
            {groups.map((group) => (
              <Column key={group.name ?? ""} fillWidth gap="8">
                {group.name && (
                  <Row paddingX="4">
                    <Text as="h3" textVariant="label-strong-s" onBackground="neutral-weak">
                      {group.name}
                    </Text>
                  </Row>
                )}
                <Grid as="ul" columns={String(columns) as "2" | "3" | "4"} gap="8" fillWidth>
                  {group.places.map((place) => {
                    const count = typeof place.badge === "number" ? place.badge : 0;
                    return (
                      <Row as="li" key={place.href} className={styles.place}>
                        <ElementType
                          href={place.href}
                          onClick={() => setOpen(false)}
                          className="display-flex fill-width radius-l focus-ring text-decoration-none"
                          aria-current={place.selected ? "page" : undefined}
                        >
                          <Column
                            fillWidth
                            center
                            gap="8"
                            paddingX="8"
                            paddingY="16"
                            radius="l"
                            background={place.selected ? "brand-alpha-weak" : "neutral-alpha-weak"}
                            border={place.selected ? "brand-alpha-medium" : "transparent"}
                          >
                            <span className={styles.icon}>
                              <Icon
                                name={place.icon}
                                size="s"
                                onBackground={place.selected ? "brand-strong" : "neutral-strong"}
                              />
                              {place.badge === true && (
                                <span className={styles.dot} aria-hidden="true" />
                              )}
                              {count > 0 && (
                                <span className={styles.count} aria-hidden="true">
                                  {count > 9 ? "9+" : count}
                                </span>
                              )}
                            </span>
                            <Text
                              textVariant="label-default-s"
                              align="center"
                              onBackground={place.selected ? "brand-strong" : "neutral-strong"}
                              className={styles.placeLabel}
                            >
                              {place.label}
                            </Text>
                            {count > 0 && <VisuallyHidden>, {count} unread</VisuallyHidden>}
                          </Column>
                        </ElementType>
                      </Row>
                    );
                  })}
                </Grid>
              </Column>
            ))}
          </Column>
        </Drawer>
      )}
    </>
  );
}

TabBarMore.displayName = "TabBarMore";

export type {
  TabBarBreakpoint,
  TabBarItemProps,
  TabBarMorePlace,
  TabBarMoreProps,
  TabBarProps,
  TabBarSidebarTriggerProps,
};
export { TabBar, TabBarItem, TabBarMore, TabBarSidebarTrigger };

"use client";

import {
  Avatar,
  Column,
  Dropdown,
  Icon,
  IconButton,
  type IconName,
  Kbar,
  type KbarItem,
  Logo,
  mascotStateArt,
  Nav,
  NavGroup,
  NavItem,
  NavSection,
  Option,
  PullToRefresh,
  parseSidebarCookie,
  Row,
  Sidebar,
  SidebarContent,
  type SidebarCookieState,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  type StateArt,
  StateArtProvider,
  sidebarCookieName,
  TabBar,
  TabBarItem,
  TabBarMore,
  TabBarSidebarTrigger,
  Text,
  useNavStyle,
  useSidebar,
  WorkspaceSwitcher,
  type WorkspaceSwitcherItem,
} from "@once-ui-system/core";
import {
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import classNames from "../internal/cx.js";
import { identityLogo } from "../internal/identityLogo.js";
import { SettingsDialog } from "../settings/SettingsDialog.js";
import type { SettingsDialogSection } from "../settings/types.js";
import { useSettingsDialog } from "../settings/useSettingsDialog.js";
import {
  AppAppearance,
  type AppAppearancePreferences,
  useAppAppearanceDefaults,
} from "./AppAppearance.js";
import { type AppPageHeaderLook, type AppPageRoute, PageHeaderFrame } from "./AppPageHeader.js";
import styles from "./AppShell.module.scss";
import { HelpMenu } from "./HelpMenu.js";
import { type AppShellLabels, defaultAppShellLabels } from "./labels.js";
import type { AppFootItem, AppManifest, AppSlotName } from "./manifest.js";
import {
  type AppNavLayout,
  appKey,
  appNavCookieName,
  arrangeAppNav,
  parseAppNavLayout,
  serializeAppNavLayout,
  showAppNavRow,
} from "./navLayout.js";
import { appLabel, fillAppHref, type ResolvedNavItem, resolveAppNav } from "./resolve.js";

/**
 * What the app knows at runtime. The manifest says what the shell holds;
 * these say who is looking, what they may see and how many things wait.
 */
export interface AppShellAdapters {
  user?: { name: string; email?: string; avatar?: string };
  workspaces?: {
    items: WorkspaceSwitcherItem[];
    current: string;
    /** Usually a navigation to the same page in the other workspace. */
    onChange: (value: string) => void;
    /** Opens "New workspace"; left out, the manifest's `workspaces.create` link. */
    onCreate?: () => void;
  };
  /** Answers `can` on nav entries. The server still guards every route. */
  can?: (capability: string) => boolean;
  /** Answers `feature` on nav entries. */
  feature?: (key: string) => boolean;
  /** A feature this workspace has as New: its rows get a New badge. */
  featureIsNew?: (key: string) => boolean;
  /** The person's role, ranked by the manifest's `roles`. */
  role?: string;
  /** Words for `t:` labels. */
  translate?: (key: string) => string;
  /** Counts beside nav entries, by the entry's `badge` key. */
  badges?: Record<string, number | undefined>;
  /** The bell: `panel` opens under it; with `href` and no panel it links to that page. */
  notifications?: { unread: number; panel?: ReactNode; href?: string };
  /** Opens the Chirio widget on its feedback form or its changelog. */
  onFeedback?: (view: "feedback" | "changelog") => void;
  /** There is changelog news this person hasn't opened: a dot on Help and What's new. */
  feedbackUnread?: boolean;
  onSignOut?: () => void;
  /** The app's own ⌘K entries, for a source the manifest names beyond nav, workspaces and settings. */
  commands?: Record<string, KbarItem[]>;
  /**
   * Content for the settings sections the manifest lists, by name (Appearance
   * is the shell's own). `appSettingsSections({ account, organization })`
   * fills profile, security and general from the settings blocks.
   */
  settingsSections?: Record<string, Omit<SettingsDialogSection, "value">>;
  /** Loads and keeps appearance choices on the person's account (`appearance.persist: "account"`). */
  preferences?: AppAppearancePreferences;
  accent?: { current: string; onChange: (name: string) => void };
  /** `phone.pullToRefresh`'s reload (`router.refresh`); left out, the page reloads. */
  onRefresh?: () => unknown;
}

export interface AppShellProps {
  manifest: AppManifest;
  /** The current path, from the router (`usePathname()` in Next.js). */
  pathname: string;
  adapters?: AppShellAdapters;
  /** The components the manifest's `slots` name, by that name. */
  slots?: Record<string, ReactNode>;
  /** The rail's width and fold from its cookie, read on the server for the first paint. */
  saved?: SidebarCookieState;
  /**
   * How this person arranged the nav (`nav.customize`), from its cookie, read
   * on the server for the first paint: `parseAppNavLayout` on the cookie
   * `appNavCookieName(manifest)`. Left out, it applies once the page loads.
   */
  savedNav?: AppNavLayout;
  /**
   * How every page header looks, the ones drawn from the nav too: a title in
   * the app's own font, icon-only actions on phones. A page's `AppPageHeader`
   * can still set its own.
   */
  pageHeader?: AppPageHeaderLook;
  labels?: Partial<AppShellLabels>;
  /** What `EmptyState`s inside show per kind: the app's mascot by default, your own, or `false` for icons. */
  stateArt?: StateArt | false;
  children: ReactNode;
}

/**
 * Keeps the hover-opened rail open while one of its menus is open. A menu
 * renders in a portal outside the rail, so when it takes focus the rail's
 * blur handler sees focus leave and folds it under the pointer. A blur into a
 * dropdown stops here, before it reaches the rail (Aveiro's and Chirio's).
 */
function HoldOpenForMenus({ children }: { children: ReactNode }) {
  return (
    <Column
      fillWidth
      gap="4"
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Element && next.closest('[data-role="dropdown-portal"]')) {
          event.stopPropagation();
        }
      }}
    >
      {children}
    </Column>
  );
}

/** Shows its content only while the rail is open: a folded rail has no room for it. */
function OpenRailOnly({ children }: { children: ReactNode }) {
  const { collapsed } = useNavStyle();
  return collapsed ? null : children;
}

/**
 * A row's icon with a brand dot on its corner while the rail is folded, when
 * the row has a count: the folded rail hides the count itself.
 */
function RailIcon({ name, count }: { name: IconName; count?: number }) {
  const { collapsed } = useNavStyle();
  return (
    <Row vertical="center">
      <Icon name={name} size="xs" onBackground="neutral-weak" />
      {collapsed && count ? (
        <Row
          position="absolute"
          top="0"
          right="0"
          width="8"
          height="8"
          radius="full"
          solid="brand-strong"
        />
      ) : null}
    </Row>
  );
}

function UnreadDot() {
  return <Row width="8" height="8" radius="full" solid="brand-strong" aria-hidden />;
}

const NO_ADAPTERS: AppShellAdapters = {};
const NO_SLOTS: Record<string, ReactNode> = {};

/** The narrowest the icon rail opens to; the header is laid out at it. */
const RAIL_OPEN_MIN = 224;

/**
 * The narrowest the Help and account menus draw. It goes on the panel, whose
 * width includes its border: on the content inside, it overflowed a panel as
 * wide as the rail's row and drew a horizontal scrollbar on Windows.
 */
const MENU_MIN = "14rem";

// Loaded when someone first opens it: most visits never do.
const CustomizeNav = lazy(() => import("./CustomizeNav.js"));

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** The person's arrangement and what changes it, kept in a cookie. */
function useNavLayout(manifest: AppManifest, saved: AppNavLayout | undefined) {
  const [layout, setLayout] = useState<AppNavLayout>(saved ?? {});
  const cookie = appNavCookieName(manifest);
  const read = !!manifest.nav.customize && !saved;
  useEffect(() => {
    if (!read) return;
    const found = document.cookie.split("; ").find((part) => part.startsWith(`${cookie}=`));
    if (found) setLayout(parseAppNavLayout(found.slice(cookie.length + 1)));
  }, [read, cookie]);
  const change = (next: AppNavLayout) => {
    setLayout(next);
    const value = serializeAppNavLayout(next);
    // biome-ignore lint/suspicious/noDocumentCookie: the server reads this cookie for the first paint; the Cookie Store API is not in Safari or Firefox.
    document.cookie = `${cookie}=${value}; path=/; max-age=${value ? COOKIE_MAX_AGE : 0}; samesite=lax`;
  };
  return [layout, change] as const;
}

// React 18 warns about a layout effect on the server, where it never runs.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Without `saved`, as on a page rendered ahead of time, the cookie is read
 * here instead: before the first paint after the script runs. A sidebar left
 * open otherwise came back as a rail on every load.
 */
function RestoreSidebar({ persist }: { persist: string }) {
  const { setCollapsed, setWidth } = useSidebar();
  useBrowserLayoutEffect(() => {
    const cookie = sidebarCookieName(persist);
    const found = document.cookie.split("; ").find((part) => part.startsWith(`${cookie}=`));
    const saved = parseSidebarCookie(found?.slice(cookie.length + 1));
    if (saved.width !== undefined) setWidth(saved.width);
    if (saved.collapsed !== undefined) setCollapsed(saved.collapsed);
  }, [persist, setCollapsed, setWidth]);
  return null;
}

/** The More row: a group, with the folded rail's dot when a page in it has something waiting. */
function MoreGroup({
  label,
  waiting,
  children,
}: {
  label: string;
  waiting: boolean;
  children: ReactNode;
}) {
  const { collapsed } = useNavStyle();
  return (
    <Row fillWidth position="relative">
      <NavGroup label={label} icon="moreHorizontal" indicator={waiting}>
        {children}
      </NavGroup>
      {collapsed && waiting ? (
        <Row
          position="absolute"
          top="4"
          left="24"
          width="8"
          height="8"
          radius="full"
          solid="brand-strong"
          pointerEvents="none"
          aria-hidden
        />
      ) : null}
    </Row>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Whether the window has scrolled from the top (phones scroll the page). */
function usePageScrolled(watch: boolean) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!watch) return;
    const read = () => setScrolled(window.scrollY > 0);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, [watch]);
  return scrolled;
}

/**
 * The whole signed-in frame from an `app.json`: core's Sidebar as an icon rail
 * (or open rows), the workspace switcher on top, labelled nav sections, Help,
 * the bell and the account at the foot, a tab bar on phones, ⌘K and the
 * settings dialog. The app writes its pages, passes the adapters, and fills
 * the slots its manifest names.
 */
export function AppShell({
  manifest,
  pathname,
  adapters: adaptersProp,
  slots: slotsProp,
  saved,
  savedNav,
  pageHeader,
  labels: labelsProp,
  stateArt: stateArtProp,
  children,
}: AppShellProps) {
  const adapters = adaptersProp ?? NO_ADAPTERS;
  const slots = slotsProp ?? NO_SLOTS;
  const labels = useMemo(() => ({ ...defaultAppShellLabels, ...labelsProp }), [labelsProp]);
  const t = (text: string | undefined) => appLabel(text, adapters.translate);
  const workspace = adapters.workspaces?.current;
  const icons = manifest.nav.rail === "icons";
  const appSeed = appKey(manifest);
  const persist = `${appSeed}-rail`;
  const stateArt = useMemo(
    () => (stateArtProp === false ? null : (stateArtProp ?? mascotStateArt({ seed: appSeed }))),
    [stateArtProp, appSeed],
  );
  const settings = useSettingsDialog();
  const [searchOpen, setSearchOpen] = useState(false);
  useAppAppearanceDefaults(manifest.appearance, adapters.preferences, adapters.accent?.onChange);

  const nav = useMemo(
    () =>
      resolveAppNav(manifest, {
        pathname,
        workspace,
        can: adapters.can,
        feature: adapters.feature,
        featureIsNew: adapters.featureIsNew,
        role: adapters.role,
        translate: adapters.translate,
      }),
    [
      manifest,
      pathname,
      workspace,
      adapters.can,
      adapters.feature,
      adapters.featureIsNew,
      adapters.role,
      adapters.translate,
    ],
  );

  const customize = !!manifest.nav.customize;
  const [layout, changeLayout] = useNavLayout(manifest, savedNav);
  const arranged = useMemo(() => arrangeAppNav(manifest, nav, layout), [manifest, nav, layout]);
  // `undefined` until the dialog is first opened, so its code loads only then.
  const [customizing, setCustomizing] = useState<boolean>();
  const [moreOpen, setMoreOpen] = useState(false);
  // The row a right-click landed on, and the page it links to.
  const [rowMenu, setRowMenu] = useState<{ id?: string; href?: string }>({});

  // What the nav says about this page, for its header.
  const pageRoute = useMemo((): AppPageRoute | undefined => {
    const item = nav.items.find((entry) => entry.selected);
    if (!item) return undefined;
    const child = item.items?.find((entry) => entry.selected);
    return {
      title: child?.label ?? item.label,
      href: child?.href ?? item.href,
      info: item.info,
      tabs: item.tabs?.map(({ href, label, badge: key }) => ({
        href,
        label,
        badge:
          key === "new" ? labels.newTag : key ? adapters.badges?.[key] || undefined : undefined,
      })),
    };
  }, [nav, labels.newTag, adapters.badges]);

  const slot = (name: AppSlotName): ReactNode => {
    const component = manifest.slots?.[name];
    return component ? (slots[component] ?? null) : null;
  };
  const badge = (key?: string): ReactNode => {
    if (!key) return undefined;
    if (key === "new") return labels.newTag;
    const count = adapters.badges?.[key];
    return count ? count : undefined;
  };
  const count = (key?: string) => (key && key !== "new" ? adapters.badges?.[key] : undefined);
  const fill = (href: string) => fillAppHref(href, workspace);

  // Settings: the sections the manifest lists that the shell can draw or the app filled.
  const sections = useMemo(() => {
    const list: SettingsDialogSection[] = [];
    const add = (name: string, group: string) => {
      const own = adapters.settingsSections?.[name];
      if (own) {
        list.push({ value: name, group, ...own });
        return;
      }
      if (name === "appearance")
        list.push({
          value: name,
          group,
          icon: "brush",
          label: labels.appearance,
          keywords: [labels.theme, labels.density, labels.scaling, labels.mobileSize],
          content: (
            <AppAppearance
              appearance={manifest.appearance}
              labels={labels}
              onChange={adapters.preferences?.save}
              accent={adapters.accent?.current}
              onAccentChange={adapters.accent?.onChange}
            />
          ),
        });
    };
    for (const name of manifest.settings?.account ?? []) add(name, "account");
    for (const name of manifest.settings?.workspace ?? []) add(name, "workspace");
    return list;
  }, [manifest, adapters, labels]);

  // ⌘K: the nav, the workspaces, the settings sections and the app's own.
  const commands = useMemo(() => {
    const items: KbarItem[] = [];
    for (const source of manifest.commands?.sources ?? []) {
      if (source === "nav") {
        for (const item of nav.items) {
          items.push({
            id: `nav-${item.id}`,
            name: item.label,
            section: labels.pages,
            shortcut: [],
            keywords: item.label.toLowerCase(),
            href: item.href,
            icon: item.icon,
          });
          // The first tab is usually the entry's own page, listed above.
          const tabs = item.tabs?.filter((tab) => tab.href !== item.href) ?? [];
          for (const child of [...(item.items ?? []), ...tabs])
            items.push({
              id: `nav-${child.id}`,
              name: `${item.label} › ${child.label}`,
              section: labels.pages,
              shortcut: [],
              keywords: child.label.toLowerCase(),
              href: child.href,
              icon: item.icon,
            });
        }
      } else if (source === "workspaces" && adapters.workspaces) {
        for (const ws of adapters.workspaces.items)
          if (ws.value !== adapters.workspaces.current)
            items.push({
              id: `workspace-${ws.value}`,
              name: ws.label,
              section: labels.workspaces,
              shortcut: [],
              keywords: [ws.label, ...(ws.keywords ?? [])].join(" ").toLowerCase(),
              perform: () => adapters.workspaces?.onChange(ws.value),
              icon: "arrowsRightLeft",
            });
      } else if (source === "settings") {
        for (const section of sections)
          items.push({
            id: `settings-${section.value}`,
            name: typeof section.label === "string" ? section.label : section.value,
            section: labels.settings,
            shortcut: [],
            keywords: (section.keywords ?? []).join(" ").toLowerCase(),
            perform: () => settings.openSettings(section.value),
            icon: section.icon ?? "settings",
          });
      } else {
        items.push(...(adapters.commands?.[source] ?? []));
      }
    }
    if (customize && items.length > 0)
      items.push({
        id: "customize-nav",
        name: labels.customize,
        section: labels.settings,
        shortcut: [],
        keywords: labels.customize.toLowerCase(),
        perform: () => setCustomizing(true),
        icon: "adjustments",
      });
    return items;
  }, [manifest, nav, sections, adapters, labels, settings, customize]);

  const foot = new Set<AppFootItem>(manifest.nav.foot ?? []);
  const help = foot.has("help");
  const placement = icons ? "right-end" : "top-start";

  const navRow = (item: ResolvedNavItem) =>
    item.items ? (
      <NavGroup
        key={item.id}
        data-nav-row={item.id}
        label={item.label}
        icon={item.icon}
        selected={item.selected}
        defaultOpen={item.selected}
        badge={badge(item.badge)}
      >
        {item.items.map((child) => (
          <NavItem
            key={child.id}
            label={child.label}
            href={child.href}
            selected={child.selected}
            badge={badge(child.badge)}
          />
        ))}
      </NavGroup>
    ) : (
      <NavItem
        key={item.id}
        data-nav-row={item.id}
        icon={count(item.badge) ? undefined : item.icon}
        prefix={
          count(item.badge) ? <RailIcon name={item.icon} count={count(item.badge)} /> : undefined
        }
        label={item.label}
        href={item.href}
        selected={item.selected}
        badge={badge(item.badge)}
      />
    );

  // More: the rows this person (or app.json) tucked away, by name.
  const waiting = arranged.more.some(
    (item) => count(item.badge) || item.items?.some((child) => count(child.badge)),
  );
  const moreRow =
    arranged.more.length > 0 ? (
      <MoreGroup key="more" label={labels.more} waiting={waiting}>
        {arranged.more.map((item) =>
          item.items ? (
            <NavGroup
              key={item.id}
              data-nav-row={item.id}
              label={item.label}
              badge={badge(item.badge)}
            >
              {item.items.map((child) => (
                <NavItem
                  key={child.id}
                  label={child.label}
                  href={child.href}
                  badge={badge(child.badge)}
                />
              ))}
            </NavGroup>
          ) : (
            <NavItem
              key={item.id}
              data-nav-row={item.id}
              label={item.label}
              href={item.href}
              badge={badge(item.badge)}
            />
          ),
        )}
      </MoreGroup>
    ) : null;
  const navSections = arranged.sections.map((section) => (
    <NavSection key={section.id} label={section.label}>
      {section.items.map(navRow)}
      {section.hasMore ? moreRow : null}
    </NavSection>
  ));
  // The way to the editor: last in the rail, and last under More's tiles on phones.
  const customizeRow = customize ? (
    <NavItem
      icon="adjustments"
      label={labels.customize}
      onClick={() => {
        setMoreOpen(false);
        setCustomizing(true);
      }}
    />
  ) : null;
  const pressed = arranged.rows
    .flatMap((section) => section.rows)
    .find((row) => row.item.id === rowMenu.id);
  const openHref = rowMenu.href;
  const navList = customize ? (
    <Dropdown
      openOn="contextmenu"
      fillWidth
      trigger={
        <Column
          fillWidth
          gap="4"
          onContextMenuCapture={(event) => {
            const target = event.target as Element;
            setRowMenu({
              id: target.closest("[data-nav-row]")?.getAttribute("data-nav-row") ?? undefined,
              href: target.closest("a")?.href,
            });
          }}
          onClick={(event) => {
            // Ctrl or ⌘ and a click opens a page in a new tab, as on any link:
            // the menu would take it for a right-click.
            if (event.ctrlKey || event.metaKey) event.stopPropagation();
          }}
        >
          {navSections}
          {customizeRow}
        </Column>
      }
    >
      <Column padding="4" gap="2">
        {openHref ? (
          <Option
            value="open"
            label={labels.openInNewTab}
            prefix={<Icon name="arrowUpRight" size="xs" onBackground="neutral-weak" />}
            onClick={() => window.open(openHref, "_blank", "noopener")}
          />
        ) : null}
        {pressed && !pressed.fixed ? (
          <Option
            value="tuck"
            label={pressed.tucked ? labels.keepInSidebar : labels.moveToMore}
            prefix={
              <Icon
                name={pressed.tucked ? "sidebar" : "moreHorizontal"}
                size="xs"
                onBackground="neutral-weak"
              />
            }
            onClick={() =>
              changeLayout(showAppNavRow(manifest, layout, pressed.item.id, pressed.tucked))
            }
          />
        ) : null}
        <Option
          value="customize"
          label={labels.customize}
          prefix={<Icon name="adjustments" size="xs" onBackground="neutral-weak" />}
          onClick={() => setCustomizing(true)}
        />
      </Column>
    </Dropdown>
  ) : (
    navSections
  );

  const helpOptions = (
    <>
      {foot.has("feedback") && adapters.onFeedback ? (
        <Option
          value="feedback"
          label={labels.feedback}
          prefix={<Icon name="lightbulb" size="s" onBackground="neutral-weak" />}
          onClick={() => adapters.onFeedback?.("feedback")}
        />
      ) : null}
      {foot.has("changelog") && adapters.onFeedback ? (
        <Option
          value="changelog"
          label={labels.changelog}
          prefix={<Icon name="megaphone" size="s" onBackground="neutral-weak" />}
          suffix={adapters.feedbackUnread ? <UnreadDot /> : undefined}
          onClick={() => adapters.onFeedback?.("changelog")}
        />
      ) : null}
      {foot.has("docs") && manifest.docs ? (
        <Option
          value="docs"
          label={labels.docs}
          href={manifest.docs}
          prefix={<Icon name="book" size="s" onBackground="neutral-weak" />}
        />
      ) : null}
      {foot.has("search") ? (
        <Option
          value="search"
          label={labels.search}
          prefix={<Icon name="search" size="s" onBackground="neutral-weak" />}
          suffix={
            <Text textVariant="label-default-xs" onBackground="neutral-weak">
              ⌘K
            </Text>
          }
          onClick={() => setSearchOpen(true)}
        />
      ) : null}
    </>
  );

  const user = adapters.user;
  const accountMenu = (
    <Column padding="4" gap="2">
      {user ? (
        <Column paddingX="12" paddingY="8">
          <Text textVariant="label-strong-s">{user.name}</Text>
          {user.email ? (
            <Text textVariant="body-default-xs" onBackground="neutral-weak">
              {user.email}
            </Text>
          ) : null}
        </Column>
      ) : null}
      {sections.length > 0 ? (
        <Option
          value="settings"
          label={labels.settings}
          prefix={<Icon name="settings" size="s" onBackground="neutral-weak" />}
          onClick={() => settings.openSettings()}
        />
      ) : null}
      {manifest.billing ? (
        <Option
          value="plans"
          label={labels.plans}
          href={fill(manifest.billing.plans)}
          prefix={<Icon name="payment" size="s" onBackground="neutral-weak" />}
        />
      ) : null}
      {slot("account.menu")}
      {adapters.onSignOut ? (
        <Option
          value="sign-out"
          label={labels.signOut}
          prefix={<Icon name="logout" size="s" onBackground="neutral-weak" />}
          onClick={adapters.onSignOut}
        />
      ) : null}
    </Column>
  );

  const unread = adapters.notifications?.unread ?? 0;
  const bellOn = manifest.notifications?.bell !== false;
  // Without a panel, an app with a notifications page gets a bell that links to it.
  const bellHref = adapters.notifications?.panel ? undefined : adapters.notifications?.href;
  const bellPanel = adapters.notifications?.panel ?? (
    <Column padding="16">
      <Text textVariant="body-default-s" onBackground="neutral-weak">
        {labels.noNotifications}
      </Text>
    </Column>
  );
  const aboveFoot = slot("rail.aboveFoot");
  // The rail's foot; the More sheet passes what it repeats (`phone.moreFoot`).
  const footRowsOf = (show: (id: AppFootItem) => boolean, withAbove: boolean) => (
    <Nav density="compact" gap="4" aria-label={labels.more}>
      {withAbove && aboveFoot ? <OpenRailOnly>{aboveFoot}</OpenRailOnly> : null}
      {help && show("help") ? (
        <Dropdown
          fillWidth
          openOn="hover"
          placement={placement}
          minWidth={MENU_MIN}
          trigger={
            <NavItem
              icon={adapters.feedbackUnread ? undefined : "help"}
              prefix={adapters.feedbackUnread ? <RailIcon name="help" count={1} /> : undefined}
              label={labels.help}
              indicator={adapters.feedbackUnread}
            />
          }
        >
          <Column padding="4" gap="2">
            {helpOptions}
          </Column>
        </Dropdown>
      ) : help ? null : (
        <>
          {show("feedback") && adapters.onFeedback ? (
            <NavItem
              icon="lightbulb"
              label={labels.feedback}
              onClick={() => adapters.onFeedback?.("feedback")}
            />
          ) : null}
          {show("changelog") && adapters.onFeedback ? (
            <NavItem
              icon="megaphone"
              label={labels.changelog}
              onClick={() => adapters.onFeedback?.("changelog")}
            />
          ) : null}
          {show("docs") && manifest.docs ? (
            <NavItem icon="book" label={labels.docs} href={manifest.docs} />
          ) : null}
          {show("search") ? (
            <NavItem icon="search" label={labels.search} onClick={() => setSearchOpen(true)} />
          ) : null}
        </>
      )}
      {!show("notifications") || !bellOn ? null : bellHref ? (
        <NavItem
          icon="bell"
          label={labels.notifications}
          badge={unread || undefined}
          href={bellHref}
        />
      ) : (
        <Dropdown
          fillWidth
          openOn="hover"
          placement={placement}
          minWidth="20rem"
          trigger={<NavItem icon="bell" label={labels.notifications} badge={unread || undefined} />}
        >
          {bellPanel}
        </Dropdown>
      )}
      {show("settings") && sections.length > 0 ? (
        <NavItem icon="settings" label={labels.settings} onClick={() => settings.openSettings()} />
      ) : null}
      {show("account") ? (
        <Dropdown
          fillWidth
          openOn="hover"
          placement={placement}
          minWidth={MENU_MIN}
          trigger={
            <NavItem
              label={user?.name ?? labels.account}
              prefix={
                // As wide as a nav icon, so the avatar sits on the folded
                // rail's centre line with the icons above it.
                <Row width="16" horizontal="center">
                  <Avatar
                    size="xs"
                    src={user?.avatar}
                    value={user && !user.avatar ? initials(user.name) : undefined}
                  />
                </Row>
              }
            />
          }
        >
          {accountMenu}
        </Dropdown>
      ) : null}
    </Nav>
  );
  const footRows = footRowsOf((id) => foot.has(id), true);

  const header = adapters.workspaces ? (
    <WorkspaceSwitcher
      size="s"
      items={adapters.workspaces.items}
      value={adapters.workspaces.current}
      onValueChange={adapters.workspaces.onChange}
      onCreate={
        adapters.workspaces.onCreate ??
        (typeof manifest.workspaces?.create === "string"
          ? () => {
              window.location.assign(manifest.workspaces?.create as string);
            }
          : undefined)
      }
      footer={slot("workspace.footer") ?? undefined}
      labels={{ create: labels.newWorkspace }}
    />
  ) : (
    <Row paddingX="8" paddingY="4">
      <Logo
        size="s"
        {...identityLogo(manifest.app, t(manifest.app.name))}
        href={fill(manifest.app.home)}
      />
    </Row>
  );

  // Phones: the tab bar's entries, and the rest under More.
  const { tabs } = arranged;
  const rest = arranged.rows
    .flatMap((section) => section.rows.map((row) => row.item))
    .filter((item) => !tabs.includes(item));
  // On the More sheet, each place sits under its Sidebar section's label.
  const sectionOf = new Map(
    nav.sections.flatMap((section) =>
      section.items.map((item) => [item.id, section.label] as const),
    ),
  );
  // The Sidebar is a sheet on phones that nothing else opens, so its header (workspace) and
  // foot (account, help) go under More's tiles.
  // `phone.moreFoot` trims that when the app's own top bar already holds some of it.
  const moreFoot = manifest.phone?.moreFoot ? new Set<string>(manifest.phone.moreFoot) : null;
  const mainHeader = slot("main.header");
  const phoneHelp =
    help && (adapters.onFeedback || (foot.has("docs") && manifest.docs)) ? (
      <HelpMenu
        onFeedback={
          foot.has("feedback") && adapters.onFeedback
            ? () => adapters.onFeedback?.("feedback")
            : undefined
        }
        onChangelog={
          foot.has("changelog") && adapters.onFeedback
            ? () => adapters.onFeedback?.("changelog")
            : undefined
        }
        unread={adapters.feedbackUnread}
        docs={foot.has("docs") ? manifest.docs : undefined}
        labels={labels}
      />
    ) : null;
  const topBar = new Set<string>(
    // An app's own header may hold its account already, so only a bar the shell
    // draws alone gets the avatar unasked.
    manifest.phone?.topBar ?? (mainHeader ? ["help"] : ["help", "notifications", "account"]),
  );
  const phoneBellButton = (
    <Row position="relative">
      <IconButton
        icon="bell"
        size="m"
        variant="ghost"
        href={bellHref}
        tooltip={labels.notifications}
        tooltipPosition="bottom"
        aria-label={unread ? `${labels.notifications} (${unread})` : labels.notifications}
      />
      {unread ? (
        <Row
          position="absolute"
          top="4"
          right="4"
          width="8"
          height="8"
          radius="full"
          solid="brand-strong"
          pointerEvents="none"
          aria-hidden
        />
      ) : null}
    </Row>
  );
  const phoneBell =
    !manifest.phone ||
    !topBar.has("notifications") ||
    !foot.has("notifications") ||
    !adapters.notifications ||
    !bellOn ? null : bellHref ? (
      phoneBellButton
    ) : (
      <Dropdown placement="bottom-end" minWidth="20rem" trigger={phoneBellButton}>
        {bellPanel}
      </Dropdown>
    );
  const phoneAccount =
    manifest.phone && topBar.has("account") && foot.has("account") ? (
      <Dropdown
        placement="bottom-end"
        minWidth={MENU_MIN}
        trigger={
          // A 40px round button like the icons beside it, named for the person.
          <Row
            as="button"
            type="button"
            className={styles.accountButton}
            aria-label={user?.name ?? labels.account}
            width="40"
            height="40"
            radius="full"
            horizontal="center"
            vertical="center"
          >
            <Avatar
              size="s"
              src={user?.avatar}
              value={user && !user.avatar ? initials(user.name) : undefined}
            />
          </Row>
        }
      >
        {accountMenu}
      </Dropdown>
    ) : null;
  const phoneEnd =
    (topBar.has("help") && phoneHelp) || phoneBell || phoneAccount ? (
      <>
        {topBar.has("help") ? phoneHelp : null}
        {phoneBell}
        {phoneAccount}
      </>
    ) : null;
  // With no `main.header`, a phone's top bar still says whose app this is: the
  // app's logo and name, as at the top of the rail.
  const phoneBrand =
    manifest.phone && !mainHeader ? (
      <Row
        hide
        s={{ hide: false }}
        flex={1}
        minWidth={0}
        vertical="center"
        paddingX="12"
        paddingY="8"
      >
        <Logo
          size="s"
          {...identityLogo(manifest.app, t(manifest.app.name))}
          href={fill(manifest.app.home)}
        />
      </Row>
    ) : null;
  const phoneBar = !!(phoneEnd || phoneBrand);
  const scrolled = usePageScrolled(!!(manifest.phone && phoneBar));
  // Help has its own button in the phone's top bar, so More never repeats it. Unless the app
  // asks for them by name, More also leaves out the bell and the avatar the bar already shows,
  // and the app's own logo: only a workspace switcher is worth repeating there.
  const inMore = (id: string) => {
    if (id === "help") return false;
    if (moreFoot) return moreFoot.has(id);
    if (id === "account") return !phoneAccount;
    if (id === "notifications") return !phoneBell;
    if (id === "workspace") return !!adapters.workspaces;
    return true;
  };
  const footRow = (id: AppFootItem) => foot.has(id) && inMore(id);
  const hasFootRows =
    (inMore("rail") && !!aboveFoot) ||
    footRow("account") ||
    (footRow("notifications") && bellOn) ||
    (footRow("settings") && sections.length > 0) ||
    (!help &&
      (footRow("search") ||
        ((footRow("feedback") || footRow("changelog")) && !!adapters.onFeedback) ||
        (footRow("docs") && !!manifest.docs)));
  const phoneFoot = !(customizeRow || inMore("workspace") || hasFootRows) ? undefined : (
    <Column fillWidth gap="8">
      {customizeRow ? (
        <Nav density="compact" aria-label={labels.customize}>
          {customizeRow}
        </Nav>
      ) : null}
      {inMore("workspace") ? header : null}
      {hasFootRows ? footRowsOf(footRow, inMore("rail")) : null}
    </Column>
  );

  return (
    <StateArtProvider art={stateArt}>
      <SidebarProvider
        persist={persist}
        defaultWidth={saved?.width ?? 240}
        defaultCollapsed={saved?.collapsed ?? icons}
      >
        {saved ? null : <RestoreSidebar persist={persist} />}
        <Row
          className={styles.frame}
          fillWidth
          height="100dvh"
          padding="8"
          gap="8"
          s={{ padding: "0", gap: "0" }}
        >
          <Sidebar
            aria-label={t(manifest.app.name)}
            collapsible={icons ? "rail" : undefined}
            expandOnHover={icons}
            minWidth={icons ? RAIL_OPEN_MIN : undefined}
            mobileSide={manifest.phone ? "bottom" : "left"}
          >
            <SidebarHeader>
              <Row fillWidth minWidth={icons ? RAIL_OPEN_MIN : undefined} gap="4" vertical="center">
                <Column flex={1} minWidth={0}>
                  {header}
                </Column>
                <SidebarTrigger icon="sidebar" />
              </Row>
              {slot("rail.header")}
            </SidebarHeader>
            <SidebarContent>
              <Nav density="compact" gap="4" tone="brand" aria-label={labels.nav}>
                {navList}
              </Nav>
            </SidebarContent>
            <SidebarFooter>
              <HoldOpenForMenus>{footRows}</HoldOpenForMenus>
            </SidebarFooter>
          </Sidebar>
          {/* The app's own top bar sits above the surface, not on it, so the
            surface keeps its rounded corners under it (a phone's top bar). */}
          <Column flex={1} minWidth={0}>
            {phoneBar ? (
              <Row
                fillWidth
                vertical="center"
                background="page"
                // Sticky only once the page has scrolled: at the top it is part
                // of the page, so iOS Safari draws no blur under the status bar
                // until there is content to blur.
                position={scrolled ? "sticky" : undefined}
                top={scrolled ? "0" : undefined}
                zIndex={scrolled ? 5 : undefined}
                data-scrolled={scrolled ? "" : undefined}
              >
                {mainHeader ? (
                  <Column flex={1} minWidth={0}>
                    {mainHeader}
                  </Column>
                ) : (
                  phoneBrand
                )}
                {/* Help (and the bell and account with `phone.topBar`) are in the rail's
                  foot on wider screens; on a phone they end the top bar, 4px
                  apart like the header's own icons, the avatar last. */}
                {phoneEnd ? (
                  <Row
                    hide
                    s={{ hide: false }}
                    flex={mainHeader || phoneBrand ? undefined : 1}
                    horizontal="end"
                    vertical="center"
                    gap="4"
                    // With the bell, the header's last icon sits as far from Help
                    // as the shell's own icons sit from each other.
                    paddingLeft={phoneBell ? "4" : undefined}
                    paddingRight={phoneAccount ? "8" : "12"}
                    paddingY="4"
                  >
                    {phoneEnd}
                  </Row>
                ) : null}
              </Row>
            ) : (
              mainHeader
            )}
            <Column
              as="main"
              id="main"
              className={classNames(
                styles.main,
                manifest.phone && styles.underBar,
                manifest.phone &&
                  (manifest.phone.style ?? "floating") === "floating" &&
                  styles.floatingBar,
              )}
              flex={1}
              minHeight={0}
              fillWidth
              overflowY="auto"
              background="surface"
              border
              radius="l"
            >
              {slot("main.banner")}
              <PageHeaderFrame
                pathname={pathname}
                route={pageRoute}
                always={!!manifest.header}
                about={labels.about}
                look={pageHeader}
              >
                {manifest.phone?.pullToRefresh ? (
                  <PullToRefresh
                    fillWidth
                    flex={1}
                    onRefresh={adapters.onRefresh ?? (() => window.location.reload())}
                  >
                    {children}
                  </PullToRefresh>
                ) : (
                  <Column fillWidth flex={1}>
                    {children}
                  </Column>
                )}
              </PageHeaderFrame>
            </Column>
          </Column>
          {slot("dock")}
        </Row>
        {manifest.phone ? (
          <TabBar
            aria-label={labels.nav}
            variant={manifest.phone?.style ?? "floating"}
            spacer={false}
            collapseOnScroll={manifest.phone?.onScroll ?? "shrink"}
          >
            {tabs.map((item) => (
              <TabBarItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                href={item.href}
                selected={item.selected}
                badge={adapters.badges?.[item.badge ?? ""] ?? undefined}
              />
            ))}
            {manifest.phone.more ? (
              <TabBarMore
                label={labels.more}
                look={manifest.phone.moreLook ?? "launcher"}
                searchLabel={labels.search}
                places={rest.map((item) => ({
                  href: item.href,
                  icon: item.icon,
                  label: item.label,
                  selected: item.selected,
                  group: sectionOf.get(item.id),
                  hue: item.hue,
                  badge: count(item.badge),
                }))}
                open={moreOpen}
                onOpenChange={setMoreOpen}
                header={slot("phone.moreHeader")}
                footer={phoneFoot}
              />
            ) : manifest.phone.more === false ? null : (
              <TabBarSidebarTrigger label={labels.more} />
            )}
          </TabBar>
        ) : null}
        {commands.length > 0 ? (
          <Kbar items={commands} open={searchOpen} onOpenChange={setSearchOpen} />
        ) : null}
        {customizing !== undefined ? (
          <Suspense fallback={null}>
            <CustomizeNav
              open={customizing}
              onClose={() => setCustomizing(false)}
              manifest={manifest}
              nav={arranged}
              layout={layout}
              onChange={changeLayout}
              labels={labels}
            />
          </Suspense>
        ) : null}
        {sections.length > 0 ? (
          <SettingsDialog {...settings.dialogProps} sections={sections} title={labels.settings} />
        ) : null}
      </SidebarProvider>
    </StateArtProvider>
  );
}

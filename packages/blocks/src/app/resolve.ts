import type { IconName } from "@once-ui-system/core";
import type {
  AppAppearanceSpec,
  AppBorder,
  AppDensity,
  AppEmphasis,
  AppEntrySpec,
  AppHue,
  AppManifest,
  AppMobileSize,
  AppNavChild,
  AppNavItem,
  AppScaling,
  AppTheme,
  AppTint,
} from "./manifest.js";
import { matchLength, pathOf } from "./matchPath.js";

// The manifest, read for one person on one page: which entries they see,
// which one is selected, where a signed-out visitor goes and the look the app
// starts with. Pure functions, so a server layout, a proxy and the tests use
// them as AppShell does.

/** What the app knows about the person and the page, for resolving the nav. */
export interface AppNavContext {
  /** The current workspace, for `{workspace}`. */
  workspace?: string;
  pathname: string;
  /** Answers `can` on an entry. Left out, every capability is granted. */
  can?: (capability: string) => boolean;
  /** Answers `feature` on an entry. Left out, every feature is on. */
  feature?: (key: string) => boolean;
  /** A feature this workspace has as New: its entries get the `new` badge. */
  featureIsNew?: (key: string) => boolean;
  /** The person's role, ranked by the manifest's `roles`. */
  role?: string;
  /** Words for `t:` labels. Left out, the key after `t:` is shown. */
  translate?: (key: string) => string;
}

export interface ResolvedNavChild {
  id: string;
  label: string;
  href: string;
  badge?: string;
  selected: boolean;
}

export interface ResolvedNavItem extends ResolvedNavChild {
  /** The launcher icon's hue, when the manifest names one. */
  hue?: AppHue;
  /** The manifest's icon name; `once-ui app check` warns when it isn't registered. */
  icon: IconName;
  items?: ResolvedNavChild[];
  /** The section's pages, for the page header. */
  tabs?: ResolvedNavChild[];
  info?: string;
}

export interface ResolvedNavSection {
  id: string;
  label?: string;
  items: ResolvedNavItem[];
}

export interface ResolvedNav {
  sections: ResolvedNavSection[];
  /** Every visible top-level entry, in order. */
  items: ResolvedNavItem[];
  /** The selected entry's id (a child's when a child is selected). */
  selected?: string;
}

/** `{workspace}` filled in. */
export function fillAppHref(href: string, workspace?: string): string {
  return workspace ? href.replaceAll("{workspace}", encodeURIComponent(workspace)) : href;
}

/** A label's words: `t:key` through `translate`, plain words as they are. */
export function appLabel(text: string | undefined, translate?: (key: string) => string): string {
  if (!text) return "";
  if (!text.startsWith("t:")) return text;
  const key = text.slice(2);
  return translate ? translate(key) : key;
}

function rank(roles: string[] | undefined, role: string | undefined): number {
  if (!roles || !role) return -1;
  return roles.indexOf(role);
}

function visible(
  entry: AppNavItem | AppNavChild,
  manifest: AppManifest,
  ctx: AppNavContext,
): boolean {
  if (entry.feature && ctx.feature) {
    // `!key` shows the entry while the feature is off: the page it replaces.
    const off = entry.feature.startsWith("!");
    if (ctx.feature(off ? entry.feature.slice(1) : entry.feature) === off) return false;
  }
  if (entry.can && ctx.can) {
    const caps = Array.isArray(entry.can) ? entry.can : [entry.can];
    if (!caps.some((c) => ctx.can?.(c))) return false;
  }
  if (entry.role && rank(manifest.roles, ctx.role) < rank(manifest.roles, entry.role)) return false;
  return true;
}

/** The entry's badge key: its own, else `new` while its feature is New. */
function badgeOf(entry: AppNavItem | AppNavChild, ctx: AppNavContext): string | undefined {
  if (entry.badge) return entry.badge;
  if (entry.feature && !entry.feature.startsWith("!") && ctx.featureIsNew?.(entry.feature))
    return "new";
  return undefined;
}

/**
 * The nav for this person on this page: hidden entries dropped, empty
 * sections dropped, hrefs filled in, and the one entry whose href (or `match`)
 * is the longest prefix of the path selected.
 */
export function resolveAppNav(manifest: AppManifest, ctx: AppNavContext): ResolvedNav {
  const fill = (href: string) => fillAppHref(href, ctx.workspace);
  let best: { id: string; length: number } | undefined;
  // A child wins a tie with its group (a group whose href is also its first child's, like
  // Learn and Today on /school), so the row the person opened lights up, not only the group.
  const consider = (id: string, hrefs: string[], parent?: string) => {
    for (const h of hrefs) {
      const length = matchLength(ctx.pathname, fill(h));
      if (
        length >= 0 &&
        (!best ||
          length > best.length ||
          (parent !== undefined && best.id === parent && length === best.length))
      )
        best = { id, length };
    }
  };

  const sections: ResolvedNavSection[] = [];
  for (const section of manifest.nav.sections) {
    const items: ResolvedNavItem[] = [];
    for (const item of section.items) {
      if (!visible(item, manifest, ctx)) continue;
      const shownChildren = item.items?.filter((child) => visible(child, manifest, ctx));
      // A group whose children are all hidden would show as a plain tile that
      // opens a page the person can't use: leave it out.
      if (item.items && item.items.length > 0 && shownChildren?.length === 0) continue;
      consider(item.id, [
        item.href,
        ...(item.match ?? []),
        ...(item.tabs ?? []).flatMap((tab) => [tab.href, ...(tab.match ?? [])]),
      ]);
      const children = shownChildren?.map((child) => {
        consider(child.id, [child.href, ...(child.match ?? [])], item.id);
        return {
          id: child.id,
          label: appLabel(child.label, ctx.translate),
          href: fill(child.href),
          badge: badgeOf(child, ctx),
          selected: false,
        };
      });
      const tabs = item.tabs
        ?.filter((tab) => visible(tab, manifest, ctx))
        .map((tab) => ({
          id: tab.id,
          label: appLabel(tab.label, ctx.translate),
          href: fill(tab.href),
          badge: badgeOf(tab, ctx),
          selected: false,
        }));
      items.push({
        id: item.id,
        label: appLabel(item.label, ctx.translate),
        icon: item.icon as IconName,
        ...(item.hue ? { hue: item.hue } : {}),
        href: fill(item.href),
        badge: badgeOf(item, ctx),
        selected: false,
        ...(children && children.length > 0 ? { items: children } : {}),
        ...(tabs && tabs.length > 0 ? { tabs } : {}),
        ...(item.info ? { info: appLabel(item.info, ctx.translate) } : {}),
      });
    }
    if (items.length > 0)
      sections.push({
        id: section.id,
        label: section.label ? appLabel(section.label, ctx.translate) : undefined,
        items,
      });
  }

  const selected = (best as { id: string } | undefined)?.id;
  for (const section of sections)
    for (const item of section.items) {
      item.selected = item.id === selected || !!item.items?.some((c) => c.id === selected);
      for (const child of item.items ?? []) child.selected = child.id === selected;
    }

  return { sections, items: sections.flatMap((s) => s.items), selected };
}

function globMatches(pattern: string, pathname: string): boolean {
  const source = pattern
    .split("/")
    .map((part) => {
      if (part === "**") return "\u0000";
      if (/^\{.*\}$/.test(part) || part === "*") return "[^/]+";
      return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/")
    .replace("/\u0000", "(?:/.*)?")
    .replace("\u0000", ".*");
  return new RegExp(`^${source}/?$`).test(pathname);
}

/**
 * Where a request should go instead, or `null` to let it through: a signed-out
 * visitor on a protected route to `auth.signIn` (with `next`), a person with
 * onboarding pending to `auth.onboarding`. Call it from the app's layout or
 * proxy; the shell itself never decides who may see a page.
 */
export function appAuthRedirect(
  manifest: AppManifest,
  request: { pathname: string; signedIn: boolean; onboardingPending?: boolean },
): string | null {
  const auth = manifest.auth;
  if (!auth) return null;
  const path = pathOf(request.pathname);
  if (!auth.protect.some((p) => globMatches(p, path))) return null;
  if (!request.signedIn) {
    if (pathOf(auth.signIn) === path) return null;
    return `${auth.signIn}${auth.signIn.includes("?") ? "&" : "?"}next=${encodeURIComponent(request.pathname)}`;
  }
  if (request.onboardingPending && auth.onboarding && pathOf(auth.onboarding) !== path)
    return auth.onboarding;
  return null;
}

/**
 * The look the app starts with, as `once-ui.config`'s `style` takes it:
 * spread it in, so ThemeInit writes it to `<html>` before the first paint.
 * A person's own choice, stored, wins over it where the setting is adjustable.
 */
export function appearanceStyle(appearance: AppAppearanceSpec | undefined): {
  /** Set when people may change the theme: where it starts. */
  defaultTheme?: AppTheme;
  /** Set when the theme is locked: always this one. */
  theme?: AppTheme;
  density?: AppDensity;
  scaling?: AppScaling;
  border?: AppBorder;
  mobileSize?: AppMobileSize;
  tint?: AppTint;
  emphasis?: AppEmphasis;
} {
  const style: ReturnType<typeof appearanceStyle> = {};
  if (appearance?.theme) {
    if (appearance.theme.userAdjustable) style.defaultTheme = appearance.theme.default;
    else style.theme = appearance.theme.default;
  }
  if (appearance?.density) style.density = appearance.density.default;
  if (appearance?.scaling) style.scaling = appearance.scaling.default;
  if (appearance?.border) style.border = appearance.border.default;
  if (appearance?.mobileSize) style.mobileSize = appearance.mobileSize.default;
  if (appearance?.tint) style.tint = appearance.tint.default;
  if (appearance?.emphasis) style.emphasis = appearance.emphasis.default;
  return style;
}

/** The appearance settings people may change, with their choices, in display order. */
export function adjustableAppearance(appearance: AppAppearanceSpec | undefined) {
  const order = [
    "theme",
    "density",
    "scaling",
    "mobileSize",
    "border",
    "tint",
    "emphasis",
    "accent",
  ] as const;
  return order.flatMap((key) => {
    const setting = appearance?.[key];
    if (!setting?.userAdjustable) return [];
    return [
      { key, default: setting.default as string, options: setting.options as string[] | undefined },
    ];
  });
}

/** app.json's `entry` with its defaults filled in. */
export function appEntry(manifest: Pick<AppManifest, "entry">): Required<AppEntrySpec> {
  const entry = manifest.entry ?? {};
  return {
    signedIn: entry.signedIn ?? "app",
    landing: entry.landing ?? "/home",
    start: entry.start ?? "/start",
    splash: entry.splash ?? "mascot",
    minSplash: entry.minSplash ?? 1200,
  };
}

/** What the proxy does with a request for `/` or the landing alias. */
export type AppEntryRoute =
  /** Render this page at the requested URL; the address bar keeps `/`. */
  | { action: "rewrite"; to: string }
  /**
   * Send the visitor here for good (308), so the landing page has one
   * indexable URL, `/`. Send it with `headers`: uncached, so a browser that
   * signs in later is not stuck with it.
   */
  | { action: "redirect"; to: string; status: 308; headers: Record<string, string> };

/**
 * `/` for the app's proxy: someone with a session cookie gets the start page
 * at the same URL (a rewrite, so `/` stays the address and the landing page
 * stays prerendered for everyone else); a visitor without one who asks for
 * the landing alias (`/home`) is sent to `/` for good, so crawlers index one
 * URL. `null` lets the request through. Pass the path without its language
 * prefix, and add the prefix back to `to`.
 *
 * The cookie is only a hint: the start page checks the session for real and
 * shows the landing page when there is none.
 */
export function appEntryRoute(
  manifest: AppManifest,
  { pathname, signedIn }: { pathname: string; signedIn: boolean },
): AppEntryRoute | null {
  const entry = appEntry(manifest);
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/" && signedIn && entry.signedIn === "app")
    return { action: "rewrite", to: entry.start };
  if (path === entry.landing && (!signedIn || entry.signedIn === "landing"))
    return { action: "redirect", to: "/", status: 308, headers: { "cache-control": "no-store" } };
  return null;
}

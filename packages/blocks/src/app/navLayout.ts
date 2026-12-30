import type { AppManifest, AppNavItem } from "./manifest.js";
import type { ResolvedNav, ResolvedNavItem } from "./resolve.js";

// How one person arranged an app's nav: their order, which rows sit under
// More and which are tabs on a phone. Only their changes are kept, so a page
// the app adds later still shows up in its own place. Pure functions with no
// "use client": a server layout reads the cookie with them for the first paint.

/** What a person changed about the nav. An empty object is the app's own. */
export interface AppNavLayout {
  /** The rows' order, for each section they reordered. Sections left alone are not listed. */
  order?: string[];
  /** Rows they moved under More. */
  hidden?: string[];
  /** Rows the app starts under More (`more: true`) that they took out. */
  shown?: string[];
  /** Their phone tabs, instead of `phone.tabBar`. */
  tabs?: string[];
}

/** One top-level row, as the Customize dialog lists it. */
export interface AppNavRow {
  item: ResolvedNavItem;
  /** Under More. */
  tucked: boolean;
  /** The app's home: always shown, always where the app put it. */
  fixed: boolean;
}

/** The nav in a person's own arrangement. */
export interface ArrangedNav {
  /** The rail's sections. The row of the page they are on is here even when it lives under More. */
  sections: { id: string; label?: string; items: ResolvedNavItem[]; hasMore: boolean }[];
  /** The rows under More, in order. */
  more: ResolvedNavItem[];
  /** Every row they may see, by section, in order. */
  rows: { id: string; label?: string; rows: AppNavRow[] }[];
  /** The phone's tabs. */
  tabs: ResolvedNavItem[];
}

/** A phone's tab bar holds this many tabs, besides More. */
export const appTabLimits = { min: 2, max: 4 } as const;

/** The app's name as a key, for its cookies. */
export const appKey = (manifest: Pick<AppManifest, "app">): string =>
  manifest.app.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "app";

/** The cookie a person's arrangement is kept in: `once-ui-nav-<app>`. */
export const appNavCookieName = (manifest: Pick<AppManifest, "app">): string =>
  `once-ui-nav-${appKey(manifest)}`;

const LIST_KEYS = ["order", "hidden", "shown", "tabs"] as const;

/** The arrangement as a cookie value, or an empty string when nothing is changed. */
export function serializeAppNavLayout(layout: AppNavLayout): string {
  const kept = LIST_KEYS.filter((key) => layout[key]?.length).map((key) => [key, layout[key]]);
  return kept.length ? encodeURIComponent(JSON.stringify(Object.fromEntries(kept))) : "";
}

/**
 * What the cookie says, or an empty object when there is none or it cannot be
 * read. Ids the app no longer has are harmless: they match nothing.
 *
 * ```tsx
 * const store = await cookies();
 * <AppShell savedNav={parseAppNavLayout(store.get(appNavCookieName(manifest))?.value)} … />
 * ```
 */
export function parseAppNavLayout(value: string | null | undefined): AppNavLayout {
  if (!value) return {};
  try {
    const raw: unknown = JSON.parse(value.startsWith("{") ? value : decodeURIComponent(value));
    if (typeof raw !== "object" || raw === null) return {};
    const layout: AppNavLayout = {};
    for (const key of LIST_KEYS) {
      const list = (raw as Record<string, unknown>)[key];
      if (!Array.isArray(list)) continue;
      const ids = list.filter((id): id is string => typeof id === "string");
      if (ids.length) layout[key] = [...new Set(ids)];
    }
    return layout;
  } catch {
    return {};
  }
}

/** The app's home row: the one whose page is `app.home`. */
const isHome = (manifest: AppManifest, item: AppNavItem) => item.href === manifest.app.home;

/** A section's ids in the person's order; rows they never placed follow the row before them in app.json. */
function orderOf(manifest: AppManifest, items: AppNavItem[], layout: AppNavLayout): string[] {
  const own = items.map((item) => item.id);
  const result = (layout.order ?? []).filter((id) => own.includes(id));
  if (result.length === 0) return own;
  own.forEach((id, i) => {
    if (!result.includes(id)) result.splice(i === 0 ? 0 : result.indexOf(own[i - 1]) + 1, 0, id);
  });
  const home = items.findIndex((item) => isHome(manifest, item));
  if (home >= 0) {
    const id = own[home];
    result.splice(result.indexOf(id), 1);
    result.splice(home, 0, id);
  }
  return result;
}

/** Whether a row is under More for this person. */
function isTucked(manifest: AppManifest, item: AppNavItem, layout: AppNavLayout): boolean {
  if (isHome(manifest, item)) return false;
  if (layout.hidden?.includes(item.id)) return true;
  return !!item.more && !layout.shown?.includes(item.id);
}

/**
 * The resolved nav as this person arranged it. It only moves what
 * `resolveAppNav` let through, so it never shows a row they may not see.
 * Without `nav.customize`, only app.json's own `more` rows count.
 */
export function arrangeAppNav(
  manifest: AppManifest,
  nav: ResolvedNav,
  saved: AppNavLayout = {},
): ArrangedNav {
  const layout = manifest.nav.customize ? saved : {};
  const visible = new Map(nav.items.map((item) => [item.id, item]));
  const labels = new Map(nav.sections.map((section) => [section.id, section.label]));

  const rows: ArrangedNav["rows"] = [];
  for (const section of manifest.nav.sections) {
    const specs = new Map(section.items.map((item) => [item.id, item]));
    const list = orderOf(manifest, section.items, layout).flatMap((id): AppNavRow[] => {
      const item = visible.get(id);
      const spec = specs.get(id);
      return item && spec
        ? [{ item, tucked: isTucked(manifest, spec, layout), fixed: isHome(manifest, spec) }]
        : [];
    });
    if (list.length) rows.push({ id: section.id, label: labels.get(section.id), rows: list });
  }

  // One More, in the first section that has rows under it.
  const moreIn = rows.find((section) => section.rows.some((row) => row.tucked))?.id;
  const sections = rows
    .map(({ id, label, rows: list }) => ({
      id,
      label,
      items: [
        ...list.filter((row) => !row.tucked),
        // The page they are on, last, for as long as they are on it.
        ...list.filter((row) => row.tucked && row.item.selected),
      ].map((row) => row.item),
      hasMore: id === moreIn,
    }))
    .filter((section) => section.items.length > 0 || section.hasMore);

  const all = rows.flatMap((section) => section.rows);
  const pick = (ids: string[] | undefined) =>
    (ids ?? [])
      .flatMap((id) => all.find((row) => row.item.id === id)?.item ?? [])
      .slice(0, appTabLimits.max);
  const own = pick(layout.tabs);
  return {
    sections,
    more: all.filter((row) => row.tucked && !row.item.selected).map((row) => row.item),
    rows,
    tabs: own.length ? own : pick(manifest.phone?.tabBar),
  };
}

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);

/**
 * `next` put into the places `current` gave the ids this person sees now.
 * The others (a page another workspace has) keep theirs.
 */
function intoPlaces(current: string[], seen: ReadonlySet<string>, next: string[]): string[] {
  const queue = [...next];
  const result = current.flatMap((id) => (seen.has(id) ? queue.splice(0, 1) : [id]));
  return [...result, ...queue];
}

/** The layout after a section's visible rows are put in a new order. */
export function reorderAppNav(
  manifest: AppManifest,
  layout: AppNavLayout,
  ids: string[],
): AppNavLayout {
  const section = manifest.nav.sections.find((s) => s.items.some((item) => item.id === ids[0]));
  if (!section) return layout;
  const own = section.items.map((item) => item.id);
  const next = orderOf(manifest, section.items, {
    order: intoPlaces(orderOf(manifest, section.items, layout), new Set(ids), ids),
  });
  const others = (layout.order ?? []).filter((id) => !own.includes(id));
  return { ...layout, order: same(next, own) ? others : [...others, ...next] };
}

/** The layout after a row is moved under More (`show: false`) or back into the rail. */
export function showAppNavRow(
  manifest: AppManifest,
  layout: AppNavLayout,
  id: string,
  show: boolean,
): AppNavLayout {
  const item = manifest.nav.sections.flatMap((s) => s.items).find((i) => i.id === id);
  if (!item || isHome(manifest, item)) return layout;
  const without = (list?: string[]) => (list ?? []).filter((other) => other !== id);
  const hidden = without(layout.hidden);
  const shown = without(layout.shown);
  if (show && item.more) shown.push(id);
  if (!show && !item.more) hidden.push(id);
  return { ...layout, hidden, shown };
}

/** The layout after the phone's tabs are picked; `seen` is every row this person sees now. */
export function setAppNavTabs(
  manifest: AppManifest,
  layout: AppNavLayout,
  ids: string[],
  seen: readonly string[],
): AppNavLayout {
  const app = manifest.phone?.tabBar ?? [];
  const current = layout.tabs?.length ? layout.tabs : app;
  const tabs = intoPlaces(current, new Set(seen), ids);
  return { ...layout, tabs: same(tabs, app) ? [] : tabs };
}

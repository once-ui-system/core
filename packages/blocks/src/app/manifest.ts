// An app manifest (`app.json`) describes a signed-in app's shell: its nav, the
// workspace switcher, the rail's foot, the phone's tab bar, ⌘K, the settings
// dialog's sections and which appearance settings people may change. `AppShell`
// draws the whole frame from it; the app writes only its pages. It is plain
// JSON, so an agent, the CLI (`once-ui app check`) and an editor all read the
// same file, and it holds no secrets and no logic: who is signed in, their
// workspaces, what they may see and the unread counts come from the app's
// adapters at runtime.

import type { AuthSpec } from "../auth/types.js";

/** The manifest format's version; a newer major is refused rather than misread. */
export const appManifestVersion = 1;

/**
 * Text in the shell: plain words, or `"t:<key>"` for a key the app's
 * `translate` adapter turns into words in the person's language.
 */
export type AppLabel = string;

/** A capability (or any of several) the person must hold to see an entry. */
export type AppCapability = string | string[];

/** One row of the nav. */
/** The hues a launcher icon takes, core's palette names. */
export const appHues = [
  "blue",
  "indigo",
  "violet",
  "magenta",
  "pink",
  "red",
  "orange",
  "yellow",
  "moss",
  "green",
  "emerald",
  "aqua",
  "cyan",
] as const;
export type AppHue = (typeof appHues)[number];

export interface AppNavItem {
  /** Stays when entries move; the phone tab bar and `commands` name it. */
  id: string;
  label: AppLabel;
  /** A core `IconName`. Every top-level row has one, so the folded rail stays usable. */
  icon: string;
  /**
   * The icon's colour on the phone's More page:
   * a hue such as `yellow` or `blue`. Left out, the rows take turns.
   */
  hue?: AppHue;
  /** The page. `{workspace}` is filled in with the current workspace. */
  href: string;
  /** More path prefixes that select this row (`"/{workspace}/audience"`). */
  match?: string[];
  /**
   * A feature switch key; the row shows only while the app's `feature` adapter
   * says it is on (and gets a New badge while `featureIsNew` says so).
   * `!key` shows it only while the feature is off: the page it replaces.
   */
  feature?: string;
  /** Capabilities, any one of which shows the row (the app's `can` adapter). */
  can?: AppCapability;
  /** The lowest role (from `roles`) that sees the row. */
  role?: string;
  /**
   * A count beside the label, read from the app's `badges` adapter by this
   * key (`"inbox"`), or `"new"` for a New tag.
   */
  badge?: string;
  /** Rows inside, shown as a group that opens. */
  items?: AppNavChild[];
  /** The section's own pages, as tabs in the page header instead of rows. */
  tabs?: AppNavChild[];
  /** What the section needs explained, behind the header's info icon. */
  info?: AppLabel;
  /**
   * Starts under More at the end of the rail instead of in it: for the pages
   * few people open. With `nav.customize`, each person can take it out.
   */
  more?: boolean;
}

/** A row inside a group: no icon, no further level. */
export type AppNavChild = Omit<AppNavItem, "icon" | "items" | "tabs" | "info" | "more">;

/** A labelled group of rows. The first section may leave its label out. */
export interface AppNavSection {
  id: string;
  label?: AppLabel;
  items: AppNavItem[];
}

/** What the rail's foot can hold, in the order given. */
export const appFootItems = [
  "help",
  "feedback",
  "changelog",
  "docs",
  "search",
  "notifications",
  "settings",
  "account",
] as const;
export type AppFootItem = (typeof appFootItems)[number];

// What the phone's More sheet can repeat under its tiles: the rail's foot items, its
// `workspace` header and its `rail.aboveFoot` slot (`rail`). An app with its own phone
// top bar (`main.header`) lists only what that bar lacks, e.g. ["help", "account"].
export const appMoreFootItems = ["workspace", "rail", ...appFootItems] as const;
export type AppMoreFootItem = (typeof appMoreFootItems)[number];
/** What the shell draws at the end of the phone's top bar, after the app's `main.header`. */
export const appTopBarItems = ["help", "notifications", "account"] as const;
export type AppTopBarItem = (typeof appTopBarItems)[number];

/** The regions an app can fill with its own React component. */
export const appSlotNames = [
  "rail.header",
  "rail.aboveFoot",
  "workspace.footer",
  "account.menu",
  "main.banner",
  "main.header",
  "phone.moreHeader",
  "dock",
] as const;
export type AppSlotName = (typeof appSlotNames)[number];

/** Account sections the settings dialog draws itself, or names the app fills. */
export const appAccountSections = [
  "profile",
  "security",
  "notifications",
  "appearance",
  "connections",
] as const;

/** Workspace sections the settings dialog draws itself, or names the app fills. */
export const appWorkspaceSections = ["general", "members", "billing", "features"] as const;

/** One appearance setting: the app's default, and whether people may change it. */
export interface AppAppearanceSetting<T extends string> {
  default: T;
  /** Shows a control for it in Settings › Appearance. Off by default. */
  userAdjustable?: boolean;
  /** The choices people get; all of them when left out. Must hold `default`. */
  options?: T[];
}

/** Every value each appearance setting can take. */
export const appAppearanceValues = {
  theme: ["dark", "light", "system"],
  density: ["compact", "normal", "spacious"],
  scaling: ["90", "95", "100", "105", "110"],
  border: ["conservative", "rounded", "playful"],
  mobileSize: ["15", "16", "17", "18"],
  tint: ["neutral", "brand", "accent"],
  emphasis: ["soft", "solid"],
} as const;

export type AppTheme = (typeof appAppearanceValues.theme)[number];
export type AppDensity = (typeof appAppearanceValues.density)[number];
export type AppScaling = (typeof appAppearanceValues.scaling)[number];
export type AppBorder = (typeof appAppearanceValues.border)[number];
export type AppMobileSize = (typeof appAppearanceValues.mobileSize)[number];
export type AppTint = (typeof appAppearanceValues.tint)[number];
export type AppEmphasis = (typeof appAppearanceValues.emphasis)[number];

/**
 * The look the app starts with and the few settings people may change: a
 * small, fixed set, so apps keep looking like themselves. The choice is
 * written to `<html>` as `data-theme`, `data-density`, `data-scaling`,
 * `data-border`, `data-mobile-size`, `data-tint` and `data-emphasis`, which ThemeInit applies before the
 * first paint.
 */
export interface AppAppearanceSpec {
  theme?: AppAppearanceSetting<AppTheme>;
  density?: AppAppearanceSetting<AppDensity>;
  scaling?: AppAppearanceSetting<AppScaling>;
  border?: AppAppearanceSetting<AppBorder>;
  /**
   * The root font size on phones (768px and below), in px: everything sized
   * in rem follows, touch targets included. Core's default is 16.
   */
  mobileSize?: AppAppearanceSetting<AppMobileSize>;
  /**
   * The colour of selected and filled controls (the nav's current row,
   * selected chips, segmented pills, row sliders): neutral grey, the brand
   * or the accent. Left out, they stay grey.
   */
  tint?: AppAppearanceSetting<AppTint>;
  /** How they carry it: `soft` (default) a faint tile, `solid` filled; bars fill solid too. */
  emphasis?: AppAppearanceSetting<AppEmphasis>;
  /**
   * An accent by name, from the app's own short list: the app maps each name
   * to a seed. Never a free colour.
   */
  accent?: AppAppearanceSetting<string>;
  /**
   * `local`: this browser. `account`: follows the person, through AppShell's
   * `preferences` adapter (without one, it stays in this browser).
   */
  persist?: "local" | "account";
}

/** What a loading app shows: the app's mascot hopping, its logo drawing in, a spinner, or nothing. */
export type AppSplashKind = "mascot" | "logo" | "spinner";

export interface AppEntrySpec {
  /**
   * Who gets the app at `/`. `app` (the default): someone with a session
   * cookie gets the start page at the same URL, everyone else (crawlers
   * included) the landing page. `landing`: `/` is always the landing page.
   */
  signedIn?: "app" | "landing";
  /** Where people with a session read the landing page; visitors get a permanent redirect to `/`. `"/home"` by default. */
  landing?: string;
  /** The page `/` becomes for people with a session: it checks the session for real and plays the splash. `"/start"` by default. */
  start?: string;
  /** `mascot` by default (the app's mascot, seeded by its name); `false` goes straight to the app. */
  splash?: AppSplashKind | false;
  /** The least the splash shows, in ms, so it reads as an intro and not a flash. 1200 by default. */
  minSplash?: number;
}

/** Who the app is: its name, mark and home. */
export interface AppIdentity {
  name: string;
  /** An image path for the mark; left out, the name's monogram. */
  logo?: string;
  /**
   * The name as the brand draws it, an image path or one per theme. It stands
   * where the name would be set in the heading font: beside the mark in the
   * shell and on the sign-in screens.
   */
  wordmark?: string | { light: string; dark: string };
  /** Where the logo and Home go. */
  home: string;
}

export interface AppManifest {
  /** `https://once-ui.com/schema/app.v1.json`, so editors validate the file. */
  $schema?: string;
  version: typeof appManifestVersion;
  app: AppIdentity;
  appearance?: AppAppearanceSpec;
  /** Roles from lowest to highest, for `role` on nav entries. */
  roles?: string[];
  workspaces?: {
    /** The segment the switcher swaps (`"/{workspace}"`); left out, a cookie picks it. */
    route?: string;
    /** Where people make a new one; left out or false, no New row. */
    create?: string | false;
  };
  /**
   * Who may see what, and the sign-in flow `AuthFlow` draws on `signIn`
   * (methods, providers, sign-up, legal links, layout: see `AuthSpec`).
   */
  auth?: AuthSpec & {
    /** Where a signed-out visitor goes. */
    signIn: string;
    /** Routes that need a session (`/{workspace}/**`). */
    protect: string[];
    /** Where pending onboarding goes. */
    onboarding?: string;
  };
  /**
   * What `/` is: the landing page for visitors, the app for people with a
   * session. `appEntryRoute` decides it in the app's proxy; `AppSplash` plays
   * on the start page while the app loads.
   */
  entry?: AppEntrySpec;
  nav: {
    /** `icons`: a rail that opens on hover (Aveiro 2.0); `full`: open rows. */
    rail: "icons" | "full";
    sections: AppNavSection[];
    /** People may arrange the rows and phone tabs; pass `savedNav`. */
    customize?: boolean;
    /** The rail's foot, in this order. */
    foot?: AppFootItem[];
  };
  /** `true`: every page gets a header with its nav entry's label. `AppPageHeader` fills it. */
  header?: boolean;
  /** Phones: these nav ids along the bottom edge, and More for the rest. */
  phone?: {
    tabBar: string[];
    /** More: `true` a page of the rest, unset the rail, `false` none. */
    more?: boolean;
    /**
     * How More opens: `launcher` (default), a page of big tiles, two a
     * row, and a search field, or `sheet`, a bottom sheet of small ones.
     */
    moreLook?: "sheet" | "launcher";
    /** `floating` (default, a pill) or `docked`. */
    style?: "floating" | "docked";
    /** Scrolling down: `shrink` (default), `hide` or `none`. */
    onScroll?: "shrink" | "hide" | "none";
    /** Pull down to reload: `onRefresh`, else the page. */
    pullToRefresh?: boolean;
    /** What More repeats; default: not in topBar. */
    moreFoot?: AppMoreFootItem[];
    /**
     * What the shell puts at the end of the phone's top bar, after the app's
     * `main.header`: Help, the bell (`notifications` adapter), the avatar with
     * the account menu, in that order. All three by default, `["help"]` with
     * an own `main.header`, which leaves out what is here.
     */
    topBar?: AppTopBarItem[];
  };
  commands?: {
    /** `"mod+k"` by default. */
    shortcut?: string;
    /** `nav`, `workspaces`, `settings` or a source in the app's `commands`. */
    sources: string[];
  };
  settings?: {
    account?: string[];
    workspace?: string[];
  };
  billing?: {
    /** The plans page (account menu, trial banner). */
    plans: string;
    /** A banner while on a trial or past due. */
    banner?: "trial" | false;
  };
  notifications?: { bell: boolean };
  feedback?: { provider: "chirio"; board: string };
  /** Docs, for the Help menu. */
  docs?: string;
  /** Regions filled by the app's own components, by the name it registers them under. */
  slots?: Partial<Record<AppSlotName, string>>;
}

/** The shell's own parts in an `app.json`, for tools that list them. */
export const appManifestKeys = [
  "app",
  "appearance",
  "roles",
  "workspaces",
  "auth",
  "entry",
  "nav",
  "header",
  "phone",
  "commands",
  "settings",
  "billing",
  "notifications",
  "feedback",
  "docs",
  "slots",
] as const;

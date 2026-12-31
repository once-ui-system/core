import { authFieldStyles, authLayouts, authMethods } from "../auth/types.js";
import {
  type AppManifest,
  appAppearanceValues,
  appFootItems,
  appHues,
  appManifestVersion,
  appMoreFootItems,
  appSlotNames,
  appTopBarItems,
} from "./manifest.js";

export interface AppIssue {
  /** Stable, for tools: `missing`, `type`, `unknown-icon`, `duplicate-id`… */
  code: string;
  /** Where in the file: `nav.sections[1].items[0].href`. */
  path: string;
  message: string;
}

export interface AppCheckResult {
  ok: boolean;
  errors: AppIssue[];
  warnings: AppIssue[];
}

export interface AppCheckOptions {
  /**
   * The icon names the app has (core's built-in set, plus its own when known).
   * A name outside them is a warning, since an app can register more. Left
   * out, icons are not checked.
   */
  icons?: readonly string[];
  /**
   * The app's route patterns, as Next.js folders spell them
   * (`/[organizationId]/sites`). Left out, hrefs are checked for shape only.
   */
  routes?: readonly string[];
  /** The slot components the app registers. Left out, slot names are not checked. */
  slots?: readonly string[];
}

const KNOWN_KEYS = new Set([
  "$schema",
  "version",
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
]);

const ITEM_KEYS = new Set([
  "id",
  "label",
  "icon",
  "hue",
  "href",
  "match",
  "feature",
  "can",
  "role",
  "badge",
  "items",
  "tabs",
  "info",
  "more",
]);

const AUTH_KEYS = new Set([
  "signIn",
  "protect",
  "onboarding",
  "after",
  "methods",
  "providers",
  "signUp",
  "access",
  "plans",
  "legal",
  "layout",
  "fields",
  "twoFactor",
  "password",
]);

type Report = (code: string, path: string, message: string) => void;

/** The sign-in flow's keys in `auth` (`AuthSpec`): known values, real pages. */
function checkAuthFlow(
  auth: Record<string, unknown>,
  href: (value: unknown, path: string, required?: boolean) => void,
  error: Report,
  warn: Report,
) {
  for (const key of Object.keys(auth)) {
    if (!AUTH_KEYS.has(key))
      warn("unknown-key", `auth.${key}`, `"${key}" is not part of auth; AuthFlow ignores it.`);
  }
  if (auth.after !== undefined) href(auth.after, "auth.after");
  const list = (value: unknown, path: string, allowed?: readonly string[]) => {
    if (value === undefined) return;
    if (!Array.isArray(value) || !value.every((v) => typeof v === "string")) {
      error("type", path, `${path} is a list of names.`);
      return;
    }
    if (new Set(value).size !== value.length) error("duplicate-id", path, "Name each one once.");
    if (allowed)
      value.forEach((v, i) => {
        if (!allowed.includes(v))
          error("value", `${path}[${i}]`, `"${v}" is not one of ${allowed.join(", ")}.`);
      });
  };
  list(auth.methods, "auth.methods", authMethods);
  if (Array.isArray(auth.methods) && auth.methods.length === 0)
    error("missing", "auth.methods", "Give at least one way in, or leave methods out.");
  list(auth.providers, "auth.providers");
  if (auth.layout !== undefined && !authLayouts.includes(auth.layout as never))
    error("value", "auth.layout", `layout is one of ${authLayouts.join(", ")}.`);
  if (auth.fields !== undefined && !authFieldStyles.includes(auth.fields as never))
    error("value", "auth.fields", `fields is one of ${authFieldStyles.join(", ")}.`);
  if (auth.twoFactor !== undefined && typeof auth.twoFactor !== "boolean")
    error("type", "auth.twoFactor", "twoFactor is true or false.");
  if (auth.signUp !== undefined && auth.signUp !== false) {
    if (!isObject(auth.signUp)) error("type", "auth.signUp", "signUp is false or an object.");
    else {
      const consent = auth.signUp.consent;
      if (consent !== undefined && consent !== "checkbox" && consent !== "notice")
        error("value", "auth.signUp.consent", 'consent is "checkbox" or "notice".');
      list(auth.signUp.fields, "auth.signUp.fields", ["name"]);
    }
  }
  if (auth.access !== undefined) {
    if (!isObject(auth.access)) error("type", "auth.access", "access is { href, label }.");
    else href(auth.access.href, "auth.access.href");
  }
  if (auth.plans !== undefined) {
    if (!isObject(auth.plans))
      error("type", "auth.plans", "plans is { id: { name, price, next } }.");
    else
      for (const [id, plan] of Object.entries(auth.plans)) {
        const at = `auth.plans.${id}`;
        if (!isObject(plan) || typeof plan.name !== "string" || !plan.name)
          error("missing", `${at}.name`, "Give the plan its name.");
        else {
          if (plan.price !== undefined && typeof plan.price !== "string")
            error("type", `${at}.price`, 'price is words, as on the pricing page: "$128 a year".');
          if (typeof plan.next === "string" && /^https?:/.test(plan.next))
            error("href", `${at}.next`, "Signing in only goes on to a page of this app.");
          else if (plan.next !== undefined) href(plan.next, `${at}.next`);
        }
      }
  }
  if (auth.signUp === false && auth.access === undefined)
    warn(
      "missing",
      "auth.access",
      "Sign-up is closed: give access.href (a request form or waitlist) so people without an invitation have a way in.",
    );
  if (auth.legal !== undefined) {
    if (!isObject(auth.legal)) error("type", "auth.legal", "legal is { terms, privacy }.");
    else {
      href(auth.legal.terms, "auth.legal.terms", false);
      href(auth.legal.privacy, "auth.legal.privacy", false);
    }
  }
  const consentAsked =
    isObject(auth.signUp) && auth.signUp.consent === "checkbox" && !isObject(auth.legal);
  if (consentAsked)
    warn(
      "missing",
      "auth.legal",
      "A consent checkbox needs legal.terms or legal.privacy to link to.",
    );
  if (auth.password !== undefined) {
    const min = isObject(auth.password) ? auth.password.minLength : undefined;
    if (!isObject(auth.password) || (min !== undefined && (typeof min !== "number" || min < 6)))
      error("value", "auth.password.minLength", "minLength is a number, 6 or more.");
  }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * A route pattern as a regular expression: `[x]` and `{x}` match one segment,
 * `[...x]` and `[[...x]]` the rest, and route groups `(x)` drop out.
 */
function routePattern(route: string): RegExp {
  const parts = route
    .split("/")
    .filter((part) => part && !/^\(.*\)$/.test(part) && !part.startsWith("@"))
    .map((part) => {
      if (/^\[\[?\.\.\./.test(part)) return "(?:/.*)?";
      if (/^\[.*\]$/.test(part) || /^\{.*\}$/.test(part)) return "/[^/]+";
      return `/${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`;
    });
  return new RegExp(`^${parts.join("") || "/"}/?$`);
}

/** The path of an href, with `{workspace}` standing for any segment. */
function hrefPath(href: string): string {
  const path = href.split(/[?#]/)[0] ?? "";
  return path.replace(/\{[^}]+\}/g, "x");
}

/** Whether an href lands on one of the routes. */
export function appHrefMatchesRoute(href: string, routes: readonly string[]): boolean {
  const path = hrefPath(href);
  return routes.some((route) => routePattern(route).test(path));
}

/**
 * Checks an `app.json` before `AppShell` draws it: the shape, every id once,
 * icons the app has, hrefs that land on a page, a tab bar of real entries,
 * appearance defaults inside their options. Errors stop a build; warnings are
 * worth a look.
 */
export function checkAppManifest(input: unknown, options: AppCheckOptions = {}): AppCheckResult {
  const errors: AppIssue[] = [];
  const warnings: AppIssue[] = [];
  const error = (code: string, path: string, message: string) =>
    errors.push({ code, path, message });
  const warn = (code: string, path: string, message: string) =>
    warnings.push({ code, path, message });

  if (!isObject(input)) {
    error("type", "", "The manifest is a JSON object.");
    return { ok: false, errors, warnings };
  }
  const m = input as Partial<AppManifest> & Record<string, unknown>;

  for (const key of Object.keys(m)) {
    if (!KNOWN_KEYS.has(key))
      warn("unknown-key", key, `"${key}" is not part of the manifest; AppShell ignores it.`);
  }

  if (m.version === undefined) {
    error("missing", "version", `Set "version": ${appManifestVersion}.`);
  } else if (typeof m.version !== "number" || m.version > appManifestVersion) {
    error(
      "version",
      "version",
      `This kit reads version ${appManifestVersion}; update @once-ui-system/blocks for version ${String(m.version)}.`,
    );
  }

  const href = (value: unknown, path: string, required = true) => {
    if (value === undefined) {
      if (required) error("missing", path, "Give the page this leads to.");
      return;
    }
    if (typeof value !== "string" || !value.startsWith("/")) {
      if (typeof value === "string" && /^https?:\/\//.test(value)) return;
      error("href", path, `An href starts with "/" (or is a full https URL): ${String(value)}.`);
      return;
    }
    const placeholders = value.match(/\{[^}]+\}/g) ?? [];
    for (const p of placeholders) {
      if (p !== "{workspace}")
        error("placeholder", path, `Only {workspace} is filled in; ${p} would be printed as is.`);
    }
    if (placeholders.length > 0 && !m.workspaces)
      error("placeholder", path, `{workspace} needs a "workspaces" block to fill it.`);
    if (options.routes && !appHrefMatchesRoute(value, options.routes))
      error("no-route", path, `No page answers ${value}. Add the route or fix the href.`);
  };

  const label = (value: unknown, path: string) => {
    if (typeof value !== "string" || !value.trim())
      error("missing", path, "Give it a label (words, or t:key).");
  };

  // app
  if (!isObject(m.app)) {
    error("missing", "app", 'Name the app: "app": { "name", "home" }.');
  } else {
    label(m.app.name, "app.name");
    href(m.app.home, "app.home");
    const { wordmark } = m.app;
    if (
      wordmark !== undefined &&
      typeof wordmark !== "string" &&
      !(
        isObject(wordmark) &&
        typeof wordmark.light === "string" &&
        typeof wordmark.dark === "string"
      )
    )
      error("type", "app.wordmark", "wordmark is an image path, or { light, dark } with one each.");
  }

  // roles
  const roles = Array.isArray(m.roles) ? (m.roles as unknown[]) : undefined;
  if (m.roles !== undefined && !roles?.every((r) => typeof r === "string"))
    error("type", "roles", "roles is a list of role names, lowest first.");

  // workspaces
  if (m.workspaces !== undefined) {
    if (!isObject(m.workspaces)) {
      error("type", "workspaces", "workspaces is an object.");
    } else if (m.workspaces.route !== undefined && typeof m.workspaces.route !== "string") {
      error("type", "workspaces.route", 'The segment the switcher swaps: "/{workspace}".');
    } else if (
      typeof m.workspaces.route === "string" &&
      !m.workspaces.route.includes("{workspace}")
    ) {
      error("placeholder", "workspaces.route", "The route holds {workspace}.");
    }
    if (isObject(m.workspaces) && typeof m.workspaces.create === "string")
      href(m.workspaces.create, "workspaces.create");
  }

  // auth
  if (m.auth !== undefined) {
    if (!isObject(m.auth)) error("type", "auth", "auth is an object.");
    else {
      href(m.auth.signIn, "auth.signIn");
      if (!Array.isArray(m.auth.protect) || m.auth.protect.length === 0)
        error("missing", "auth.protect", "List the routes that need a session.");
      if (m.auth.onboarding !== undefined) href(m.auth.onboarding, "auth.onboarding");
      checkAuthFlow(m.auth, href, error, warn);
    }
  }

  // entry
  if (m.entry !== undefined) {
    if (!isObject(m.entry)) error("type", "entry", "entry is an object.");
    else {
      const e = m.entry;
      if (e.signedIn !== undefined && e.signedIn !== "app" && e.signedIn !== "landing")
        error("entry", "entry.signedIn", 'signedIn is "app" or "landing".');
      if (e.landing !== undefined) href(e.landing, "entry.landing");
      if (e.start !== undefined) href(e.start, "entry.start");
      for (const key of ["landing", "start"] as const) {
        if (e[key] === "/")
          error("entry", `entry.${key}`, `${key} can't be "/": that is the URL it stands in for.`);
      }
      if (
        e.splash !== undefined &&
        e.splash !== false &&
        !["mascot", "logo", "spinner"].includes(e.splash as string)
      )
        error("entry", "entry.splash", 'splash is "mascot", "logo", "spinner" or false.');
      if (e.splash === "logo" && !(isObject(m.app) && m.app.logo))
        warn(
          "entry",
          "entry.splash",
          "A logo splash needs app.logo (an SVG); without it the spinner plays.",
        );
      if (
        e.minSplash !== undefined &&
        (typeof e.minSplash !== "number" || e.minSplash < 0 || e.minSplash > 5000)
      )
        error("entry", "entry.minSplash", "minSplash is 0 to 5000 ms.");
    }
  }

  // nav
  const ids = new Map<string, string>();
  const topIds = new Set<string>();
  const icons = options.icons ? new Set(options.icons) : undefined;
  const claim = (id: unknown, path: string) => {
    if (typeof id !== "string" || !/^[a-zA-Z][\w-]*$/.test(id)) {
      error("id", path, "An id is a short name of letters, digits, - and _.");
      return;
    }
    const seen = ids.get(id);
    if (seen) error("duplicate-id", path, `"${id}" is already the id at ${seen}.`);
    else ids.set(id, path);
  };
  const gates = (item: Record<string, unknown>, path: string) => {
    if (item.role !== undefined) {
      if (!roles) error("role", `${path}.role`, 'A role needs a "roles" list to rank it.');
      else if (!roles.includes(item.role))
        error("role", `${path}.role`, `"${String(item.role)}" is not in roles.`);
    }
    if (item.can !== undefined) {
      const caps = Array.isArray(item.can) ? item.can : [item.can];
      if (caps.length === 0 || !caps.every((c) => typeof c === "string" && c))
        error("type", `${path}.can`, "can is a capability, or a list of them.");
    }
    if (
      item.feature !== undefined &&
      (typeof item.feature !== "string" || !item.feature.replace(/^!/, ""))
    )
      error(
        "type",
        `${path}.feature`,
        "feature is a feature switch key, or `!key` for while it is off.",
      );
    for (const key of Object.keys(item)) {
      if (!ITEM_KEYS.has(key))
        warn("unknown-key", `${path}.${key}`, `"${key}" is not a nav entry key; it is ignored.`);
    }
  };

  if (!isObject(m.nav)) {
    error("missing", "nav", 'Describe the nav: "nav": { "rail", "sections" }.');
  } else {
    if (m.nav.rail !== "icons" && m.nav.rail !== "full")
      error("type", "nav.rail", 'rail is "icons" (the Aveiro 2.0 rail) or "full".');
    const sections = Array.isArray(m.nav.sections) ? m.nav.sections : undefined;
    if (!sections || sections.length === 0) {
      error("missing", "nav.sections", "Give the nav at least one section.");
    } else {
      let rows = 0;
      sections.forEach((section, s) => {
        const sp = `nav.sections[${s}]`;
        if (!isObject(section)) {
          error("type", sp, "A section is { id, label, items }.");
          return;
        }
        claim(section.id, `${sp}.id`);
        if (s > 0) label(section.label, `${sp}.label`);
        if (!Array.isArray(section.items) || section.items.length === 0) {
          error("missing", `${sp}.items`, "A section holds at least one entry.");
          return;
        }
        section.items.forEach((item: unknown, i: number) => {
          const ip = `${sp}.items[${i}]`;
          if (!isObject(item)) {
            error("type", ip, "An entry is { id, label, icon, href }.");
            return;
          }
          if (item.more !== true) rows++;
          if (item.more !== undefined && typeof item.more !== "boolean")
            error("type", `${ip}.more`, "more is true or false.");
          else if (item.more && isObject(m.app) && item.href === m.app.home)
            warn("more", `${ip}.more`, "The home row always shows; more is ignored on it.");
          claim(item.id, `${ip}.id`);
          if (typeof item.id === "string") topIds.add(item.id);
          label(item.label, `${ip}.label`);
          if (item.hue !== undefined && !(appHues as readonly unknown[]).includes(item.hue))
            error("type", `${ip}.hue`, `hue is one of ${appHues.join(", ")}.`);
          if (typeof item.icon !== "string" || !item.icon) {
            error(
              "missing",
              `${ip}.icon`,
              "Every top-level entry has an icon, for the folded rail.",
            );
          } else if (icons && !icons.has(item.icon)) {
            warn(
              "unknown-icon",
              `${ip}.icon`,
              `"${item.icon}" is not one of the icons given; fine if the app registers it, else the row shows no icon.`,
            );
          }
          href(item.href, `${ip}.href`);
          if (item.match !== undefined) {
            if (!Array.isArray(item.match))
              error("type", `${ip}.match`, "match is a list of paths.");
            else
              item.match.forEach((p: unknown, k: number) => {
                href(p, `${ip}.match[${k}]`);
              });
          }
          gates(item, ip);
          if (item.info !== undefined) label(item.info, `${ip}.info`);
          for (const key of ["items", "tabs"] as const) {
            const list = item[key];
            if (list === undefined) continue;
            if (!Array.isArray(list) || list.length === 0) {
              error("type", `${ip}.${key}`, `${key} is a list of child entries.`);
              continue;
            }
            list.forEach((child: unknown, c: number) => {
              const cp = `${ip}.${key}[${c}]`;
              if (!isObject(child)) {
                error("type", cp, "A child entry is { id, label, href }.");
                return;
              }
              claim(child.id, `${cp}.id`);
              label(child.label, `${cp}.label`);
              href(child.href, `${cp}.href`);
              if (child.items !== undefined || child.tabs !== undefined)
                error("depth", `${cp}.items`, "The nav goes two levels deep, no further.");
              gates(child, cp);
            });
          }
        });
      });
      if (rows > 12)
        warn(
          "long-nav",
          "nav.sections",
          `${rows} top-level entries is a lot for a rail; start the rarer ones under More with "more": true, or group them as items of one entry.`,
        );
    }
    if (m.nav.customize !== undefined && typeof m.nav.customize !== "boolean")
      error("type", "nav.customize", "customize is true or false.");
    if (m.nav.foot !== undefined) {
      if (!Array.isArray(m.nav.foot)) error("type", "nav.foot", "foot is a list.");
      else
        m.nav.foot.forEach((f: unknown, i: number) => {
          if (!appFootItems.includes(f as (typeof appFootItems)[number]))
            error(
              "foot",
              `nav.foot[${i}]`,
              `"${String(f)}" is not a foot item. Use ${appFootItems.join(", ")}.`,
            );
        });
      const foot = (m.nav.foot ?? []) as string[];
      if (foot.includes("feedback") && !m.feedback)
        error(
          "feedback",
          "nav.foot",
          'feedback in the foot needs a "feedback" block naming the board.',
        );
      if (foot.includes("docs") && !m.docs)
        error("docs", "nav.foot", 'docs in the foot needs a "docs" link.');
      if (foot.includes("notifications") && m.notifications?.bell === false)
        warn("notifications", "nav.foot", "notifications is in the foot but the bell is off.");
    }
  }

  // header
  if (m.header !== undefined && typeof m.header !== "boolean")
    error("type", "header", "header is true or false.");

  // phone
  if (m.phone !== undefined) {
    if (!isObject(m.phone) || !Array.isArray(m.phone.tabBar)) {
      error("type", "phone.tabBar", "tabBar is a list of nav ids.");
    } else {
      if (m.phone.tabBar.length > 4)
        error(
          "tab-bar",
          "phone.tabBar",
          "A tab bar holds at most four entries; More holds the rest.",
        );
      m.phone.tabBar.forEach((id: unknown, i: number) => {
        if (typeof id !== "string" || !topIds.has(id))
          error("tab-bar", `phone.tabBar[${i}]`, `"${String(id)}" is not a top-level nav id.`);
      });
      if (
        m.phone.moreLook !== undefined &&
        m.phone.moreLook !== "sheet" &&
        m.phone.moreLook !== "launcher"
      )
        error("type", "phone.moreLook", 'moreLook is "sheet" or "launcher".');
      if (m.phone.style !== undefined && m.phone.style !== "floating" && m.phone.style !== "docked")
        error("type", "phone.style", 'style is "floating" or "docked".');
      if (
        m.phone.onScroll !== undefined &&
        !["shrink", "hide", "none"].includes(m.phone.onScroll as string)
      )
        error("type", "phone.onScroll", 'onScroll is "shrink", "hide" or "none".');
      if (m.phone.pullToRefresh !== undefined && typeof m.phone.pullToRefresh !== "boolean")
        error("type", "phone.pullToRefresh", "pullToRefresh is true or false.");
      if (m.phone.moreFoot !== undefined) {
        if (!Array.isArray(m.phone.moreFoot))
          error("type", "phone.moreFoot", "moreFoot is a list.");
        else
          m.phone.moreFoot.forEach((id: unknown, i: number) => {
            if (!(appMoreFootItems as readonly unknown[]).includes(id))
              error(
                "type",
                `phone.moreFoot[${i}]`,
                `"${String(id)}" is not one of ${appMoreFootItems.join(", ")}.`,
              );
          });
      }
      if (m.phone.topBar !== undefined) {
        if (!Array.isArray(m.phone.topBar)) error("type", "phone.topBar", "topBar is a list.");
        else
          m.phone.topBar.forEach((id: unknown, i: number) => {
            if (!(appTopBarItems as readonly unknown[]).includes(id))
              error(
                "type",
                `phone.topBar[${i}]`,
                `"${String(id)}" is not one of ${appTopBarItems.join(", ")}.`,
              );
          });
      }
    }
  }

  // commands
  if (m.commands !== undefined) {
    if (!isObject(m.commands) || !Array.isArray(m.commands.sources))
      error(
        "type",
        "commands.sources",
        "sources is a list (nav, workspaces, settings, or the app's own).",
      );
  }

  // appearance
  if (m.appearance !== undefined) {
    if (!isObject(m.appearance)) error("type", "appearance", "appearance is an object.");
    else {
      const a = m.appearance as Record<string, unknown>;
      for (const key of Object.keys(a)) {
        if (key === "persist") {
          if (a.persist !== "local" && a.persist !== "account")
            error("type", "appearance.persist", 'persist is "local" or "account".');
          continue;
        }
        const setting = a[key];
        const path = `appearance.${key}`;
        if (key !== "accent" && !(key in appAppearanceValues)) {
          error(
            "appearance",
            path,
            `"${key}" is not a setting people can be offered. Use theme, density, scaling, border, mobileSize, tint, emphasis or accent.`,
          );
          continue;
        }
        if (!isObject(setting) || typeof setting.default !== "string") {
          error("missing", `${path}.default`, "Give the app's default.");
          continue;
        }
        const allowed =
          key === "accent"
            ? undefined
            : (appAppearanceValues[key as keyof typeof appAppearanceValues] as readonly string[]);
        if (allowed && !allowed.includes(setting.default))
          error("appearance", `${path}.default`, `Pick one of ${allowed.join(", ")}.`);
        if (setting.options !== undefined) {
          if (!Array.isArray(setting.options) || setting.options.length < 2) {
            error("appearance", `${path}.options`, "options lists at least two choices.");
          } else {
            setting.options.forEach((o: unknown, i: number) => {
              if (allowed && !allowed.includes(o as string))
                error("appearance", `${path}.options[${i}]`, `Pick from ${allowed.join(", ")}.`);
            });
            if (!setting.options.includes(setting.default))
              error("appearance", `${path}.options`, "options holds the default.");
          }
        } else if (key === "accent" && setting.userAdjustable) {
          error("appearance", `${path}.options`, "An adjustable accent lists its named choices.");
        }
      }
    }
  }

  // settings
  if (isObject(m.settings)) {
    for (const group of ["account", "workspace"] as const) {
      const list = m.settings[group];
      if (list !== undefined && (!Array.isArray(list) || !list.every((s) => typeof s === "string")))
        error("type", `settings.${group}`, "A list of section names.");
    }
    const account = (m.settings.account ?? []) as string[];
    const adjustable = Object.values(m.appearance ?? {}).some(
      (s) => isObject(s) && s.userAdjustable,
    );
    if (adjustable && !account.includes("appearance"))
      warn(
        "appearance",
        "settings.account",
        'Some appearance settings are adjustable, but no "appearance" section shows them.',
      );
  }

  // billing
  if (isObject(m.billing)) href(m.billing.plans, "billing.plans");

  // feedback, docs
  if (m.feedback !== undefined && (!isObject(m.feedback) || typeof m.feedback.board !== "string"))
    error("missing", "feedback.board", "Name the Chirio board.");
  if (m.docs !== undefined) href(m.docs, "docs");

  // slots
  if (m.slots !== undefined) {
    if (!isObject(m.slots)) error("type", "slots", "slots maps a region to a component name.");
    else
      for (const [name, component] of Object.entries(m.slots)) {
        if (!appSlotNames.includes(name as (typeof appSlotNames)[number]))
          error("slot", `slots.${name}`, `No region "${name}". Use ${appSlotNames.join(", ")}.`);
        else if (typeof component !== "string" || !component)
          error("slot", `slots.${name}`, "Name the component the app registers for it.");
        else if (options.slots && !options.slots.includes(component))
          error("slot", `slots.${name}`, `The app registers no slot component "${component}".`);
      }
  }

  return { ok: errors.length === 0, errors, warnings };
}

/** The result as lines a person or a model reads. */
export function formatAppCheck(result: AppCheckResult): string {
  const lines: string[] = [];
  if (result.ok && result.warnings.length === 0) return "✓ app.json is ready for AppShell.";
  for (const e of result.errors) lines.push(`✗ ${e.path || "(file)"}: ${e.message} [${e.code}]`);
  for (const w of result.warnings) lines.push(`! ${w.path || "(file)"}: ${w.message} [${w.code}]`);
  lines.push(
    result.ok
      ? `✓ No errors; ${result.warnings.length} warning${result.warnings.length === 1 ? "" : "s"}.`
      : `${result.errors.length} error${result.errors.length === 1 ? "" : "s"}: AppShell would draw this wrong.`,
  );
  return lines.join("\n");
}

import {
  iconLibrary,
  LayoutProvider,
  sidebarCookieName,
  ThemeProvider,
  ToastProvider,
} from "@once-ui-system/core";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as appEntry from "../app/index.js";
import { appKey } from "../app/navLayout.js";
import {
  AppAppearance,
  type AppManifest,
  AppShell,
  AppSplash,
  appAuthRedirect,
  appEntryRoute,
  appExampleManifest,
  appearanceStyle,
  appHrefMatchesRoute,
  appManifestSchema,
  checkAppManifest,
  appEntry as entryOf,
  formatAppCheck,
  resolveAppNav,
  useAppAppearanceDefaults,
} from "../index.js";

const wrap = (node: ReactNode) => (
  <LayoutProvider>
    <ThemeProvider>
      <ToastProvider>{node}</ToastProvider>
    </ThemeProvider>
  </LayoutProvider>
);

const clone = (): AppManifest => JSON.parse(JSON.stringify(appExampleManifest));
const codes = (input: unknown, options?: Parameters<typeof checkAppManifest>[1]) =>
  checkAppManifest(input, options).errors.map((issue) => issue.code);

describe("checkAppManifest", () => {
  it("passes the worked example, icons included", () => {
    const result = checkAppManifest(appExampleManifest, { icons: Object.keys(iconLibrary) });
    expect(result.errors).toEqual([]);
    expect(formatAppCheck(result)).toContain("ready");
  });

  it("refuses what is not a manifest", () => {
    expect(codes(null)).toEqual(["type"]);
    expect(codes({})).toEqual(expect.arrayContaining(["missing"]));
  });

  it("refuses a newer major", () => {
    expect(codes({ ...clone(), version: 2 })).toContain("version");
  });

  it("refuses a duplicate id and a tab bar of entries that do not exist, and flags an unknown icon", () => {
    const m = clone();
    m.nav.sections[1].items[0].id = "home";
    m.nav.sections[1].items[1].icon = "nope";
    m.phone = { tabBar: ["home", "ghost"] };
    const result = checkAppManifest(m, { icons: Object.keys(iconLibrary) });
    expect(result.errors.map((e) => e.code)).toEqual(
      expect.arrayContaining(["duplicate-id", "tab-bar"]),
    );
    expect(result.warnings.map((w) => w.code)).toContain("unknown-icon");
  });

  it("refuses a phone text size core has no step for, and a pullToRefresh that is not a boolean", () => {
    const m = clone();
    m.appearance = { ...m.appearance, mobileSize: { default: "20" as "16" } };
    m.phone = { tabBar: ["home"], pullToRefresh: "yes" as unknown as boolean };
    expect(codes(m)).toEqual(expect.arrayContaining(["appearance", "type"]));
  });

  it("takes a phone.moreFoot of rail parts and refuses an unknown one", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], moreFoot: ["help", "account"] };
    expect(codes(m)).toEqual([]);
    m.phone.moreFoot = ["help", "ghost" as never];
    expect(codes(m)).toEqual(["type"]);
  });

  it("takes the launcher look and a hue per item, and refuses unknown ones", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], moreLook: "launcher" };
    m.nav.sections[1].items[0].hue = "orange";
    expect(codes(m)).toEqual([]);
    m.phone.moreLook = "grid" as never;
    m.nav.sections[1].items[0].hue = "beige" as never;
    expect(codes(m).length).toBeGreaterThanOrEqual(2);
  });

  it("refuses more than four tabs", () => {
    const m = clone();
    m.phone = { tabBar: ["home", "sites", "social", "agents", "inbox"] };
    expect(codes(m)).toContain("tab-bar");
  });

  it("refuses a placeholder other than {workspace}, and a role outside roles", () => {
    const m = clone();
    m.nav.sections[1].items[0].href = "/{org}/sites";
    m.nav.sections[3].items[0].role = "god";
    expect(codes(m)).toEqual(expect.arrayContaining(["placeholder", "role"]));
  });

  it("checks hrefs against the app's routes", () => {
    const routes = [
      "/[workspace]/home",
      "/[workspace]/sites",
      "/[workspace]/(tools)/social",
      "/[workspace]/audience/[[...rest]]",
      "/[workspace]/monetization",
      "/[workspace]/chat",
      "/[workspace]/inbox",
      "/[workspace]/analytics",
      "/[workspace]/brand",
      "/[workspace]/billing/plans",
      "/admin",
      "/auth",
      "/welcome",
      "/new",
      "/(legal)/terms-of-use",
      "/(legal)/privacy-policy",
    ];
    expect(checkAppManifest(appExampleManifest, { routes }).errors).toEqual([]);
    const missing = checkAppManifest(appExampleManifest, { routes: routes.slice(1) });
    expect(missing.errors.map((e) => e.path)).toEqual([
      "app.home",
      "nav.sections[0].items[0].href",
    ]);
    expect(appHrefMatchesRoute("/x/audience/campaigns/1", routes)).toBe(true);
  });

  it("refuses an appearance default outside its options, and an unknown setting", () => {
    const m = clone() as unknown as { appearance: Record<string, unknown> };
    m.appearance.density = { default: "tiny" };
    m.appearance.scaling = { default: "110", options: ["95", "100"] };
    m.appearance.font = { default: "serif" };
    expect(codes(m).filter((c) => c === "appearance")).toHaveLength(3);
  });

  it("warns when adjustable settings have no Appearance section", () => {
    const m = clone();
    m.settings = { account: ["profile"] };
    expect(checkAppManifest(m).warnings.map((w) => w.code)).toContain("appearance");
  });

  it("knows the slot regions and the components the app registers", () => {
    const m = clone();
    (m.slots as Record<string, string>).sidebarTop = "X";
    expect(codes(m)).toContain("slot");
    expect(codes(clone(), { slots: ["StorageMeter"] })).toContain("slot");
  });

  it("has a JSON Schema that names every top-level key the check reads", () => {
    expect(Object.keys(appManifestSchema.properties).sort()).toEqual(
      ["$schema", "version", ...appEntry.appManifestKeys].sort(),
    );
  });
});

describe("appEntryRoute", () => {
  const m = appExampleManifest;
  it("gives people with a session the start page at /, and visitors the landing page", () => {
    expect(appEntryRoute(m, { pathname: "/", signedIn: true })).toEqual({
      action: "rewrite",
      to: "/start",
    });
    expect(appEntryRoute(m, { pathname: "/", signedIn: false })).toBeNull();
  });

  it("sends visitors from the landing alias to / for good, uncached, and lets members read it", () => {
    expect(appEntryRoute(m, { pathname: "/home", signedIn: false })).toEqual({
      action: "redirect",
      to: "/",
      status: 308,
      headers: { "cache-control": "no-store" },
    });
    expect(appEntryRoute(m, { pathname: "/home/", signedIn: true })).toBeNull();
    expect(appEntryRoute(m, { pathname: "/sites", signedIn: true })).toBeNull();
  });

  it("keeps / the landing page for everyone with signedIn: landing", () => {
    const own = clone();
    own.entry = { signedIn: "landing" };
    expect(appEntryRoute(own, { pathname: "/", signedIn: true })).toBeNull();
    expect(entryOf(own)).toMatchObject({
      landing: "/home",
      start: "/start",
      splash: "mascot",
      minSplash: 1200,
    });
  });

  it("checks entry", () => {
    const own = clone();
    own.entry = { landing: "/", splash: "confetti" as unknown as "mascot", minSplash: 9000 };
    expect(codes(own)).toEqual(expect.arrayContaining(["entry"]));
    expect(checkAppManifest(own).errors.filter((e) => e.code === "entry")).toHaveLength(3);
  });
});

describe("AppSplash", () => {
  it("draws nothing and completes at once with splash: false", async () => {
    const own = clone();
    own.entry = { splash: false };
    const done = vi.fn();
    const { container } = render(
      wrap(<AppSplash app={own.app} entry={own.entry} onComplete={done} />),
    );
    await waitFor(() => expect(done).toHaveBeenCalledOnce());
    expect(container.querySelector("[aria-busy]")).toBeNull();
  });

  it("holds the spinner for its least time and until ready", async () => {
    vi.useFakeTimers();
    const own = clone();
    own.entry = { splash: "spinner", minSplash: 500 };
    const done = vi.fn();
    const { rerender } = render(
      wrap(<AppSplash app={own.app} entry={own.entry} onComplete={done} ready={false} />),
    );
    await vi.advanceTimersByTimeAsync(600);
    expect(done).not.toHaveBeenCalled();
    rerender(wrap(<AppSplash app={own.app} entry={own.entry} onComplete={done} ready />));
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});

describe("resolveAppNav", () => {
  it("shows a `!key` entry only while that feature is off, and marks New features", () => {
    const m = clone();
    const [create] = m.nav.sections.filter((section) => section.id !== "top");
    create.items.push({
      id: "old-keys",
      label: "Keys",
      icon: "key",
      href: "/{workspace}/keys",
      feature: "!hub",
    });
    const ids = (on: boolean) =>
      resolveAppNav(m, {
        pathname: "/fjell/home",
        workspace: "fjell",
        feature: (k) => (k === "hub" ? on : true),
      }).items.map((item) => item.id);
    expect(ids(false)).toContain("old-keys");
    expect(ids(true)).not.toContain("old-keys");
    const inbox = resolveAppNav(m, {
      pathname: "/fjell/home",
      workspace: "fjell",
      featureIsNew: (k) => k === "messaging",
    }).items.find((item) => item.id === "inbox");
    // Inbox has its own count badge, which wins over New.
    expect(inbox?.badge).toBe("inbox");
  });

  it("fills in the workspace and selects the longest match", () => {
    const nav = resolveAppNav(appExampleManifest, {
      pathname: "/fjell/audience/campaigns",
      workspace: "fjell",
    });
    expect(nav.selected).toBe("newsletters");
    expect(nav.items.find((i) => i.id === "sites")?.href).toBe("/fjell/sites");
  });

  it("lets a child that shares its group's href win the tie", () => {
    const m = clone();
    const [section] = m.nav.sections.filter((s) => s.id !== "top");
    section.items.push({
      id: "learn",
      label: "Learn",
      icon: "book",
      href: "/learn",
      items: [
        { id: "today", label: "Today", href: "/learn" },
        { id: "practice", label: "Practice", href: "/learn/practice" },
      ],
    });
    const nav = resolveAppNav(m, { pathname: "/learn", workspace: "fjell" });
    expect(nav.selected).toBe("today");
    const learn = nav.items.find((i) => i.id === "learn");
    expect(learn?.selected).toBe(true);
    expect(learn?.items?.find((c) => c.id === "today")?.selected).toBe(true);
  });

  it("drops entries behind a feature, a capability or a role, and empty sections", () => {
    const nav = resolveAppNav(appExampleManifest, {
      pathname: "/fjell/home",
      workspace: "fjell",
      feature: () => false,
      can: () => false,
      role: "editor",
    });
    const ids = nav.items.map((i) => i.id);
    expect(ids).not.toContain("inbox");
    expect(ids).not.toContain("newsletters");
    expect(ids).not.toContain("admin");
    expect(nav.sections.map((s) => s.id)).not.toContain("platform");
    expect(nav.selected).toBe("home");
  });

  it("drops a group whose children are all hidden, and never selects it", () => {
    const m = clone();
    const [section] = m.nav.sections.filter((s) => s.id !== "top");
    section.items.push({
      id: "sales",
      label: "Sales",
      icon: "cart",
      href: "/{workspace}/sales",
      items: [
        { id: "payments", label: "Payments", href: "/{workspace}/sales/payments", can: "payments" },
        { id: "shop", label: "Shop", href: "/{workspace}/sales/shop", can: "shop" },
      ],
    });
    const nav = (can: (key: string) => boolean) =>
      resolveAppNav(m, { pathname: "/fjell/sales", workspace: "fjell", can });
    const none = nav((key) => key !== "payments" && key !== "shop");
    expect(none.items.map((i) => i.id)).not.toContain("sales");
    expect(none.selected).not.toBe("sales");
    const some = nav((key) => key !== "shop");
    expect(some.items.find((i) => i.id === "sales")?.items?.map((c) => c.id)).toEqual(["payments"]);
  });

  it("shows the admin entry from its role up", () => {
    const nav = resolveAppNav(appExampleManifest, { pathname: "/", role: "owner" });
    expect(nav.items.map((i) => i.id)).toContain("admin");
  });

  it("translates t: labels", () => {
    const m = clone();
    m.nav.sections[0].items[0].label = "t:nav.home";
    const nav = resolveAppNav(m, { pathname: "/", translate: (key) => `[${key}]` });
    expect(nav.items[0].label).toBe("[nav.home]");
  });
});

describe("appAuthRedirect", () => {
  it("sends a signed-out visitor on a protected route to sign in, with next", () => {
    expect(appAuthRedirect(appExampleManifest, { pathname: "/fjell/sites", signedIn: false })).toBe(
      "/auth?next=%2Ffjell%2Fsites",
    );
  });

  it("lets public routes and signed-in people through, and sends pending onboarding on", () => {
    expect(appAuthRedirect(appExampleManifest, { pathname: "/", signedIn: false })).toBeNull();
    expect(
      appAuthRedirect(appExampleManifest, { pathname: "/fjell/sites", signedIn: true }),
    ).toBeNull();
    expect(
      appAuthRedirect(appExampleManifest, {
        pathname: "/account/profile",
        signedIn: true,
        onboardingPending: true,
      }),
    ).toBe("/welcome");
  });
});

describe("appearanceStyle", () => {
  it("starts an adjustable theme and forces a locked one", () => {
    expect(appearanceStyle(appExampleManifest.appearance)).toEqual({
      defaultTheme: "dark",
      density: "compact",
      scaling: "100",
      mobileSize: "16",
      border: "rounded",
    });
    expect(appearanceStyle({ theme: { default: "light" } })).toEqual({ theme: "light" });
  });

  it("passes the tint on, and check accepts it", () => {
    expect(appearanceStyle({ tint: { default: "brand", userAdjustable: true } })).toEqual({
      tint: "brand",
    });
    const m = clone();
    m.appearance = { ...m.appearance, tint: { default: "accent" } };
    expect(checkAppManifest(m).errors).toEqual([]);
    m.appearance = { ...m.appearance, tint: { default: "pink" as "brand" } };
    expect(checkAppManifest(m).errors.map((e) => e.path)).toContain("appearance.tint.default");
  });
});

describe("AppShell", () => {
  it("names the app in the phone's top bar when it has no header of its own", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], more: true };
    const { container } = render(
      wrap(
        <AppShell manifest={m} pathname="/fjell/home">
          <p>Page</p>
        </AppShell>,
      ),
    );
    const bar = container.querySelector("main")?.previousElementSibling as HTMLElement;
    expect(bar).toBeTruthy();
    expect(within(bar).getAllByText(m.app.name).length).toBeGreaterThan(0);
  });

  it("draws no More tab with `phone.more: false`", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], more: false };
    render(
      wrap(
        <AppShell manifest={m} pathname="/fjell/home">
          <p>Page</p>
        </AppShell>,
      ),
    );
    expect(screen.queryByRole("button", { name: "More" })).toBeNull();
  });

  it("puts the phone.moreHeader slot above More's tiles", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], more: true };
    m.slots = { ...m.slots, "phone.moreHeader": "Site" };
    render(
      wrap(
        <ToastProvider>
          <AppShell
            manifest={m}
            pathname="/fjell/home"
            slots={{ Site: <span>fjell.example</span> }}
          >
            <p>Page</p>
          </AppShell>
        </ToastProvider>,
      ),
    );
    expect(screen.queryByText("fjell.example")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^More/ }));
    expect(screen.getByRole("dialog").contains(screen.getByText("fjell.example"))).toBe(true);
  });

  it("puts Help in the phone's top bar, beside the app's own header, and not in More", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], more: true };
    m.slots = { ...m.slots, "main.header": "PhoneBar" };
    render(
      wrap(
        <ToastProvider>
          <AppShell
            manifest={m}
            pathname="/fjell/home"
            adapters={{ onFeedback: () => {}, feedbackUnread: true }}
            slots={{ PhoneBar: <span>Phone bar</span> }}
          >
            <p>Page</p>
          </AppShell>
        </ToastProvider>,
      ),
    );
    expect(screen.getByText("Phone bar")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Help (What's new)" })).toBeTruthy();
  });

  it("leaves out of More the avatar and the logo the phone's top bar shows", () => {
    const more = (phone: Partial<NonNullable<AppManifest["phone"]>>) => {
      const m = clone();
      m.phone = { tabBar: ["home"], more: true, ...phone };
      const { unmount } = render(
        wrap(
          <ToastProvider>
            <AppShell
              manifest={m}
              pathname="/fjell/home"
              adapters={{ user: { name: "Maya Okafor" } }}
            >
              <p>Page</p>
            </AppShell>
          </ToastProvider>,
        ),
      );
      fireEvent.click(screen.getByRole("button", { name: /^More/ }));
      const dialog = screen.getByRole("dialog");
      const found = {
        account: !!within(dialog).queryByText("Maya Okafor"),
        logo: !!dialog.querySelector("a[href='/fjell/home'], a[href$='/home']"),
      };
      unmount();
      return found;
    };
    // The bar the shell draws alone ends with the avatar, so More does not repeat it.
    expect(more({})).toEqual({ account: false, logo: false });
    // No avatar in the bar: More keeps the account, the only way to it.
    expect(more({ topBar: ["help"] }).account).toBe(true);
    // Asked for by name, it stays.
    expect(more({ moreFoot: ["account"] }).account).toBe(true);
  });

  it("ends the phone's top bar with Help, then the avatar, with `phone.topBar`", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], more: true, topBar: ["help", "account"] };
    m.slots = { ...m.slots, "main.header": "PhoneBar" };
    const { container } = render(
      wrap(
        <ToastProvider>
          <AppShell
            manifest={m}
            pathname="/fjell/home"
            adapters={{ onFeedback: () => {}, user: { name: "Maya Okafor" } }}
            slots={{ PhoneBar: <span>Phone bar</span> }}
          >
            <p>Page</p>
          </AppShell>
        </ToastProvider>,
      ),
    );
    const bar = screen.getByText("Phone bar").parentElement?.parentElement as HTMLElement;
    const buttons = within(bar).getAllByRole("button");
    expect(buttons.map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual([
      "Help",
      "Maya Okafor",
    ]);
    // At the top the bar is part of the page; it sticks once the page scrolls.
    expect(container.querySelector("[data-scrolled]")).toBeNull();
    Object.defineProperty(window, "scrollY", { value: 40, configurable: true });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(container.querySelector("[data-scrolled]")).toBeTruthy();
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    m.phone.topBar = ["help", "avatar" as "account"];
    expect(checkAppManifest(m).errors.map((e) => e.path)).toContain("phone.topBar[1]");
  });

  it("draws all three unasked in an app without its own phone header, and only Help in one with", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], more: true };
    const { "main.header": _header, ...slots } = m.slots ?? {};
    m.slots = slots;
    const draw = (manifest: typeof m) =>
      render(
        wrap(
          <ToastProvider>
            <AppShell
              manifest={manifest}
              pathname="/fjell/home"
              adapters={{
                onFeedback: () => {},
                user: { name: "Maya Okafor" },
                notifications: { unread: 0, href: "/fjell/notifications" },
              }}
              slots={{ PhoneBar: <span>Maya's own bar</span> }}
            >
              <p>Page</p>
            </AppShell>
          </ToastProvider>,
        ),
      );
    const avatars = () => screen.queryAllByRole("button", { name: "Maya Okafor" }).length;
    const bare = draw(m);
    const withAvatar = avatars();
    bare.unmount();
    const own = draw({ ...m, slots: { ...slots, "main.header": "PhoneBar" } });
    expect(withAvatar - avatars()).toBe(1);
    own.unmount();
  });

  it("puts the bell between Help and the avatar on phones, only where the app has one", () => {
    const m = clone();
    m.phone = { tabBar: ["home"], more: true, topBar: ["account", "notifications", "help"] };
    m.slots = { ...m.slots, "main.header": "PhoneBar" };
    const draw = (notifications?: { unread: number; panel?: React.ReactNode; href?: string }) => {
      const view = render(
        wrap(
          <ToastProvider>
            <AppShell
              manifest={m}
              pathname="/fjell/home"
              adapters={{ onFeedback: () => {}, user: { name: "Maya Okafor" }, notifications }}
              slots={{ PhoneBar: <span>Phone bar</span> }}
            >
              <p>Page</p>
            </AppShell>
          </ToastProvider>,
        ),
      );
      const bar = screen.getByText("Phone bar").parentElement?.parentElement as HTMLElement;
      return { ...view, bar };
    };
    const names = (bar: HTMLElement) =>
      Array.from(bar.querySelectorAll("button, a")).map((b) => b.getAttribute("aria-label"));

    const opened = draw({ unread: 2, panel: <p>Two new orders</p> });
    expect(names(opened.bar)).toEqual(["Help", "Notifications (2)", "Maya Okafor"]);
    fireEvent.click(within(opened.bar).getByRole("button", { name: "Notifications (2)" }));
    expect(screen.getByText("Two new orders")).toBeTruthy();
    opened.unmount();

    const linked = draw({ unread: 0, href: "/fjell/notifications" });
    expect(
      within(linked.bar).getByRole("link", { name: "Notifications" }).getAttribute("href"),
    ).toBe("/fjell/notifications");
    linked.unmount();

    expect(names(draw().bar)).toEqual(["Help", "Maya Okafor"]);
    expect(checkAppManifest(m).errors).toEqual([]);
  });

  it("draws the nav sections, the selected entry and the foot from the manifest", () => {
    render(
      wrap(
        <AppShell
          manifest={appExampleManifest}
          pathname="/fjell/sites"
          adapters={{
            user: { name: "Maya Okafor", email: "maya@fjell.example" },
            workspaces: {
              items: [{ value: "fjell", label: "Fjell" }],
              current: "fjell",
              onChange: () => {},
            },
            badges: { inbox: 3 },
          }}
          slots={{ StorageMeter: <span>2 of 10 GB</span> }}
        >
          <p>Page</p>
        </AppShell>,
      ),
    );
    // The phone tab bar carries the same name; it shows only below `s`.
    const nav = screen.getAllByRole("navigation", { name: "Main" })[0];
    expect(within(nav).getByText("Create")).toBeTruthy();
    expect(within(nav).getByText("Workspace")).toBeTruthy();
    const sites = within(nav).getByRole("link", { name: /Sites/ });
    expect(sites.getAttribute("href")).toBe("/fjell/sites");
    expect(sites.getAttribute("aria-current")).toBe("page");
    // Folded to the icon rail, the count is a dot on the icon; open, it is the number.
    expect(within(nav).getByRole("link", { name: /Inbox/ })).toBeTruthy();
    // The folded rail has no room for the storage meter: it shows once the rail opens.
    expect(screen.queryByText("2 of 10 GB")).toBeNull();
    expect(screen.getByText("Page")).toBeTruthy();
    expect(screen.getByText("Maya Okafor")).toBeTruthy();
    // No role given: the Platform section's role-gated entry is hidden.
    expect(within(nav).queryByText("Admin")).toBeNull();
  });
});

describe("AppAppearance", () => {
  it("offers only the settings the app leaves adjustable, with their options", () => {
    render(wrap(<AppAppearance appearance={appExampleManifest.appearance} />));
    expect(screen.getByText("Theme")).toBeTruthy();
    expect(screen.getByText("Density")).toBeTruthy();
    expect(screen.getByText("Text size")).toBeTruthy();
    expect(screen.queryByText("Corners")).toBeNull();
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual([
      "Dark",
      "Light",
      "System",
      "Compact",
      "Normal",
      "Spacious",
      "Small",
      "Default",
      "Large",
      "M",
      "L",
      "XL",
    ]);
    expect(screen.getByText("Text size on phones")).toBeTruthy();
  });
});

describe("useAppAppearanceDefaults", () => {
  afterEach(() => {
    localStorage.clear();
    for (const key of ["density", "scaling", "border", "theme", "mobile-size"])
      document.documentElement.removeAttribute(`data-${key}`);
  });

  function Probe({
    preferences,
  }: {
    preferences?: Parameters<typeof useAppAppearanceDefaults>[1];
  }) {
    useAppAppearanceDefaults(appExampleManifest.appearance, preferences);
    return null;
  }

  it("puts the app's defaults on the page until the person chooses", async () => {
    render(wrap(<Probe />));
    await waitFor(() =>
      expect(document.documentElement.getAttribute("data-density")).toBe("compact"),
    );
  });

  it("puts the app's phone text size on the page as data-mobile-size", async () => {
    render(wrap(<Probe />));
    await waitFor(() =>
      expect(document.documentElement.getAttribute("data-mobile-size")).toBe("16"),
    );
  });

  it("takes the person's saved choices from their account, and only adjustable ones", async () => {
    const load = vi.fn(async () => ({ density: "spacious", border: "playful", scaling: "250" }));
    render(wrap(<Probe preferences={{ load, save: () => {} }} />));
    await waitFor(() =>
      expect(document.documentElement.getAttribute("data-density")).toBe("spacious"),
    );
    expect(load).toHaveBeenCalledOnce();
    // Corners are locked in the example, and 250 is not a text size it offers.
    expect(document.documentElement.getAttribute("data-border")).toBe("rounded");
    expect(document.documentElement.getAttribute("data-scaling")).not.toBe("250");
  });
});

describe("AppShell's sidebar without `saved`", () => {
  it("reads its cookie, so one left open comes back open", () => {
    const manifest = { ...clone(), nav: { ...clone().nav, rail: "icons" as const } };
    const name = sidebarCookieName(`${appKey(manifest)}-rail`);
    // biome-ignore lint/suspicious/noDocumentCookie: the cookie under test.
    document.cookie = `${name}=300:0; path=/`;
    const { container } = render(
      wrap(
        <AppShell manifest={manifest} pathname="/">
          Page
        </AppShell>,
      ),
    );
    const sidebar = container.querySelector("aside") as HTMLElement;
    expect(sidebar.dataset.state).toBe("open");
    expect(sidebar.style.getPropertyValue("--sidebar-width")).toBe("300px");
    // biome-ignore lint/suspicious/noDocumentCookie: the cookie under test.
    document.cookie = `${name}=; path=/; max-age=0`;
  });
});

import { LayoutProvider, ThemeProvider, ToastProvider } from "@once-ui-system/core";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { reorderAppNav, setAppNavTabs, showAppNavRow } from "../app/navLayout.js";
import {
  type AppManifest,
  type AppNavLayout,
  AppShell,
  appNavCookieName,
  arrangeAppNav,
  checkAppManifest,
  parseAppNavLayout,
  resolveAppNav,
  serializeAppNavLayout,
} from "../index.js";

const row = (id: string, more?: boolean, can?: string) => ({
  id,
  label: id.toUpperCase(),
  icon: "home",
  href: id === "home" ? "/" : `/${id}`,
  ...(more ? { more } : {}),
  ...(can ? { can } : {}),
});

const make = (customize = true): AppManifest => ({
  version: 1,
  app: { name: "Fjell Café", home: "/" },
  nav: {
    rail: "full",
    customize,
    sections: [
      {
        id: "top",
        items: [row("home"), row("a"), row("b"), row("c", true), row("d", false, "d")],
      },
      { id: "settings", label: "Settings", items: [row("x"), row("y", true)] },
    ],
  },
  phone: { tabBar: ["home", "a", "d"], more: true },
});

const arrange = (
  layout: AppNavLayout = {},
  { pathname = "/", caps = ["d"], manifest = make() } = {},
) =>
  arrangeAppNav(
    manifest,
    resolveAppNav(manifest, { pathname, can: (c) => caps.includes(c) }),
    layout,
  );
const rail = (nav: ReturnType<typeof arrange>) =>
  nav.sections.map((s) => s.items.map((i) => i.id).join(" "));
const ids = (items: { id: string }[]) => items.map((i) => i.id).join(" ");

describe("arrangeAppNav", () => {
  it("starts `more` rows under one More, in the first section that has any", () => {
    const nav = arrange();
    expect(rail(nav)).toEqual(["home a b d", "x"]);
    expect(ids(nav.more)).toBe("c y");
    expect(nav.sections.map((s) => s.hasMore)).toEqual([true, false]);
  });

  it("applies a person's order, hidden and shown rows", () => {
    const nav = arrange({ order: ["home", "b", "a", "c", "d"], hidden: ["a"], shown: ["c"] });
    expect(rail(nav)).toEqual(["home b c d", "x"]);
    expect(ids(nav.more)).toBe("a y");
  });

  it("puts a row the person never placed after the row before it in app.json", () => {
    expect(rail(arrange({ order: ["home", "d", "a"], shown: ["c"] }))[0]).toBe("home d a b c");
  });

  it("keeps home first and shown whatever the cookie says", () => {
    expect(rail(arrange({ order: ["a", "home", "b"], hidden: ["home"] }))[0]).toBe("home a b d");
  });

  it("shows the page they are on in the rail, and not under More", () => {
    const nav = arrange({}, { pathname: "/c/1" });
    expect(rail(nav)[0]).toBe("home a b d c");
    expect(ids(nav.more)).toBe("y");
  });

  it("never brings back a row they may not see", () => {
    const nav = arrange({ shown: ["d"], tabs: ["d", "b"] }, { caps: [] });
    expect(rail(nav)[0]).toBe("home a b");
    expect(ids(nav.tabs)).toBe("b");
  });

  it("ignores a saved layout when the app does not allow one", () => {
    const nav = arrange({ hidden: ["a"], tabs: ["b"] }, { manifest: make(false) });
    expect(rail(nav)[0]).toBe("home a b d");
    expect(ids(nav.tabs)).toBe("home a d");
  });
});

describe("changing the layout", () => {
  const manifest = make();

  it("keeps the place of a row this workspace does not show", () => {
    // `d` is hidden here: reordering the rest leaves it last.
    const layout = reorderAppNav(manifest, {}, ["home", "c", "b", "a"]);
    expect(layout.order).toEqual(["home", "c", "b", "a", "d"]);
    expect(rail(arrange({ ...layout, shown: ["c"] }))[0]).toBe("home c b a d");
  });

  it("forgets an order that is the app's own again, and keeps other sections'", () => {
    const both = reorderAppNav(manifest, reorderAppNav(manifest, {}, ["y", "x"]), [
      "home",
      "b",
      "a",
      "c",
      "d",
    ]);
    expect(both.order).toEqual(["y", "x", "home", "b", "a", "c", "d"]);
    expect(reorderAppNav(manifest, both, ["home", "a", "b", "c", "d"]).order).toEqual(["y", "x"]);
  });

  it("only keeps what differs from the app's own list", () => {
    expect(showAppNavRow(manifest, {}, "a", false)).toEqual({ hidden: ["a"], shown: [] });
    expect(showAppNavRow(manifest, { hidden: ["a"] }, "a", true)).toEqual({
      hidden: [],
      shown: [],
    });
    expect(showAppNavRow(manifest, {}, "c", true)).toEqual({ hidden: [], shown: ["c"] });
    expect(showAppNavRow(manifest, {}, "home", false)).toEqual({});
  });

  it("keeps a tab this workspace does not have", () => {
    const seen = ["home", "a", "b", "c", "x", "y"];
    expect(setAppNavTabs(manifest, {}, ["a", "home", "b"], seen).tabs).toEqual([
      "a",
      "home",
      "d",
      "b",
    ]);
    expect(
      setAppNavTabs(manifest, { tabs: ["a", "home"] }, ["home", "a", "d"], [...seen, "d"]).tabs,
    ).toEqual([]);
  });
});

describe("the cookie", () => {
  it("survives the round trip, decoded by the framework or not", () => {
    const layout = { order: ["b", "a"], hidden: ["x"] };
    const value = serializeAppNavLayout({ ...layout, shown: [] });
    expect(parseAppNavLayout(value)).toEqual(layout);
    expect(parseAppNavLayout(decodeURIComponent(value))).toEqual(layout);
    expect(serializeAppNavLayout({ order: [] })).toBe("");
    expect(appNavCookieName(make())).toBe("once-ui-nav-fjell-caf");
  });

  it("reads anything broken as no changes", () => {
    for (const bad of [undefined, "", "%", "{", "null", "[]", '{"order":"a","tabs":[1]}'])
      expect(parseAppNavLayout(bad)).toEqual({});
  });
});

describe("checkAppManifest", () => {
  it("takes customize and more, and refuses other values", () => {
    expect(checkAppManifest(make()).errors).toEqual([]);
    const m = make() as unknown as {
      nav: { customize: unknown; sections: { items: { more?: unknown }[] }[] };
    };
    m.nav.customize = "yes";
    m.nav.sections[0].items[1].more = "yes";
    m.nav.sections[0].items[0].more = true;
    const result = checkAppManifest(m);
    expect(result.errors.map((e) => e.path)).toEqual([
      "nav.sections[0].items[1].more",
      "nav.customize",
    ]);
    expect(result.warnings.map((w) => w.code)).toContain("more");
  });
});

describe("AppShell", () => {
  afterEach(() => {
    // biome-ignore lint/suspicious/noDocumentCookie: clearing what the shell wrote
    document.cookie = `${appNavCookieName(make())}=; max-age=0; path=/`;
  });

  const shell = (manifest = make(), savedNav?: AppNavLayout) =>
    render(
      <LayoutProvider>
        <ThemeProvider>
          <ToastProvider>
            <AppShell manifest={manifest} pathname="/" savedNav={savedNav}>
              page
            </AppShell>
          </ToastProvider>
        </ThemeProvider>
      </LayoutProvider>,
    );
  const nav = () => screen.getAllByRole("navigation", { name: "Main" })[0];
  const links = () =>
    within(nav())
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));

  it("draws the saved layout on the first paint", () => {
    shell(make(), { order: ["home", "b", "a", "c", "d"], hidden: ["d"] });
    expect(links().slice(0, 3)).toEqual(["/", "/b", "/a"]);
  });

  it("moves a row under More from the right-click menu, and remembers it", async () => {
    shell();
    fireEvent.contextMenu(within(nav()).getByRole("link", { name: "A" }));
    fireEvent.click(await screen.findByText("Move to More"));
    expect(document.cookie).toContain(encodeURIComponent('{"hidden":["a"]}'));
    expect(links()).not.toContain("/a");
  });

  it("leaves a ⌘-click on a row to the browser", () => {
    shell();
    const link = within(nav()).getByRole("link", { name: "A" });
    fireEvent.click(link, { metaKey: true });
    expect(screen.queryByText("Move to More")).toBeNull();
  });

  it("offers no menu and no editor without nav.customize, but still a More", () => {
    shell(make(false));
    fireEvent.contextMenu(within(nav()).getByRole("link", { name: "A" }));
    expect(screen.queryByText("Customize sidebar")).toBeNull();
    expect(within(nav()).getByText("More")).toBeTruthy();
  });

  it("opens the editor, switches a row off and resets", async () => {
    shell();
    fireEvent.contextMenu(within(nav()).getByRole("link", { name: "A" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Customize sidebar" }));
    const dialog = await screen.findByRole("dialog");
    const reset = within(dialog).getByRole("button", { name: "Reset to default" });
    expect(reset.hasAttribute("disabled")).toBe(true);
    fireEvent.click(within(dialog).getByRole("switch", { name: "B" }));
    expect(document.cookie).toContain(encodeURIComponent('{"hidden":["b"]}'));
    await act(async () => fireEvent.click(reset));
    expect(document.cookie).not.toContain("once-ui-nav");
  });

  it("opens the editor from the sidebar's own last row", async () => {
    shell();
    fireEvent.click(within(nav()).getByRole("button", { name: "Customize sidebar" }));
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it("puts a page in the phone slot that is picked, empty slots first", async () => {
    shell(make(), { tabs: ["home", "a", "b"] });
    fireEvent.click(within(nav()).getByRole("button", { name: "Customize sidebar" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("tab", { name: "Phone tabs" }));
    const button = (name: string) => within(dialog).getByRole("button", { name });
    expect(button("Pick a page").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button("C"));
    expect(document.cookie).toContain(encodeURIComponent('"tabs":["home","a","b","c"]'));
    fireEvent.click(button("A"));
    expect(within(dialog).getByText("Swap A with")).toBeTruthy();
    fireEvent.click(button("X"));
    expect(document.cookie).toContain(encodeURIComponent('"tabs":["home","x","b","c"]'));
    expect(button("X").getAttribute("aria-pressed")).toBe("true");
    expect(within(dialog).getByText("Swap X with")).toBeTruthy();
  });
});

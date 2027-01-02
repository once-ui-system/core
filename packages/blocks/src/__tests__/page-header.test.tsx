import { LayoutProvider, ThemeProvider, ToastProvider } from "@once-ui-system/core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  type AppManifest,
  AppPageActions,
  AppPageHeader,
  AppShell,
  appExampleManifest,
  checkAppManifest,
} from "../index.js";

const manifest = (change?: (m: AppManifest) => void): AppManifest => {
  const m: AppManifest = JSON.parse(JSON.stringify(appExampleManifest));
  change?.(m);
  return m;
};
const withTabs = manifest((m) => {
  const item = m.nav.sections[1].items[0];
  item.info = "What people read.";
  item.tabs = [
    { id: "sites-all", label: "All", href: item.href },
    { id: "sites-domains", label: "Domains", href: `${item.href}/domains` },
    { id: "sites-hidden", label: "Secret", href: `${item.href}/secret`, can: "nobody" },
  ];
});

type Look = ComponentProps<typeof AppShell>["pageHeader"];
const tree = (m: AppManifest, pathname: string, children: ReactNode, pageHeader?: Look) => (
  <LayoutProvider>
    <ThemeProvider>
      <ToastProvider>
        <AppShell
          manifest={m}
          pathname={pathname}
          pageHeader={pageHeader}
          adapters={{
            workspaces: { items: [], current: "fjell", onChange: () => {} },
            can: (c) => c !== "nobody",
          }}
        >
          {children}
        </AppShell>
      </ToastProvider>
    </ThemeProvider>
  </LayoutProvider>
);
const shell = (...args: Parameters<typeof tree>) => render(tree(...args));
const main = () => within(screen.getByRole("main"));

describe("the shell's page header", () => {
  it("stays away until the app asks for it", () => {
    shell(manifest(), "/fjell/sites", <p>Page</p>);
    expect(main().queryByRole("heading")).toBeNull();
  });

  it("names every page from the nav with header: true", () => {
    shell(
      manifest((m) => {
        m.header = true;
      }),
      "/fjell/sites",
      <p>Page</p>,
    );
    expect(main().getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("draws an entry's tabs, picks the current one by path and hides what the person may not see", () => {
    shell(withTabs, "/fjell/sites/domains", <p>Page</p>);
    expect(main().getByRole("link", { name: "Domains" }).getAttribute("aria-current")).toBe("page");
    expect(main().queryByRole("link", { name: "Secret" })).toBeNull();
    expect(main().getByRole("button", { name: "What people read." })).toBeTruthy();
  });

  it("leaves the h1 to a page under a tab", () => {
    shell(withTabs, "/fjell/sites/domains/fjell.example", <h1>fjell.example</h1>);
    expect(main().getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(main().getByRole("link", { name: "Domains" }).getAttribute("aria-current")).toBe("page");
  });

  it("lets a page fill it, once, and gives it back when the page leaves", () => {
    const page = (
      <AppPageHeader
        title="Fjell"
        subtitle="Halden & Co"
        tabs={[]}
        actions={<a href="/x">New</a>}
      />
    );
    const view = shell(withTabs, "/fjell/sites", page);
    expect(main().getByRole("heading", { level: 1 }).textContent).toBe("Fjell");
    expect(main().queryByRole("link", { name: "Domains" })).toBeNull();
    expect(main().getByRole("link", { name: "New" })).toBeTruthy();
    view.unmount();
    shell(withTabs, "/fjell/sites", <p>Page</p>);
    expect(main().getByRole("link", { name: "Domains" })).toBeTruthy();
  });

  it("adds a page's actions to the section's header, and shows them in place without one", () => {
    const actions = (
      <AppPageActions>
        <a href="/new">New</a>
      </AppPageActions>
    );
    const first = shell(withTabs, "/fjell/sites", actions);
    expect(main().getAllByRole("link", { name: "New" })).toHaveLength(1);
    first.unmount();
    shell(manifest(), "/fjell/sites", actions);
    expect(main().getAllByRole("link", { name: "New" })).toHaveLength(1);
  });

  it("takes the current tab from the page for ?tab= views", () => {
    shell(
      manifest(),
      "/fjell/sites/1",
      <AppPageHeader
        title="Fjell"
        value="/fjell/sites/1?tab=files"
        tabs={[
          { href: "/fjell/sites/1", label: "Overview" },
          { href: "/fjell/sites/1?tab=files", label: "Files" },
        ]}
      />,
    );
    expect(main().getByRole("link", { name: "Files" }).getAttribute("aria-current")).toBe("page");
    expect(main().getByRole("heading", { level: 1 }).textContent).toBe("Fjell");
  });

  it("gives every header the app's look, which a page can change", () => {
    const look = { titleClassName: "app-serif" };
    const first = shell(withTabs, "/fjell/sites", <p>Page</p>, look);
    expect(main().getByRole("heading", { level: 1 }).innerHTML).toContain("app-serif");
    first.unmount();
    const second = shell(withTabs, "/fjell/sites", <AppPageHeader title="Fjell" />, look);
    expect(main().getByRole("heading", { level: 1 }).innerHTML).toContain("app-serif");
    second.unmount();
    shell(withTabs, "/fjell/sites", <AppPageHeader title="Fjell" titleClassName="own" />, look);
    expect(main().getByRole("heading", { level: 1 }).innerHTML).not.toContain("app-serif");
  });

  it("hands a tab's click to the page and shows it is rendering", () => {
    const onTabSelect = vi.fn((_tab, event) => event.preventDefault());
    const tabs = [
      { href: "/fjell/sites/1", label: "Overview" },
      { href: "/fjell/sites/1?tab=files", label: "Files" },
    ];
    shell(
      manifest(),
      "/fjell/sites/1",
      <AppPageHeader
        title="Fjell"
        value={tabs[0].href}
        tabs={tabs}
        onTabSelect={onTabSelect}
        pending
      />,
    );
    fireEvent.click(main().getByRole("link", { name: "Files" }));
    expect(onTabSelect.mock.calls[0][0]).toMatchObject(tabs[1]);
    expect(main().getByRole("navigation", { name: "Fjell" }).getAttribute("aria-busy")).toBe(
      "true",
    );
  });

  it("marks the server's HTML, so the bar keeps the header's height free", () => {
    const html = renderToString(
      tree(
        manifest(),
        "/fjell/sites/1",
        <AppPageHeader
          title="Fjell"
          tabs={[
            { href: "/a", label: "A" },
            { href: "/b", label: "B" },
          ]}
        />,
      ),
    );
    expect(html).toContain('data-page-header="tabs"');
    shell(manifest(), "/fjell/sites/1", <AppPageHeader title="Fjell" />);
    expect(document.querySelector("[data-page-header]")).toBeNull();
  });

  it("draws in place outside a shell", () => {
    render(
      <LayoutProvider>
        <ThemeProvider>
          <ToastProvider>
            <AppPageHeader title="Fjell" actions={<a href="/x">New</a>} />
          </ToastProvider>
        </ThemeProvider>
      </LayoutProvider>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Fjell");
  });
});

describe("checkAppManifest on the header", () => {
  it("accepts tabs and info, and refuses a header that is not a boolean or a repeated tab id", () => {
    expect(checkAppManifest(withTabs).errors).toEqual([]);
    const bad = manifest((m) => {
      m.header = "yes" as never;
      m.nav.sections[1].items[0].tabs = [{ id: "home", label: "Home", href: "/x" }];
    });
    expect(checkAppManifest(bad).errors.map((e) => e.code)).toEqual(
      expect.arrayContaining(["type", "duplicate-id"]),
    );
  });
});

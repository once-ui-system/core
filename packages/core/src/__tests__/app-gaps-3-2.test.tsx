import { act, fireEvent, render, screen } from "@testing-library/react";
import type React from "react";
import { describe, expect, it } from "vitest";
import { PageTabs } from "../components/PageTabs";
import { StatTile, StatTiles } from "../components/StatTile";
import { TabBar, TabBarItem, TabBarMore } from "../components/TabBar";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { BreakdownList } from "../modules/data/BreakdownList";
import { DivergingBars } from "../modules/data/DivergingBars";
import { Heatmap } from "../modules/data/Heatmap";
import { Treemap } from "../modules/data/Treemap";
import { createLayoutMetadata, Meta } from "../modules/seo/Meta";
import { expectNoAxeViolations } from "../test/axe";

/**
 * 3.2's app gaps (the 3.1 adoption audit): what the apps kept building on
 * their own. Route tabs, the TabBar's More sheet, a dense StatTile strip, a
 * breakdown list, extra hover-card lines on the magnitude charts, and
 * metadata that is safe in a layout.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

// The links would navigate jsdom; a click handler that prevents it stands in
// for the app's router.
const stay = (_tab: unknown, event: React.MouseEvent) => event.preventDefault();

describe("PageTabs", () => {
  const tabs = [
    { href: "/p/contracts", label: "Contracts" },
    { href: "/p/payments", label: "Payments", badge: 3 },
    { href: "/p/files", label: "Files" },
  ];

  it("is a nav of links with the current page marked", async () => {
    const { container } = render(
      <PageTabs aria-label="Project views" tabs={tabs} value="/p/payments" />,
      { wrapper },
    );
    expect(screen.getByRole("navigation", { name: "Project views" })).toBeTruthy();
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(tabs.map((tab) => tab.href));
    expect(links[1].getAttribute("aria-current")).toBe("page");
    expect(links[0].getAttribute("aria-current")).toBeNull();
    expect(screen.getByText("3")).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it("selects the clicked tab at once and hands back to the URL when it moves", () => {
    const { rerender } = render(
      <PageTabs aria-label="Views" tabs={tabs} value="/p/contracts" onSelect={stay} />,
      { wrapper },
    );
    const files = screen.getByRole("link", { name: "Files" });
    fireEvent.click(files);
    // Selected but not yet the page: the server is still rendering it.
    expect(files.getAttribute("data-pending")).toBe("true");
    expect(screen.getByRole("navigation").getAttribute("aria-busy")).toBe("true");
    rerender(<PageTabs aria-label="Views" tabs={tabs} value="/p/files" onSelect={stay} />);
    expect(files.getAttribute("aria-current")).toBe("page");
    expect(files.getAttribute("data-pending")).toBeNull();
    expect(screen.getByRole("navigation").getAttribute("aria-busy")).toBeNull();
  });

  it("gives the selection back when a pending navigation ends without moving", () => {
    const { rerender } = render(
      <PageTabs aria-label="Views" tabs={tabs} value="/p/contracts" onSelect={stay} pending />,
      { wrapper },
    );
    fireEvent.click(screen.getByRole("link", { name: "Files" }));
    rerender(
      <PageTabs
        aria-label="Views"
        tabs={tabs}
        value="/p/contracts"
        onSelect={stay}
        pending={false}
      />,
    );
    expect(screen.getByRole("link", { name: "Contracts" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("matches `value` against a tab's own value", () => {
    render(
      <PageTabs
        aria-label="Views"
        look="segmented"
        tabs={[
          { href: "?tab=a", value: "a", label: "A" },
          { href: "?tab=b", value: "b", label: "B" },
        ]}
        value="b"
      />,
      { wrapper },
    );
    expect(screen.getByRole("link", { name: "B" }).getAttribute("aria-current")).toBe("page");
  });
});

describe("TabBarMore", () => {
  const places = [
    { href: "/clients", icon: "person" as const, label: "Clients" },
    { href: "/settings", icon: "settings" as const, label: "Settings", badge: 2 },
  ];

  it("opens a page of tiles, two to a row, and closes it when a tile is tapped", () => {
    render(
      <TabBar aria-label="Product" showBelow={false} spacer={false}>
        <TabBarItem href="/" icon="home" label="Home" selected />
        <TabBarMore places={places} footer={<span>Account</span>} />
      </TabBar>,
      { wrapper },
    );
    const more = screen.getByRole("button", { name: /More/ });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(more);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain("Account");
    expect(dialog.querySelector("ul")?.className).toMatch(/grid-columns-2/);
    // The keyboard and a screen reader land on the page, not in its search field.
    expect(document.activeElement).toBe(dialog);
    const tile = screen.getByRole("link", { name: /Settings/ });
    expect(tile.getAttribute("href")).toBe("/settings");
    expect(tile.textContent).toContain("2 unread");
    act(() => {
      tile.addEventListener("click", (event) => event.preventDefault(), { once: true });
      fireEvent.click(tile);
    });
    expect(more.getAttribute("aria-expanded")).toBe("false");
  });

  it.each(["launcher", "sheet"] as const)("puts the header above the tiles (%s)", (look) => {
    render(
      <TabBar aria-label="Product" showBelow={false} spacer={false}>
        <TabBarMore places={places} look={look} header={<span>fjell.example</span>} />
      </TabBar>,
      { wrapper },
    );
    fireEvent.click(screen.getByRole("button", { name: /More/ }));
    const header = screen.getByText("fjell.example");
    const tile = screen.getByRole("link", { name: /Clients/ });
    expect(header.compareDocumentPosition(tile)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("is selected when the current page is one of its places", () => {
    render(
      <TabBar aria-label="Product" showBelow={false} spacer={false}>
        <TabBarMore places={[places[0], { ...places[1], selected: true }]} label="Menu" />
      </TabBar>,
      { wrapper },
    );
    expect(screen.getByRole("button", { name: /Menu/ }).getAttribute("data-selected")).toBe("true");
  });

  it("groups places under headings, ungrouped places first", () => {
    render(
      <TabBar aria-label="Product" showBelow={false} spacer={false}>
        <TabBarMore
          places={[
            { href: "/clients", icon: "person", label: "Clients", group: "Work" },
            { href: "/help", icon: "help", label: "Help" },
            { href: "/settings", icon: "settings", label: "Settings", group: "Admin" },
            { href: "/projects", icon: "grid", label: "Projects", group: "Work" },
          ]}
        />
      </TabBar>,
      { wrapper },
    );
    fireEvent.click(screen.getByRole("button", { name: /More/ }));
    const dialog = screen.getByRole("dialog");
    const headings = Array.from(dialog.querySelectorAll("h3")).map((h) => h.textContent);
    expect(headings).toEqual(["Work", "Admin"]);
    const lists = Array.from(dialog.querySelectorAll("ul")).map((ul) =>
      Array.from(ul.querySelectorAll("a")).map((a) => a.getAttribute("href")),
    );
    expect(lists).toEqual([["/help"], ["/clients", "/projects"], ["/settings"]]);
  });

  it("closes the page when another item of the bar is tapped", () => {
    render(
      <TabBar aria-label="Product" showBelow={false} spacer={false}>
        <TabBarItem href="/" icon="home" label="Home" />
        <TabBarMore places={places} />
      </TabBar>,
      { wrapper },
    );
    fireEvent.click(screen.getByRole("button", { name: /More/ }));
    const home = screen.getByRole("link", { name: "Home" });
    home.addEventListener("click", (event) => event.preventDefault(), { once: true });
    fireEvent.click(home);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps the bottom sheet with look=sheet, and with three or four columns", () => {
    for (const props of [{ look: "sheet" as const }, { columns: 3 as const }]) {
      const { unmount } = render(
        <TabBar aria-label="Product" showBelow={false} spacer={false}>
          <TabBarMore places={places} {...props} />
        </TabBar>,
        { wrapper },
      );
      fireEvent.click(screen.getByRole("button", { name: /More/ }));
      const dialog = screen.getByRole("dialog");
      expect(dialog.querySelector("ul")?.className).toMatch(/grid-columns-3/);
      expect(screen.queryByPlaceholderText("Search")).toBeNull();
      unmount();
    }
  });

  it("filters the tiles by search", () => {
    render(
      <TabBar aria-label="Product" showBelow={false} spacer={false}>
        <TabBarMore
          searchLabel="Find"
          places={[...places, { href: "/sites", icon: "grid", label: "Sites", hue: "orange" }]}
          footer={<span>Account</span>}
        />
      </TabBar>,
      { wrapper },
    );
    fireEvent.click(screen.getByRole("button", { name: /More/ }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.querySelectorAll("a")).toHaveLength(3);
    expect(dialog.innerHTML).toContain("--scheme-orange-600");
    fireEvent.change(screen.getByPlaceholderText("Find"), { target: { value: "set" } });
    expect(Array.from(dialog.querySelectorAll("a")).map((a) => a.getAttribute("href"))).toEqual([
      "/settings",
    ]);
    expect(dialog.textContent).not.toContain("Account");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /More/ }));
  });
});

describe("StatTile size s and StatTiles", () => {
  it("draws a dense tile", () => {
    render(<StatTile size="s" label="Visitors" value="1,204" />, { wrapper });
    expect(screen.getByText("1,204").className).toMatch(/font-heading font-strong font-l/);
  });

  it("drops to three across on a tablet and two on a phone", () => {
    const { container } = render(
      <StatTiles>
        <StatTile label="A" value="1" />
        <StatTile label="B" value="2" />
        <StatTile label="C" value="3" />
        <StatTile label="D" value="4" />
      </StatTiles>,
      { wrapper },
    );
    const grid = container.firstElementChild as HTMLElement;
    expect(grid.className).toMatch(/grid-columns-4/);
    expect(grid.className).toMatch(/m-grid-columns-3/);
    expect(grid.className).toMatch(/s-grid-columns-2/);
  });
});

describe("BreakdownList", () => {
  const data = [
    { label: "/pricing", value: 20 },
    { label: "/", value: 60 },
    { label: "/docs", value: 15 },
    { label: "/blog", value: 5 },
  ];

  it("ranks the rows and writes every amount", async () => {
    const { container } = render(
      <BreakdownList title="Top pages" data={data} headings={["Page", "Visitors"]} showShare />,
      { wrapper },
    );
    const rows = Array.from(container.querySelectorAll("li")).map((li) => li.textContent);
    expect(rows[0]).toContain("/");
    expect(rows[0]).toContain("60");
    expect(rows[0]).toContain("60%");
    expect(rows[1]).toContain("/pricing");
    await expectNoAxeViolations(container);
  });

  it("folds the rest into Other, and links rows", () => {
    render(<BreakdownList data={data} limit={2} href={(row) => `/stats?page=${row.label}`} />, {
      wrapper,
    });
    expect(screen.getByText("Other").closest("li")?.textContent).toContain("20");
    const links = screen.getAllByRole("link");
    // The folded row names no single page, so it is no link.
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute("href")).toBe("/stats?page=/");
  });

  it("says when there is nothing", () => {
    render(<BreakdownList data={[]} emptyState="No visits yet" />, { wrapper });
    expect(screen.getByText("No visits yet")).toBeTruthy();
  });
});

describe("hover card details", () => {
  it("adds the row's own lines to Treemap, DivergingBars and Heatmap marks", () => {
    render(
      <>
        <Treemap
          data={[{ label: "ACME", value: 10, shares: 12 }]}
          details={(row) => [`${row.shares} shares`]}
        />
        <DivergingBars
          data={[{ label: "Fjell", value: 4, fees: "2.40" }]}
          details={(row) => [`Fees ${row.fees}`]}
        />
        <Heatmap
          data={[{ label: "2026", Jan: 3, JanCount: 2 }]}
          columns={["Jan"]}
          details={(row, column) => [`${row[`${String(column)}Count` as "JanCount"]} invoices`]}
        />
      </>,
      { wrapper },
    );
    expect(screen.getByRole("button", { name: /ACME: .*12 shares/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Fjell: .*Fees 2\.40/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /2026 Jan: .*2 invoices/ })).toBeTruthy();
  });
});

describe("Meta.layout", () => {
  it("sets the site's metadata with no canonical and no og:url", () => {
    const meta = Meta.layout({ title: "Fjell", description: "Gear", baseURL: "fjell.app" });
    expect(Meta.layout).toBe(createLayoutMetadata);
    expect(meta.metadataBase.href).toBe("https://fjell.app/");
    expect(meta.alternates).toBeUndefined();
    expect(meta.openGraph.url).toBeUndefined();
    expect(meta.openGraph.title).toBe("Fjell");
  });
});

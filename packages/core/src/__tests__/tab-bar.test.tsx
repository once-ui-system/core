import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Nav } from "../components/Nav";
import { NavItem } from "../components/NavItem";
import { Sidebar, SidebarContent, SidebarProvider } from "../components/Sidebar";
import { TabBar, TabBarItem, TabBarSidebarTrigger } from "../components/TabBar";
import styles from "../components/TabBar.module.scss";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const bar = (more?: React.ReactNode) => (
  <TabBar aria-label="Product">
    <TabBarItem href="/" icon="home" label="Overview" selected />
    <TabBarItem href="/clients" icon="people" label="Clients" badge={12} />
    <TabBarItem href="/inbox" icon="inbox" label="Inbox" badge />
    {more}
  </TabBar>
);

describe("TabBar", () => {
  it("is a named navigation whose current item is the page", () => {
    render(bar(), { wrapper: wrap });
    const nav = screen.getByRole("navigation", { name: "Product" });
    const overview = screen.getByRole("link", { name: "Overview" });
    expect(nav.contains(overview)).toBe(true);
    expect(overview.getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: /Clients/ }).getAttribute("aria-current")).toBeNull();
  });

  it("caps a count at 9+ and reads it as unread", () => {
    render(bar(), { wrapper: wrap });
    const clients = screen.getByRole("link", { name: /Clients/ });
    expect(clients.textContent).toContain("9+");
    expect(clients.textContent).toContain("12 unread");
  });

  it("leaves room for itself unless told not to", () => {
    const { container, rerender } = render(bar(), { wrapper: wrap });
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0);
    rerender(
      <TabBar aria-label="Product" spacer={false}>
        <TabBarItem href="/" icon="home" label="Overview" />
      </TabBar>,
    );
    expect(container.firstElementChild?.tagName).toBe("NAV");
  });

  it("has no axe violations", async () => {
    const { container } = render(bar(), { wrapper: wrap });
    await expectNoAxeViolations(container);
  });
});

describe("TabBarSidebarTrigger on a phone", () => {
  beforeEach(() => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("max-width"),
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );
  });

  it("opens the sidebar as a sheet from the bottom, and a link inside closes it", async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar aria-label="Workspace" mobileSide="bottom">
          <SidebarContent>
            <Nav aria-label="Everything">
              <NavItem icon="settings" label="Settings" href="/settings" />
            </Nav>
          </SidebarContent>
        </Sidebar>
        {bar(<TabBarSidebarTrigger />)}
      </SidebarProvider>,
      { wrapper: wrap },
    );
    const more = screen.getByRole("button", { name: "More" });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    await user.click(more);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    const dialog = await screen.findByRole("dialog");
    expect(dialog.getAttribute("data-side")).toBe("bottom");
    fireEvent.click(await screen.findByRole("link", { name: "Settings" }));
    expect(more.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("TabBar on a phone, native feel", () => {
  it("floats as a pill, the spacer making room for its inset", () => {
    render(
      <TabBar aria-label="Product" variant="floating">
        <TabBarItem href="/" icon="home" label="Overview" selected />
      </TabBar>,
      { wrapper: wrap },
    );
    expect(screen.getByRole("navigation")).toHaveClass(styles.floating);
    expect(document.querySelector(`.${styles.spacer}`)).toHaveClass(styles.floating);
  });

  it("shrinks a floating bar while the page scrolls down; scrolling up or a tap restores it", () => {
    render(
      <TabBar aria-label="Product" variant="floating" collapseOnScroll="shrink">
        <TabBarItem href="/" icon="home" label="Overview" selected />
      </TabBar>,
      { wrapper: wrap },
    );
    const nav = screen.getByRole("navigation");
    const scrollTo = (y: number) =>
      act(() => {
        Object.defineProperty(window, "scrollY", { configurable: true, value: y });
        window.dispatchEvent(new Event("scroll"));
      });
    scrollTo(400);
    expect(nav).toHaveAttribute("data-shrunk");
    expect(nav).not.toHaveAttribute("data-hidden");
    scrollTo(380);
    expect(nav).not.toHaveAttribute("data-shrunk");
    scrollTo(800);
    expect(nav).toHaveAttribute("data-shrunk");
    fireEvent.pointerDown(nav);
    expect(nav).not.toHaveAttribute("data-shrunk");
    scrollTo(0);
  });

  it("follows a page that scrolls in its own box, as an app shell's main does, and not a small one", () => {
    render(
      <>
        <main data-testid="main" />
        <ul data-testid="carousel" />
        <TabBar aria-label="Product" variant="floating" collapseOnScroll="shrink">
          <TabBarItem href="/" icon="home" label="Overview" selected />
        </TabBar>
      </>,
      { wrapper: wrap },
    );
    const nav = screen.getByRole("navigation");
    const main = screen.getByTestId("main");
    const carousel = screen.getByTestId("carousel");
    Object.defineProperty(main, "clientHeight", { configurable: true, value: window.innerHeight });
    Object.defineProperty(carousel, "clientHeight", { configurable: true, value: 120 });
    const scrollBox = (box: HTMLElement, y: number) =>
      act(() => {
        Object.defineProperty(box, "scrollTop", { configurable: true, value: y });
        box.dispatchEvent(new Event("scroll"));
      });
    scrollBox(carousel, 0);
    scrollBox(carousel, 400);
    expect(nav).not.toHaveAttribute("data-shrunk");
    scrollBox(main, 0);
    scrollBox(main, 400);
    expect(nav).toHaveAttribute("data-shrunk");
    scrollBox(main, 380);
    expect(nav).not.toHaveAttribute("data-shrunk");
  });

  it("hides a docked bar when asked to shrink", () => {
    render(
      <TabBar aria-label="Product" collapseOnScroll="shrink">
        <TabBarItem href="/" icon="home" label="Overview" selected />
      </TabBar>,
      { wrapper: wrap },
    );
    act(() => {
      Object.defineProperty(window, "scrollY", { configurable: true, value: 400 });
      window.dispatchEvent(new Event("scroll"));
    });
    expect(screen.getByRole("navigation")).toHaveAttribute("data-hidden");
    act(() => {
      Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
      window.dispatchEvent(new Event("scroll"));
    });
  });

  it("slides away while the page scrolls down and comes back on the way up", () => {
    render(
      <TabBar aria-label="Product" hideOnScroll>
        <TabBarItem href="/" icon="home" label="Overview" selected />
      </TabBar>,
      { wrapper: wrap },
    );
    const nav = screen.getByRole("navigation");
    const scrollTo = (y: number) =>
      act(() => {
        Object.defineProperty(window, "scrollY", { configurable: true, value: y });
        window.dispatchEvent(new Event("scroll"));
      });
    scrollTo(400);
    expect(nav).toHaveAttribute("data-hidden");
    scrollTo(380);
    expect(nav).not.toHaveAttribute("data-hidden");
    scrollTo(0);
  });

  it("ticks when the place changes, not on the current one", async () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      writable: true,
      value: vibrate,
    });
    render(
      <TabBar aria-label="Product">
        <TabBarItem icon="home" label="Overview" selected onClick={() => {}} />
        <TabBarItem icon="people" label="Clients" onClick={() => {}} />
      </TabBar>,
      { wrapper: wrap },
    );
    fireEvent.click(screen.getByRole("button", { name: "Overview" }));
    expect(vibrate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Clients" }));
    expect(vibrate).toHaveBeenCalledTimes(1);
    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      writable: true,
      value: undefined,
    });
  });

  it("slides one pill to the selected item, the items drawing no tile of their own", () => {
    const bar = (selected: number) => (
      <TabBar aria-label="Product">
        <TabBarItem icon="home" label="Overview" selected={selected === 0} onClick={() => {}} />
        <TabBarItem icon="people" label="Clients" selected={selected === 1} onClick={() => {}} />
      </TabBar>
    );
    const { rerender } = render(bar(0), { wrapper: wrap });
    const nav = screen.getByRole("navigation", { name: "Product" });
    const pill = nav.querySelector(`.${styles.pill}`) as HTMLElement;
    expect(pill).toHaveAttribute("aria-hidden", "true");
    expect(nav).toHaveAttribute("data-pill");
    expect(pill.style.opacity).toBe("1");
    const clients = screen.getByRole("button", { name: "Clients" });
    Object.defineProperty(clients, "offsetLeft", { configurable: true, value: 120 });
    Object.defineProperty(clients, "offsetWidth", { configurable: true, value: 100 });
    rerender(bar(1));
    expect(pill.style.transform).toBe("translate(120px, 0px)");
    expect(pill.style.width).toBe("100px");
    rerender(bar(-1));
    expect(pill.style.opacity).toBe("0");
  });
});

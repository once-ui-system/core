import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Nav } from "../components/Nav";
import { NavGroup } from "../components/NavGroup";
import { NavItem } from "../components/NavItem";
import { LayoutProvider } from "../contexts/LayoutProvider";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const sidebar = (
  navProps: Partial<React.ComponentProps<typeof Nav>> = {},
  groupProps: Partial<React.ComponentProps<typeof NavGroup>> = {},
) => (
  <Nav aria-label="Platform" density="compact" {...navProps}>
    <NavItem icon="home" label="Agents" />
    <NavGroup icon="sparkle" label="Audio" defaultOpen {...groupProps}>
      <NavItem label="Live" href="/audio/live" />
      <NavItem label="Voices" href="/audio/voices" />
    </NavGroup>
  </Nav>
);

/** Flyout groups: one flat row with a chevron, its rows in a menu beside it. */
describe("NavGroup flyout", () => {
  it("keeps the rows out of the list until the menu opens on click", async () => {
    render(sidebar({ groups: "flyout" }), { wrapper: wrap });
    expect(screen.queryByText("Live")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Audio" }));
    expect(await screen.findByText("Live")).toBeDefined();
    expect(screen.getByText("Voices")).toBeDefined();
  });

  it("lets a group's own display win over the Nav's", () => {
    render(sidebar({ groups: "flyout" }, { display: "accordion" }), { wrapper: wrap });
    expect(screen.getByText("Live")).toBeDefined();
  });

  it("stays an accordion by default", () => {
    render(sidebar(), { wrapper: wrap });
    expect(screen.getByText("Live")).toBeDefined();
  });

  it("can open a single group as a flyout", async () => {
    render(sidebar({}, { display: "flyout" }), { wrapper: wrap });
    expect(screen.queryByText("Live")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Audio" }));
    expect(await screen.findByText("Live")).toBeDefined();
  });

  it("closes when a row is picked, and not when a row opens more", async () => {
    const onClick = vi.fn();
    render(
      <Nav aria-label="Platform" groups="flyout">
        <NavGroup icon="sparkle" label="Audio">
          <NavGroup label="Library" display="accordion">
            <NavItem label="Drums" href="/audio/drums" />
          </NavGroup>
          <NavItem label="Customize" onClick={onClick} />
        </NavGroup>
      </Nav>,
      { wrapper: wrap },
    );
    const trigger = screen.getByRole("button", { name: "Audio" });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByText("Library"));
    expect(screen.getByText("Customize")).toBeDefined();
    await userEvent.click(screen.getByText("Customize"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Customize")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

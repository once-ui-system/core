import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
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
});

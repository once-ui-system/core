import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { describe, expect, it } from "vitest";
import { Button } from "../components/Button";
import { Dropdown } from "../components/Dropdown";
import { LayoutProvider } from "../contexts/LayoutProvider";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

describe("Dropdown in a StyleScope", () => {
  it("carries the scope's look onto the panel it portals to the body", async () => {
    const user = userEvent.setup();
    render(
      <div data-style-scope="remote" data-theme="dark" data-border="rounded">
        <Dropdown trigger={<Button label="Speed" />}>
          <p>Panel</p>
        </Dropdown>
      </div>,
      { wrapper },
    );
    await user.click(screen.getByRole("button", { name: "Speed" }));
    const portal = (await screen.findByText("Panel")).closest(".dropdown-portal");
    expect(portal).toHaveAttribute("data-style-scope", "remote");
    expect(portal).toHaveAttribute("data-theme", "dark");
    expect(portal).toHaveAttribute("data-border", "rounded");
  });

  it("adds nothing outside a scope", async () => {
    const user = userEvent.setup();
    render(
      <Dropdown trigger={<Button label="Speed" />}>
        <p>Panel</p>
      </Dropdown>,
      { wrapper },
    );
    await user.click(screen.getByRole("button", { name: "Speed" }));
    const portal = (await screen.findByText("Panel")).closest(".dropdown-portal");
    expect(portal).not.toHaveAttribute("data-style-scope");
    expect(portal).not.toHaveAttribute("data-border");
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { describe, expect, it } from "vitest";
import { Button } from "../components/Button";
import { Dialog } from "../components/Dialog";
import { Dropdown } from "../components/Dropdown";
import { Option } from "../components/Option";
import { Submenu } from "../components/Submenu";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { Kbar } from "../modules/navigation/Kbar";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const Scope = ({ children }: { children: React.ReactNode }) => (
  <div data-style-scope="remote" data-theme="dark" data-border="rounded" data-testid="scope">
    {children}
  </div>
);

/** The scope's attributes reach the element from its portal, not from its place in the tree. */
const expectScope = (node: HTMLElement) => {
  const holder = node.closest("[data-style-scope]");
  expect(holder).not.toBe(screen.getByTestId("scope"));
  expect(holder).toHaveAttribute("data-style-scope", "remote");
  expect(holder).toHaveAttribute("data-theme", "dark");
  expect(holder).toHaveAttribute("data-border", "rounded");
};

describe("panels drawn in the body keep the look of the StyleScope they open from", () => {
  it.each(["center", "sheet"] as const)("Dialog, %s", async (variant) => {
    render(
      <Scope>
        <Dialog open onClose={() => {}} title="Export" variant={variant}>
          Body
        </Dialog>
      </Scope>,
      { wrapper },
    );
    expectScope(await screen.findByRole("dialog"));
  });

  it("a Dialog opened from inside a Dialog", async () => {
    render(
      <Scope>
        <Dialog open onClose={() => {}} title="Outer">
          <Dialog open stack onClose={() => {}} title="Inner">
            Deep
          </Dialog>
        </Dialog>
      </Scope>,
      { wrapper },
    );
    expectScope(await screen.findByText("Deep"));
  });

  it("Submenu", async () => {
    const user = userEvent.setup();
    render(
      <Scope>
        <Dropdown trigger={<Button label="Menu" />}>
          <Submenu label="Move to">
            <Option value="a" label="Archive" />
          </Submenu>
        </Dropdown>
      </Scope>,
      { wrapper },
    );
    await user.click(screen.getByRole("button", { name: "Menu" }));
    await user.click(await screen.findByText("Move to"));
    const panel = (await screen.findByText("Archive")).closest<HTMLElement>("[data-submenu-panel]");
    expect(panel).toHaveAttribute("data-style-scope", "remote");
    expect(panel).toHaveAttribute("data-theme", "dark");
  });

  it("Kbar, without a trigger too", async () => {
    render(
      <Scope>
        <Kbar open items={[{ id: "a", name: "Go home", section: "Pages" }]} />
      </Scope>,
      { wrapper },
    );
    expectScope(await screen.findByText("Go home"));
  });

  it("adds nothing outside a scope, and a closed Dialog draws nothing", () => {
    const { container, rerender } = render(
      <Dialog open={false} onClose={() => {}} title="Export" />,
      { wrapper },
    );
    expect(container.querySelector("[data-dialog-anchor]")).toBeNull();
    rerender(<Dialog open onClose={() => {}} title="Export" />);
    expect(screen.getByRole("dialog").closest("[data-style-scope]")).toBeNull();
  });
});

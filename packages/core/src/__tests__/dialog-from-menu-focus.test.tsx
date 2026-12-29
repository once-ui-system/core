import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { describe, expect, it } from "vitest";
import { Button } from "../components/Button";
import { Column } from "../components/Column";
import { Dialog } from "../components/Dialog";
import { Drawer } from "../components/Drawer";
import { Dropdown } from "../components/Dropdown";
import { HoverCard } from "../components/HoverCard";
import { Option } from "../components/Option";
import { Submenu } from "../components/Submenu";
import { LayoutProvider } from "../contexts/LayoutProvider";

/** A page whose menu opens a dialog, as a table row's Rename does. */
function Page({ menu, drawer }: { menu: (open: () => void) => ReactNode; drawer?: boolean }) {
  const [open, setOpen] = useState(false);
  const Overlay = drawer ? Drawer : Dialog;
  return (
    <LayoutProvider>
      <Button>Before</Button>
      {menu(() => setOpen(true))}
      <Overlay open={open} onClose={() => setOpen(false)} title="Rename">
        <Button>Save</Button>
      </Overlay>
    </LayoutProvider>
  );
}

const dropdown = (open: () => void) => (
  <Dropdown trigger={<Button>Actions</Button>} onSelect={open}>
    <Column>
      <Option value="rename" label="Rename it" />
      <Submenu label="More">
        <Option value="deep" label="Deep" />
      </Submenu>
    </Column>
  </Dropdown>
);

const closeDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  await screen.findByRole("dialog");
  await waitFor(() =>
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true),
  );
  await user.keyboard("{Escape}");
};

/**
 * The item that opened the dialog is gone with its menu when the dialog
 * closes: focus used to land on the page's body.
 */
describe("a dialog opened from a menu gives focus back to the menu's trigger", () => {
  for (const drawer of [false, true]) {
    it(`from an option, ${drawer ? "drawer" : "dialog"}`, async () => {
      const user = userEvent.setup();
      render(<Page menu={dropdown} drawer={drawer} />);
      await user.click(screen.getByRole("button", { name: "Actions" }));
      await user.click(await screen.findByText("Rename it"));
      await closeDialog(user);
      await waitFor(() =>
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Actions" })),
      );
    });
  }

  it("from an option in a submenu", async () => {
    const user = userEvent.setup();
    render(<Page menu={dropdown} />);
    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(await screen.findByText("More"));
    await user.click(await screen.findByText("Deep"));
    await closeDialog(user);
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Actions" })),
    );
  });

  it("from a context menu, to the row it was opened on", async () => {
    const user = userEvent.setup();
    render(
      <Page
        menu={(open) => (
          <Dropdown openOn="contextmenu" trigger={<Button>Row</Button>} onSelect={open}>
            <Option value="rename" label="Rename it" />
          </Dropdown>
        )}
      />,
    );
    const row = screen.getByRole("button", { name: "Row" });
    act(() => row.focus());
    await user.pointer({ keys: "[MouseRight]", target: row });
    await user.click(await screen.findByText("Rename it"));
    await closeDialog(user);
    await waitFor(() => expect(document.activeElement).toBe(row));
  });

  it("from a button in a hover card", async () => {
    const user = userEvent.setup();
    render(
      <Page
        menu={(open) => (
          <HoverCard trigger={<Button>Person</Button>}>
            <Button onClick={open}>Message</Button>
          </HoverCard>
        )}
      />,
    );
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Person" }));
    const message = await screen.findByRole("button", { name: "Message" });
    act(() => message.focus());
    await user.keyboard("{Enter}");
    await closeDialog(user);
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Person" })),
    );
  });

  // Safari does not focus a button on click, so nothing had focus as the
  // dialog opened. A press that leaves focus alone stands in for it.
  it("from a button that a click did not focus", async () => {
    const user = userEvent.setup();
    render(<Page menu={(open) => <Button onClick={open}>Open</Button>} />);
    const button = screen.getByRole("button", { name: "Open" });
    button.addEventListener("mousedown", (event) => event.preventDefault());
    await user.click(button);
    await closeDialog(user);
    await waitFor(() => expect(document.activeElement).toBe(button));
  });
});

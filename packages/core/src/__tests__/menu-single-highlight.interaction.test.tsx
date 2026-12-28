import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/Button";
import { Column } from "../components/Column";
import { Combobox } from "../components/Combobox";
import { Dropdown } from "../components/Dropdown";
import { Input } from "../components/Input";
import { Option } from "../components/Option";
import { resetScrollLockState } from "../components/ScrollLock";
import { Submenu } from "../components/Submenu";
import { LayoutProvider } from "../contexts/LayoutProvider";

/**
 * A menu has one highlighted item, and mouse and keyboard share it: the keys go
 * on from what the mouse points at, and the mouse takes over when it moves.
 */
beforeEach(() => resetScrollLockState());

const labels = ["Income", "Cost", "Recurring", "Invoice", "Import"];
const options = labels.map((label) => (
  <Option key={label} value={label.toLowerCase()} label={label} disabled={label === "Cost"} />
));

let y = 0;
/** Moves the mouse onto an item, somewhere it was not before. */
const point = (el: Element) => {
  y += 1;
  fireEvent.pointerMove(el, { clientX: 5, clientY: y });
};
const nav = () =>
  Array.from(document.querySelectorAll("[data-hover-slide]")).map((l) =>
    l.getAttribute("data-nav"),
  );

describe("one highlight for mouse and keyboard", () => {
  const openMenu = async (onSelect?: (value: string) => void) => {
    const user = userEvent.setup();
    render(
      <LayoutProvider>
        <Dropdown trigger={<Button>New</Button>} onSelect={onSelect}>
          <Column padding="4">{options}</Column>
        </Dropdown>
      </LayoutProvider>,
    );
    await user.click(screen.getByRole("button", { name: "New" }));
    await waitFor(() => expect(screen.getByRole("option", { name: "Income" })).toHaveFocus());
    return user;
  };
  const option = (name: string) => screen.getByRole("option", { name });

  it("goes on with the arrow keys from the item the mouse points at", async () => {
    const user = await openMenu();
    point(option("Recurring"));
    expect(option("Recurring")).toHaveFocus();
    expect(nav()).toEqual(["pointer"]);

    await user.keyboard("{ArrowDown}");
    expect(option("Invoice")).toHaveFocus();
    expect(nav()).toEqual(["keys"]);
    const highlighted = screen
      .getAllByRole("option")
      .filter((el) => el.getAttribute("data-highlighted") === "true");
    expect(highlighted).toEqual([option("Invoice")]);
    // The hover highlight is gone.
    expect(document.querySelector("[data-hover-slide] > [data-visible]")).toBeNull();
  });

  it("picks the item the mouse points at on Enter", async () => {
    const onSelect = vi.fn();
    const user = await openMenu(onSelect);
    point(option("Invoice"));
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("invoice");
  });

  it("leaves the highlight to the keys while the mouse rests", async () => {
    const user = await openMenu();
    point(option("Recurring"));
    await user.keyboard("{ArrowDown}");
    fireEvent.pointerOver(option("Recurring"));
    fireEvent.mouseOver(option("Recurring"));
    fireEvent.pointerMove(option("Recurring"), { clientX: 5, clientY: y });
    expect(option("Invoice")).toHaveFocus();
    expect(nav()).toEqual(["keys"]);

    point(option("Recurring"));
    expect(option("Recurring")).toHaveFocus();
  });

  it("passes over a disabled item, and keeps the last one when the mouse leaves", async () => {
    await openMenu();
    point(option("Recurring"));
    point(option("Cost"));
    expect(option("Recurring")).toHaveFocus();
    fireEvent.pointerLeave(document.querySelector("[data-hover-slide]") as Element);
    expect(option("Recurring")).toHaveFocus();
    expect(nav()).toEqual(["rest"]);
  });

  it("leaves the caret in a menu's search field", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <LayoutProvider>
        <Dropdown trigger={<Button>Switch</Button>} onSelect={onSelect}>
          <Input id="q" aria-label="Search" />
          {options}
        </Dropdown>
      </LayoutProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Switch" }));
    const field = await screen.findByRole("textbox", { name: "Search" });
    await waitFor(() => expect(field).toHaveFocus());
    point(option("Invoice"));
    await user.keyboard("a b");
    expect(field).toHaveFocus();
    expect(field).toHaveValue("a b");
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("follows the mouse into a submenu and back", async () => {
    const user = userEvent.setup();
    render(
      <LayoutProvider>
        <Dropdown trigger={<Button>File</Button>}>
          <Option value="new" label="New" />
          <Submenu label="Share">
            <Option value="email" label="Email" />
            <Option value="link" label="Link" />
          </Submenu>
          <Option value="rename" label="Rename" />
        </Dropdown>
      </LayoutProvider>,
    );
    await user.click(screen.getByRole("button", { name: "File" }));
    const item = (name: string) => screen.getByRole("menuitem", { name });
    await waitFor(() => expect(item("New")).toHaveFocus());
    point(item("Share"));
    expect(item("Share")).toHaveFocus();
    await waitFor(() => expect(item("Email")).toBeInTheDocument());
    point(item("Email"));
    expect(item("Email")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Link")).toHaveFocus();
    point(item("Share"));
    expect(item("Share")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Rename")).toHaveFocus();
  });

  it("does the same in a right-click menu", async () => {
    const user = userEvent.setup();
    render(
      <LayoutProvider>
        <Dropdown openOn="contextmenu" trigger={<p>Region</p>}>
          <Option value="cut" label="Cut" />
          <Option value="copy" label="Copy" />
          <Option value="paste" label="Paste" />
        </Dropdown>
      </LayoutProvider>,
    );
    fireEvent.contextMenu(screen.getByText("Region"), { clientX: 20, clientY: 20 });
    const item = (name: string) => screen.getByRole("menuitem", { name });
    await waitFor(() => expect(item("Cut")).toHaveFocus());
    point(item("Copy"));
    expect(item("Copy")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Paste")).toHaveFocus();
  });

  it("does the same in a combobox, whose focus stays in the field", async () => {
    const user = userEvent.setup();
    render(
      <LayoutProvider>
        <Combobox
          id="fruit"
          label="Fruit"
          options={["Apple", "Pear", "Plum"].map((label) => ({ label, value: label }))}
        />
      </LayoutProvider>,
    );
    const field = screen.getByRole("combobox");
    await user.click(field);
    await screen.findByRole("option", { name: "Apple" });
    point(screen.getByText("Pear"));
    expect(field).toHaveAttribute("aria-activedescendant", option("Pear").id);
    await user.keyboard("{ArrowDown}");
    expect(field).toHaveAttribute("aria-activedescendant", option("Plum").id);
    fireEvent.mouseEnter(screen.getByText("Pear"));
    expect(field).toHaveAttribute("aria-activedescendant", option("Plum").id);
    expect(nav()).toEqual(["keys"]);
  });
});

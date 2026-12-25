import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { FileTree, type FileTreeItem } from "../components/FileTree";
import { LabelsProvider } from "../components/LabelsProvider";
import { Nav } from "../components/Nav";
import { NavGroup } from "../components/NavGroup";
import { NavItem } from "../components/NavItem";
import { Option } from "../components/Option";
import { Sortable, SortableItem } from "../components/Sortable";
import { LayoutProvider } from "../contexts/LayoutProvider";
import hu from "../locales/hu";
import { expectNoAxeViolations } from "../test/axe";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

/** The menu loads on first use, so its button arrives a moment after the row. */
const moreButton = (name: string) =>
  screen.findByRole("button", { name: `More actions for ${name}` });

describe("NavItem: menu", () => {
  it("puts the button beside the link, not in it, and runs an option without following the link", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onDelete = vi.fn();
    const { container } = render(
      <Nav aria-label="Chats">
        <NavItem
          href="/a"
          label="Launch plan"
          onClick={onClick}
          menu={<Option value="delete" label="Delete" onClick={onDelete} />}
        />
      </Nav>,
      { wrapper },
    );
    const more = await moreButton("Launch plan");
    expect(screen.getByRole("link", { name: "Launch plan" })).not.toContainElement(more);
    await expectNoAxeViolations(container);
    await user.click(more);
    expect(screen.queryByText("Rename")).toBeNull();
    await user.click(await screen.findByText("Delete"));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText("Delete")).toBeNull());
  });

  it("changes nothing on a row without one", () => {
    const { container } = render(<NavItem href="/a" label="A" />, { wrapper });
    expect(container.querySelector("[data-row-host]")).toBeNull();
  });

  it("leaves the button out of a collapsed nav and a disabled row", () => {
    const { container } = render(
      <>
        <Nav collapsed aria-label="Rail">
          <NavItem href="/a" icon="home" label="A" onRename={() => {}} />
        </Nav>
        <NavItem label="B" disabled onRename={() => {}} />
      </>,
      { wrapper },
    );
    expect(container.querySelector("[data-row-actions]")).toBeNull();
  });

  it("speaks the provider's language", async () => {
    render(
      <LabelsProvider labels={hu}>
        <NavItem label="Terv" onRename={() => {}} />
      </LabelsProvider>,
      { wrapper },
    );
    expect(
      await screen.findByRole("button", { name: "Terv: további műveletek" }),
    ).toBeInTheDocument();
  });
});

function Chat({ onRename = () => {} }: { onRename?: (name: string) => void }) {
  const [name, setName] = useState("Launch plan");
  return (
    <NavItem
      label={name}
      onRename={(next) => {
        onRename(next);
        setName(next);
      }}
    />
  );
}

describe("NavItem: rename", () => {
  it("opens on a double-click with the name selected, saves on Enter and returns focus", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const { container } = render(<Chat onRename={onRename} />, { wrapper });
    await user.dblClick(screen.getByRole("button", { name: "Launch plan" }));
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Rename Launch plan" });
    expect(field).toHaveFocus();
    expect(field.selectionEnd).toBe("Launch plan".length);
    await expectNoAxeViolations(container);
    await user.keyboard("  Ship plan {Enter}");
    expect(onRename).toHaveBeenCalledExactlyOnceWith("Ship plan");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Ship plan" })).toHaveFocus();
  });

  it("opens on F2; Escape cancels and reaches nothing around the row", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const outside = vi.fn();
    render(
      // biome-ignore lint/a11y/noStaticElementInteractions: listens for keys that get out
      <div onKeyDown={(event) => event.key === "Escape" && outside()}>
        <Chat onRename={onRename} />
      </div>,
      { wrapper },
    );
    screen.getByRole("button", { name: "Launch plan" }).focus();
    await user.keyboard("{F2}Other{Escape}");
    expect(onRename).not.toHaveBeenCalled();
    expect(outside).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Launch plan" })).toHaveFocus();
  });

  it("saves when focus leaves, and reports no empty or unchanged name", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    render(
      <>
        <Chat onRename={onRename} />
        <button type="button">Elsewhere</button>
      </>,
      { wrapper },
    );
    const row = () => screen.getByRole("button", { name: "Launch plan" });
    await user.dblClick(row());
    await user.keyboard("{Backspace}{Enter}");
    await user.dblClick(row());
    await user.keyboard("{Enter}");
    expect(onRename).not.toHaveBeenCalled();
    await user.dblClick(row());
    await user.keyboard("Ship plan");
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(onRename).toHaveBeenCalledExactlyOnceWith("Ship plan");
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });

  it("does not save on the Enter that ends an IME composition", async () => {
    const onRename = vi.fn();
    render(<NavItem label="計画" onRename={onRename} renaming />, { wrapper });
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "新計画" } });
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    expect(onRename).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onRename).toHaveBeenCalledWith("新計画");
  });

  it("starts from Rename in the menu, and the field keeps focus once the menu has closed", async () => {
    const user = userEvent.setup();
    render(<Chat />, { wrapper });
    await user.click(await moreButton("Launch plan"));
    await user.click(await screen.findByText("Rename"));
    const field = await screen.findByRole("textbox", { name: "Rename Launch plan" });
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
    expect(field).toHaveFocus();
  });

  it("is driven by renaming and onRenamingChange", async () => {
    const user = userEvent.setup();
    const onRenamingChange = vi.fn();
    render(
      <NavItem
        label={<b>Node</b>}
        renameValue="Node"
        renaming
        onRename={() => {}}
        onRenamingChange={onRenamingChange}
      />,
      { wrapper },
    );
    expect(screen.getByRole("textbox")).toHaveValue("Node");
    await user.keyboard("{Escape}");
    expect(onRenamingChange).toHaveBeenCalledWith(false, expect.anything());
  });
});

describe("NavGroup: menu and rename", () => {
  it("renames its header without toggling the group, which stays a button outside the edit", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const onOpenChange = vi.fn();
    const { container } = render(
      <NavGroup label="Website" open onOpenChange={onOpenChange} onRename={onRename}>
        <NavItem label="Hero copy" />
      </NavGroup>,
      { wrapper },
    );
    const more = await moreButton("Website");
    const header = screen.getByRole("button", { name: "Website" });
    expect(header).not.toContainElement(more);
    await expectNoAxeViolations(container);
    header.focus();
    await user.keyboard("{F2}");
    const field = screen.getByRole("textbox", { name: "Rename Website" });
    expect(field.closest('[role="button"]')).toBeNull();
    await expectNoAxeViolations(container);
    await user.click(field);
    await user.clear(field);
    await user.keyboard("My site{Enter}");
    expect(onRename).toHaveBeenCalledExactlyOnceWith("My site");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Website" })).toHaveFocus();
  });

  it("opens its menu without toggling the group", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <NavGroup
        label="Website"
        onOpenChange={onOpenChange}
        menu={<Option value="new" label="New chat" />}
      >
        <NavItem label="Hero copy" />
      </NavGroup>,
      { wrapper },
    );
    await user.click(await moreButton("Website"));
    await user.click(await screen.findByText("New chat"));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

const tree: FileTreeItem[] = [
  {
    id: "src",
    name: "src",
    type: "folder",
    children: [{ id: "app", name: "App.test.tsx", type: "file" }],
  },
  { id: "pkg", name: "package.json", type: "file" },
];

describe("FileTree: menu and rename", () => {
  it("renames with F2, selecting the name without its extension, and keeps the arrow keys working", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const onSelect = vi.fn();
    const { container } = render(
      <FileTree
        items={tree}
        defaultExpandedIds={["src"]}
        onRename={onRename}
        onSelect={onSelect}
      />,
      { wrapper },
    );
    await moreButton("src");
    await expectNoAxeViolations(container);
    await user.tab();
    await user.keyboard("{ArrowDown}{F2}");
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Rename App.test.tsx" });
    expect(field.value.slice(0, field.selectionEnd ?? 0)).toBe("App.test");
    // Typing a space or an arrow moves nothing in the tree.
    await user.keyboard("Main view{ArrowLeft}{ArrowRight}{Enter}");
    expect(onRename).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ id: "app" }),
      "Main view.tsx",
    );
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("treeitem", { name: "App.test.tsx" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("treeitem", { name: "package.json" })).toHaveFocus();
  });

  it("opens a row's menu by its button, a right-click and Shift+F10, without selecting the row", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onDelete = vi.fn();
    render(
      <FileTree
        items={tree}
        onSelect={onSelect}
        renderMenu={(item) =>
          item.type === "file" && (
            <Option value="delete" label="Delete" onClick={() => onDelete(item.id)} />
          )
        }
      />,
      { wrapper },
    );
    const more = await moreButton("package.json");
    expect(more).toHaveAttribute("tabindex", "-1");
    expect(screen.queryByRole("button", { name: "More actions for src" })).toBeNull();

    await user.click(more);
    await user.click(await screen.findByText("Delete"));
    await waitFor(() => expect(screen.queryByText("Delete")).toBeNull());

    const row = screen.getByRole("treeitem", { name: "package.json" });
    fireEvent.contextMenu(row);
    await user.click(await screen.findByText("Delete"));
    await waitFor(() => expect(screen.queryByText("Delete")).toBeNull());

    row.focus();
    await user.keyboard("{Shift>}{F10}{/Shift}");
    await screen.findByText("Delete");
    await waitFor(() =>
      expect(within(screen.getByRole("listbox")).getByRole("option")).toHaveFocus(),
    );
    await user.keyboard("{Enter}");
    expect(onDelete).toHaveBeenCalledTimes(3);
    expect(onSelect).not.toHaveBeenCalled();
    await waitFor(() => expect(row).toHaveFocus());
  });

  it("starts from Rename in the menu, and the field keeps focus once the menu has closed", async () => {
    const user = userEvent.setup();
    render(<FileTree items={tree} onRename={() => {}} />, { wrapper });
    await user.click(await moreButton("package.json"));
    await user.click(await screen.findByText("Rename"));
    const field = await screen.findByRole("textbox", { name: "Rename package.json" });
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
    expect(field).toHaveFocus();
  });

  it("opens ready to name when the host sets renamingId", () => {
    render(<FileTree items={tree} onRename={() => {}} renamingId="pkg" />, { wrapper });
    expect(screen.getByRole("textbox")).toHaveValue("package.json");
  });
});

describe("a Sortable row with a menu", () => {
  it("does not pick the row up when Space is pressed on its menu's button", async () => {
    const user = userEvent.setup();
    render(
      <Sortable items={["a"]}>
        <SortableItem id="a">
          <NavItem label="Launch plan" onRename={() => {}} />
        </SortableItem>
      </Sortable>,
      { wrapper },
    );
    (await moreButton("Launch plan")).focus();
    await user.keyboard(" ");
    expect(document.querySelector("[data-sortable-clone]")).toBeNull();
    expect(await screen.findByText("Rename")).toBeInTheDocument();
  });
});

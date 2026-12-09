import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { FileTree, type FileTreeFolder, type FileTreeItem } from "../components/FileTree";
import { expectNoAxeViolations } from "../test/axe";

const items: FileTreeItem[] = [
  {
    id: "src",
    name: "src",
    type: "folder",
    children: [
      {
        id: "components",
        name: "components",
        type: "folder",
        children: [
          { id: "button", name: "Button.tsx", type: "file" },
          { id: "input", name: "Input.tsx", type: "file" },
        ],
      },
      { id: "app", name: "App.tsx", type: "file" },
    ],
  },
  { id: "package", name: "package.json", type: "file" },
];

const row = (name: string) => screen.getByRole("treeitem", { name });

describe("FileTree: checkable", () => {
  it("cascades a folder's check to its descendants and shows a partly checked parent", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <FileTree
        items={items}
        checkable
        defaultExpandedIds={["src", "components"]}
        onCheckedIdsChange={onChange}
      />,
    );
    expect(row("src").getAttribute("aria-checked")).toBe("false");

    row("Button.tsx").focus();
    await user.keyboard(" ");
    expect(row("Button.tsx").getAttribute("aria-checked")).toBe("true");
    expect(row("components").getAttribute("aria-checked")).toBe("mixed");
    expect(row("src").getAttribute("aria-checked")).toBe("mixed");
    expect(onChange).toHaveBeenLastCalledWith(
      ["button"],
      expect.objectContaining({ id: "button" }),
    );

    // Checking the partly checked folder checks all of it.
    row("components").focus();
    await user.keyboard(" ");
    expect(row("Input.tsx").getAttribute("aria-checked")).toBe("true");
    expect(row("components").getAttribute("aria-checked")).toBe("true");
    expect(onChange.mock.lastCall?.[0]).toEqual(["button", "input", "components"]);

    // Checking the root checks everything; unchecking it clears everything.
    row("src").focus();
    await user.keyboard(" ");
    expect(row("src").getAttribute("aria-checked")).toBe("true");
    await user.keyboard(" ");
    expect(row("App.tsx").getAttribute("aria-checked")).toBe("false");
    expect(onChange.mock.lastCall?.[0]).toEqual([]);
    await expectNoAxeViolations(container);
  });

  it("keeps Enter for selection while Space checks", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<FileTree items={items} checkable onSelect={onSelect} />);
    row("package.json").focus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "package" }));
    expect(row("package.json").getAttribute("aria-checked")).toBe("false");
  });

  it("checks a folder's contents from defaultCheckedIds and follows checkedIds when controlled", async () => {
    const user = userEvent.setup();
    const Controlled = () => {
      const [checked, setChecked] = useState<string[]>(["app"]);
      return (
        <FileTree
          items={items}
          checkable
          defaultExpandedIds={["src", "components"]}
          checkedIds={checked}
          onCheckedIdsChange={setChecked}
        />
      );
    };
    const { unmount } = render(
      <FileTree
        items={items}
        checkable
        defaultExpandedIds={["src"]}
        defaultCheckedIds={["components"]}
      />,
    );
    expect(row("components").getAttribute("aria-checked")).toBe("true");
    expect(row("src").getAttribute("aria-checked")).toBe("mixed");
    unmount();

    render(<Controlled />);
    expect(row("App.tsx").getAttribute("aria-checked")).toBe("true");
    const box = row("Input.tsx").querySelector("[aria-hidden='true']") as HTMLElement;
    await user.click(box);
    expect(row("Input.tsx").getAttribute("aria-checked")).toBe("true");
    expect(row("components").getAttribute("aria-checked")).toBe("mixed");
  });
});

describe("FileTree: loadChildren", () => {
  const lazy: FileTreeItem[] = [
    { id: "docs", name: "docs", type: "folder", lazy: true, children: [] },
    { id: "readme", name: "README.md", type: "file" },
  ];

  it("loads a lazy folder on first open, with a busy row while it waits", async () => {
    const user = userEvent.setup();
    let resolve: (children: FileTreeItem[]) => void = () => {};
    const loadChildren = vi.fn(
      (_folder: FileTreeFolder) => new Promise<FileTreeItem[]>((r) => (resolve = r)),
    );
    const { container } = render(<FileTree items={lazy} loadChildren={loadChildren} />);
    expect(row("docs").getAttribute("aria-expanded")).toBe("false");

    await user.click(row("docs"));
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(row("docs").getAttribute("aria-busy")).toBe("true");
    expect(within(row("docs")).getByRole("status").textContent).toContain("Loading");

    await act(async () => resolve([{ id: "intro", name: "intro.md", type: "file" }]));
    expect(row("intro.md")).toBeTruthy();
    expect(row("docs").getAttribute("aria-busy")).toBeNull();

    // Closing and opening again does not load twice.
    await user.click(row("docs"));
    await user.click(row("docs"));
    expect(loadChildren).toHaveBeenCalledTimes(1);
    await expectNoAxeViolations(container);
  });

  it("offers Retry after a failed load, in the tree's own words", async () => {
    const user = userEvent.setup();
    const loadChildren = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce([{ id: "intro", name: "intro.md", type: "file" }]);
    render(
      <FileTree
        items={lazy}
        loadChildren={loadChildren}
        defaultExpandedIds={["docs"]}
        labels={{ loadError: "Nem sikerült betölteni", retry: "Újra" }}
      />,
    );
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      expect.stringContaining("Nem sikerült betölteni"),
    );
    await user.click(screen.getByRole("button", { name: "Újra" }));
    expect(await screen.findByRole("treeitem", { name: "intro.md" })).toBeTruthy();
    expect(loadChildren).toHaveBeenCalledTimes(2);
  });

  it("checks a checked folder's children as they arrive", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <FileTree
        items={lazy}
        checkable
        loadChildren={async () => [
          { id: "intro", name: "intro.md", type: "file" },
          { id: "guide", name: "guide.md", type: "file" },
        ]}
        onCheckedIdsChange={onChange}
      />,
    );
    row("docs").focus();
    await user.keyboard(" ");
    expect(row("docs").getAttribute("aria-checked")).toBe("true");
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByRole("treeitem", { name: "guide.md" })).toBeTruthy();
    expect(row("guide.md").getAttribute("aria-checked")).toBe("true");
    expect(row("docs").getAttribute("aria-checked")).toBe("true");
    expect(onChange.mock.lastCall?.[0]).toEqual(expect.arrayContaining(["docs", "intro", "guide"]));
  });
});

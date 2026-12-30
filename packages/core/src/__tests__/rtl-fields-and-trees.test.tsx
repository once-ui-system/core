import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { ColorInput } from "../components/ColorInput";
import { FileTree } from "../components/FileTree";
import { Option } from "../components/Option";
import { LayoutProvider } from "../contexts/LayoutProvider";

const wrap = ({ children }: { children: ReactNode }) => (
  <LayoutProvider>
    <div dir="rtl">{children}</div>
  </LayoutProvider>
);

const items = [
  {
    id: "src",
    name: "src",
    type: "folder" as const,
    children: [{ id: "a", name: "a.ts", type: "file" as const }],
  },
];

describe("right-to-left text", () => {
  it("opens a FileTree folder with ArrowLeft and closes it with ArrowRight", async () => {
    const user = userEvent.setup();
    render(<FileTree aria-label="Files" items={items} />, { wrapper: wrap });
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText("a.ts")).toBeDefined();
    await user.keyboard("{ArrowRight}");
    expect(screen.queryByText("a.ts")).toBeNull();
  });

  it("keeps a colour code left to right", () => {
    render(<ColorInput id="c" label="Colour" value="#ff0000" />, { wrapper: wrap });
    expect(screen.getByText("#ff0000").getAttribute("dir")).toBe("ltr");
  });

  it("starts a menu label at the reading start", () => {
    render(<Option value="one" label="One" />, { wrapper: wrap });
    expect(screen.getByText("One").closest(".text-align-left")).toBeNull();
    expect(screen.getByText("One").closest(".text-align-start")).not.toBeNull();
  });

  it("puts NumberInput's steppers at the field's end", () => {
    const css = readFileSync(resolve(__dirname, "../components/NumberInput.module.scss"), "utf8");
    expect(css).toMatch(/\.steppers \{\s*inset-inline-end: 0;/);
  });
});

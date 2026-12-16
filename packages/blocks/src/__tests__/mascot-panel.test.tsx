import { LayoutProvider, type MascotDesign, ThemeProvider } from "@once-ui-system/core";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { designJsx } from "../internal/mascotExport.js";
import {
  MascotPanel,
  MascotPanelAccessories,
  MascotPanelBody,
  MascotPanelRoot,
  randomMascotDesign,
} from "../MascotPanel.js";
import { expectNoAxeViolations } from "../test/axe.js";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </LayoutProvider>
);

afterEach(() => window.localStorage.clear());

describe("MascotPanel", () => {
  it("edits a controlled design and reports what changed", () => {
    const onValueChange = vi.fn();
    render(<MascotPanel value={{ v: 1 }} onValueChange={onValueChange} />, { wrapper });
    fireEvent.click(screen.getByRole("radio", { name: "Matte" }));
    expect(onValueChange).toHaveBeenLastCalledWith(
      { v: 1, surface: "matte" },
      { surface: "matte" },
    );
    fireEvent.click(screen.getByRole("radio", { name: "Body color: Accent" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ v: 1, color: "accent" }, { color: "accent" });
  });

  it("wears several accessories, in their own order, and takes them off", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <MascotPanelRoot value={{ v: 1, accessory: ["crown"] }} onValueChange={onValueChange}>
        <MascotPanelAccessories />
      </MascotPanelRoot>,
      { wrapper },
    );
    const wears = screen.getByRole("group", { name: "Wears" });
    expect(within(wears).getByRole("button", { name: "Crown" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    fireEvent.click(within(wears).getByRole("button", { name: "Antenna" }));
    expect(onValueChange).toHaveBeenLastCalledWith(
      { v: 1, accessory: ["antenna", "crown"] },
      { accessory: ["antenna", "crown"] },
    );
    rerender(
      <MascotPanelRoot value={{ v: 1, accessory: ["crown"] }} onValueChange={onValueChange}>
        <MascotPanelAccessories />
      </MascotPanelRoot>,
    );
    fireEvent.click(within(wears).getByRole("button", { name: "Crown" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ v: 1, accessory: [] }, { accessory: [] });
  });

  it("shows each pick as a mascot tile and moves between them with the arrows", () => {
    const onValueChange = vi.fn();
    render(<MascotPanel value={{ v: 1, mouth: "smile" }} onValueChange={onValueChange} />, {
      wrapper,
    });
    const mouth = screen.getByRole("radiogroup", { name: "Mouth" });
    const smile = within(mouth).getByRole("radio", { name: "Smile" });
    expect(smile.getAttribute("aria-checked")).toBe("true");
    expect(smile.getAttribute("tabindex")).toBe("0");
    expect(smile.querySelector("svg")).toBeTruthy();
    smile.focus();
    fireEvent.keyDown(smile, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith({ v: 1, mouth: "dot" }, { mouth: "dot" });
  });

  it("drops a working style set back to none, and shows sides only with one", () => {
    const onValueChange = vi.fn();
    const design: MascotDesign = { v: 1, working: "d20" };
    render(<MascotPanel value={design} onValueChange={onValueChange} />, { wrapper });
    expect(screen.getByRole("radiogroup", { name: "Sides" })).toBeTruthy();
    const style = screen.getByRole("radiogroup", { name: "Style" });
    fireEvent.click(within(style).getByRole("radio", { name: "None" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ v: 1 }, { working: undefined });
  });

  it("remembers an uncontrolled design under storageKey", async () => {
    window.localStorage.setItem("mascot", JSON.stringify({ v: 1, eyes: "round" }));
    render(<MascotPanel storageKey="mascot" />, { wrapper });
    const eyes = screen.getByRole("radiogroup", { name: "Shape" });
    expect(within(eyes).getByRole("radio", { name: "Round" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    await act(async () => {
      fireEvent.click(within(eyes).getByRole("radio", { name: "Pill" }));
    });
    expect(JSON.parse(window.localStorage.getItem("mascot") ?? "{}")).toEqual({
      v: 1,
      eyes: "pill",
    });
  });

  it("picks a medium, and hides Surface for a medium that paints its own body", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<MascotPanel value={{ v: 1 }} onValueChange={onValueChange} />, {
      wrapper,
    });
    const media = screen.getByRole("radiogroup", { name: "Medium" });
    expect(within(media).getByRole("radio", { name: "Vector" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getByRole("radiogroup", { name: "Surface" })).toBeTruthy();
    fireEvent.click(within(media).getByRole("radio", { name: "Fur" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ v: 1, medium: "fur" }, { medium: "fur" });
    rerender(<MascotPanel value={{ v: 1, medium: "fur" }} onValueChange={onValueChange} />);
    expect(screen.queryByRole("radiogroup", { name: "Surface" })).toBeNull();
    rerender(<MascotPanel value={{ v: 1, medium: "clay" }} onValueChange={onValueChange} />);
    expect(screen.getByRole("radiogroup", { name: "Surface" })).toBeTruthy();
  });

  it("grows the look from a typed seed, keeping what is worn", () => {
    const onValueChange = vi.fn();
    render(<MascotPanel value={{ v: 1, accessory: ["bow"] }} onValueChange={onValueChange} />, {
      wrapper,
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Seed" }), {
      target: { value: "Fjell" },
    });
    const [next] = onValueChange.mock.lastCall ?? [];
    expect(next.accessory).toEqual(["bow"]);
    expect(next.color).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: "Seed" }), {
      target: { value: "Fjell" },
    });
    expect(onValueChange.mock.lastCall?.[0]).toEqual(next);
  });

  it("offers only the accessories and mediums a product chooses", () => {
    render(
      <MascotPanel
        value={{ v: 1 }}
        choices={{ accessories: ["bow"], mediums: ["vector", "clay"] }}
      />,
      { wrapper },
    );
    const media = screen.getByRole("radiogroup", { name: "Medium" });
    expect(within(media).getAllByRole("radio")).toHaveLength(2);
    expect(screen.getAllByRole("button", { pressed: false }).filter((b) => b.title).length).toBe(1);
  });

  it("tries states and moods on the preview without saving them", () => {
    const onValueChange = vi.fn();
    render(<MascotPanel value={{ v: 1 }} onValueChange={onValueChange} />, { wrapper });
    fireEvent.click(screen.getByRole("radio", { name: "Thinking" }));
    fireEvent.click(screen.getByRole("radio", { name: "Love" }));
    const preview = screen.getByRole("img", { name: "Mascot preview" });
    expect(preview.getAttribute("data-state")).toBe("thinking");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps Randomize, Reset and the exports in the preview's more menu", async () => {
    const onValueChange = vi.fn();
    render(<MascotPanel value={{ v: 1, eyes: "dot" }} onValueChange={onValueChange} />, {
      wrapper,
    });
    expect(screen.queryByText("Copy JSON")).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "More" }));
    });
    expect(await screen.findByText("Copy JSON")).toBeTruthy();
    expect(screen.getByText("Download PNG")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByText("Reset"));
    });
    expect(onValueChange).toHaveBeenLastCalledWith({ v: 1 }, expect.anything());
  });

  it("hides sections and rows, and translates", () => {
    render(
      <MascotPanel
        value={{ v: 1 }}
        visibility={{ working: { section: false }, body: { aspect: false } }}
        labels={{ groups: { body: { title: "Test" } }, rows: { roundness: "Kerekség" } }}
      />,
      { wrapper },
    );
    expect(screen.queryByText("Working")).toBeNull();
    expect(screen.queryByText("Width")).toBeNull();
    expect(screen.getByText("Test")).toBeTruthy();
    expect(screen.getByText("Kerekség")).toBeTruthy();
  });

  it("composes from its parts", () => {
    render(
      <MascotPanelRoot defaultValue={{ v: 1, roundness: 0.2 }}>
        <MascotPanelBody rows={{ color: false }} />
      </MascotPanelRoot>,
      { wrapper },
    );
    expect(screen.queryByRole("radiogroup", { name: "Color" })).toBeNull();
    expect(screen.getByRole("radiogroup", { name: "Surface" })).toBeTruthy();
  });

  it("gives a custom body color's field room to show the hex", () => {
    const { container } = render(<MascotPanel value={{ v: 1, color: "#ff7a59" }} />, {
      wrapper,
    });
    const field = container.querySelector("#mascot-panel-color");
    expect(field).not.toBeNull();
    // Numbers on a Flex are pixels: the field's box was once capped at 10px,
    // a thin bar after the swatches. It is a fixed 176px now, wide enough
    // that the hex and the clear button never meet.
    const box = field?.closest("[style*='width']") as HTMLElement | null;
    expect(box?.getAttribute("style")).toMatch(/ou-n-176\)/);
  });

  it("keeps the side preview in a grid that sizes to the panel", () => {
    const { container } = render(<MascotPanel />, { wrapper });
    const frame = container.querySelector("[class*='frame']");
    expect(frame?.querySelector("[class*='layout'] > [class*='aside']")).not.toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = render(<MascotPanel value={{ v: 1, working: "cube" }} />, { wrapper });
    await expectNoAxeViolations(container);
  });
});

describe("MascotPanel helpers", () => {
  it("writes the design as JSX", () => {
    expect(designJsx({ v: 1 })).toBe("<Mascot />");
    expect(designJsx({ v: 1, eyes: "round", brows: true })).toBe('<Mascot eyes="round" brows />');
    expect(
      designJsx({ v: 1, eyes: "round", brows: true, roundness: 0.4, accessory: ["bow"] }),
    ).toBe('<Mascot\n  eyes="round"\n  brows\n  roundness={0.4}\n  accessory={["bow"]}\n/>');
  });

  it("randomizes the look and keeps how it works", () => {
    const design = randomMascotDesign({ working: "cube", face: "flat" });
    expect(design.v).toBe(1);
    expect(design.working).toBe("cube");
    expect(design.face).toBe("flat");
    expect(design.color).toMatch(/^oklch/);
  });
});

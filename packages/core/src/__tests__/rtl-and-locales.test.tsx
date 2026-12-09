import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "../components/DatePicker";
import { LabelsProvider } from "../components/LabelsProvider";
import { OTPInput } from "../components/OTPInput";
import { Pagination } from "../components/Pagination";
import { SegmentedControl } from "../components/SegmentedControl";
import { Sidebar, SidebarProvider } from "../components/Sidebar";
import { ThemeSwitcher } from "../components/ThemeSwitcher";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { ThemeProvider } from "../contexts/ThemeProvider";
import { inlineKeys, inlineStep, isRtl, readingKey } from "../internal/direction";
import { ar } from "../locales/ar";
import { de } from "../locales/de";
import { es } from "../locales/es";
import { fr } from "../locales/fr";
import { hu } from "../locales/hu";
import { expectNoAxeViolations } from "../test/axe";

const wrap = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

describe("direction helper", () => {
  it("reads the closest dir attribute, so an inner ltr wins over an outer rtl", () => {
    const outer = document.createElement("div");
    outer.dir = "rtl";
    const inner = document.createElement("div");
    inner.dir = "ltr";
    const a = document.createElement("span");
    const b = document.createElement("span");
    outer.append(a, inner);
    inner.append(b);
    document.body.append(outer);
    expect(isRtl(a)).toBe(true);
    expect(isRtl(b)).toBe(false);
    expect(isRtl(null)).toBe(false);
    outer.remove();
  });

  it("falls back to the computed direction without a dir attribute", () => {
    const el = document.createElement("div");
    el.style.direction = "rtl";
    document.body.append(el);
    expect(isRtl(el)).toBe(true);
    el.remove();
  });

  it("swaps Left and Right, and only them, in RTL", () => {
    const rtl = document.createElement("div");
    rtl.dir = "rtl";
    document.body.append(rtl);
    expect(readingKey("ArrowLeft", rtl)).toBe("ArrowRight");
    expect(readingKey("ArrowRight", rtl)).toBe("ArrowLeft");
    expect(readingKey("ArrowUp", rtl)).toBe("ArrowUp");
    expect(readingKey("ArrowLeft", document.body)).toBe("ArrowLeft");
    expect(inlineStep("ArrowLeft", rtl)).toBe(1);
    expect(inlineStep("ArrowLeft", document.body)).toBe(-1);
    expect(inlineStep("Home", rtl)).toBe(0);
    expect(inlineKeys(rtl)).toEqual({ next: "ArrowLeft", previous: "ArrowRight" });
    rtl.remove();
  });
});

describe("RTL keyboard", () => {
  const views = [
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
  ];

  it("SegmentedControl: Left moves to the next segment in RTL", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <SegmentedControl buttons={views} defaultValue="list" />
      </div>,
      { wrapper: wrap },
    );
    act(() => screen.getByRole("tab", { name: "List" }).focus());
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Grid" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "List" })).toHaveFocus();
  });

  it("SegmentedControl: Right still moves to the next segment in LTR", async () => {
    const user = userEvent.setup();
    render(<SegmentedControl buttons={views} defaultValue="list" />, { wrapper: wrap });
    act(() => screen.getByRole("tab", { name: "List" }).focus());
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Grid" })).toHaveFocus();
  });

  it("OTPInput: Left moves to the next digit in RTL", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <OTPInput length={4} />
      </div>,
      { wrapper: wrap },
    );
    const digits = screen.getAllByRole("textbox");
    act(() => digits[0].focus());
    await user.keyboard("{ArrowLeft}");
    expect(digits[1]).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(digits[0]).toHaveFocus();
  });

  it("DatePicker: Left is the next day in an RTL grid", async () => {
    const user = userEvent.setup();
    const jan = (day: number) => new Date(2026, 0, day);
    render(
      <div dir="rtl">
        <DatePicker value={jan(5)} onValueChange={vi.fn()} />
      </div>,
      { wrapper: wrap },
    );
    const day = (date: Date) =>
      waitFor(() => {
        const button = document.querySelector<HTMLButtonElement>(
          `button[data-value="${date.toISOString()}"]`,
        );
        if (!button) throw new Error("no day");
        return button;
      });
    const fifth = await day(jan(5));
    act(() => fifth.focus());
    await user.keyboard("{ArrowLeft}");
    await waitFor(async () => expect(await day(jan(6))).toHaveFocus());
    await user.keyboard("{ArrowRight}");
    await waitFor(async () => expect(await day(jan(5))).toHaveFocus());
  });

  it("Sidebar: Left widens the sidebar in RTL, where its handle is on the left", () => {
    render(
      <div dir="rtl">
        <SidebarProvider mobileBelow={false} defaultWidth={256}>
          <Sidebar>
            <span>Nav</span>
          </Sidebar>
        </SidebarProvider>
      </div>,
      { wrapper: wrap },
    );
    const handle = screen.getByRole("separator", { name: "Resize sidebar" });
    const before = Number(handle.getAttribute("aria-valuenow"));
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThan(before);
  });
});

describe("labels: prop > LabelsProvider > English default", () => {
  it("writes English with no provider", () => {
    render(<Pagination total={5} />, { wrapper: wrap });
    expect(screen.getByRole("button", { name: "Next page" })).toBeInTheDocument();
  });

  it("takes a locale pack from the provider", () => {
    render(
      <LabelsProvider labels={hu}>
        <Pagination total={5} />
      </LabelsProvider>,
      { wrapper: wrap },
    );
    expect(screen.getByRole("button", { name: "Következő oldal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Előző oldal" })).toBeInTheDocument();
  });

  it("lets a component's own labels win over the provider, key by key", () => {
    render(
      <LabelsProvider labels={hu}>
        <Pagination total={5} labels={{ next: "Tovább" }} />
      </LabelsProvider>,
      { wrapper: wrap },
    );
    expect(screen.getByRole("button", { name: "Tovább" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Előző oldal" })).toBeInTheDocument();
  });

  it("nests: an inner provider changes only what it names", () => {
    render(
      <LabelsProvider labels={hu}>
        <LabelsProvider labels={{ pagination: { previous: "Vissza" } }}>
          <Pagination total={5} />
        </LabelsProvider>
      </LabelsProvider>,
      { wrapper: wrap },
    );
    expect(screen.getByRole("button", { name: "Vissza" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Következő oldal" })).toBeInTheDocument();
  });

  it("keeps the English default for anything a partial provider leaves out", () => {
    render(
      <LabelsProvider labels={{ pagination: { next: undefined, previous: "Zurück" } }}>
        <Pagination total={5} />
      </LabelsProvider>,
      { wrapper: wrap },
    );
    expect(screen.getByRole("button", { name: "Zurück" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeInTheDocument();
  });

  it("reaches every component that takes labels (ThemeSwitcher in German)", () => {
    render(
      <LayoutProvider>
        <ThemeProvider>
          <LabelsProvider labels={de}>
            <ThemeSwitcher />
          </LabelsProvider>
        </ThemeProvider>
      </LayoutProvider>,
    );
    expect(screen.getByRole("button", { name: "Dunkles Design" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Dark theme" })).toBeNull();
  });
});

/** The shape of a pack: nested keys, and "fn" where a label is a function. */
const shape = (value: unknown): unknown => {
  if (typeof value === "function") return "fn";
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, inner]) => [key, shape(inner)]),
    );
  }
  return typeof value;
};

describe("locale packs", () => {
  const packs = { ar, de, es, fr, hu };

  it.each(Object.entries(packs))("%s has the same keys as hu", (_, pack) => {
    expect(shape(pack)).toEqual(shape(hu));
  });

  it.each(Object.entries(packs))("%s writes words from its functions", (_, pack) => {
    expect(pack.table?.results?.(3)).toMatch(/3/);
    expect(pack.photoViewer?.counter?.(2, 9)).toMatch(/2/);
    expect(
      pack.schematic?.flow?.("A", "B", { from: "a", to: "b", flow: 0, state: "warning" }),
    ).toMatch(/A.*B/);
    expect(pack.sortable?.moved?.({ item: "X", position: 1, total: 3, list: "L" })).toMatch(/X/);
  });
});

describe("RTL and a locale pack together", () => {
  it("has no axe violations in Arabic, right to left", async () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <LabelsProvider labels={ar}>
          <SegmentedControl
            buttons={[
              { value: "a", label: "أ" },
              { value: "b", label: "ب" },
            ]}
            defaultValue="a"
          />
          <Pagination total={5} />
        </LabelsProvider>
      </div>,
      { wrapper: wrap },
    );
    expect(screen.getByRole("button", { name: "الصفحة التالية" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

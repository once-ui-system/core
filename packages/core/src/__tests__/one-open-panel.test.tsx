import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DateInput } from "../components/DateInput";
import { Dropdown } from "../components/Dropdown";
import { Option } from "../components/Option";
import { Select } from "../components/Select";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { clearLastOpenedDropdown } from "../utils/dropdownState";

afterEach(() => clearLastOpenedDropdown());

const field = (name: string) => screen.getByRole("combobox", { name });
const isOpen = (name: string) => field(name).getAttribute("aria-expanded") === "true";
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 250)));

const Dates = () => (
  <LayoutProvider>
    <DateInput id="start" label="Start" defaultValue={new Date(2026, 11, 29)} />
    <DateInput id="due" label="Due" defaultValue={new Date(2026, 11, 29)} />
    <Select
      id="status"
      label="Status"
      options={[
        { value: "todo", label: "To do" },
        { value: "done", label: "Done" },
      ]}
    />
  </LayoutProvider>
);

describe("one floating panel at a time", () => {
  it("closes one date picker when another opens by click", async () => {
    render(<Dates />);
    await userEvent.click(field("Start"));
    await settle();
    expect(isOpen("Start")).toBe(true);

    await userEvent.click(field("Due"));
    await settle();
    expect(isOpen("Due")).toBe(true);
    expect(isOpen("Start")).toBe(false);
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    // Focus is in the new calendar, not handed back to the first field.
    await waitFor(() =>
      expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true),
    );
  });

  it("closes it when the other opens from the keyboard", async () => {
    render(<Dates />);
    await userEvent.click(field("Start"));
    await settle();
    act(() => field("Due").focus());
    // Not an arrow key: the open calendar locks scrolling, which takes those.
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(isOpen("Due")).toBe(true);
    expect(isOpen("Start")).toBe(false);
  });

  it("closes a date picker when a Select opens, and the Select when the picker does", async () => {
    render(<Dates />);
    await userEvent.click(field("Start"));
    await settle();
    await userEvent.click(field("Status"));
    await settle();
    expect(isOpen("Status")).toBe(true);
    expect(isOpen("Start")).toBe(false);

    await userEvent.click(field("Due"));
    await settle();
    expect(isOpen("Due")).toBe(true);
    expect(isOpen("Status")).toBe(false);
  });

  it("keeps the calendar open under its own month and year lists", async () => {
    render(<Dates />);
    await userEvent.click(field("Due"));
    await settle();
    await userEvent.click(screen.getByRole("button", { name: /^Month/ }));
    await settle();
    expect(isOpen("Due")).toBe(true);
    await waitFor(() => expect(screen.getAllByRole("option").length).toBeGreaterThan(10));

    await userEvent.click(screen.getByRole("button", { name: /^Year/ }));
    await settle();
    expect(isOpen("Due")).toBe(true);
    expect(document.querySelectorAll('[role="listbox"]')).toHaveLength(1);
  });

  it("keeps a dropdown open when one inside its panel opens", async () => {
    render(
      <LayoutProvider>
        <Dropdown trigger={<button type="button">Filters</button>} handleArrowNavigation={false}>
          <Dropdown trigger={<button type="button">Sort</button>}>
            <Option value="name" label="By name" />
          </Dropdown>
        </Dropdown>
      </LayoutProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    await settle();
    await userEvent.click(screen.getByRole("button", { name: "Sort" }));
    await settle();
    expect(screen.getByText("By name")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sort" })).toBeTruthy();
  });
});

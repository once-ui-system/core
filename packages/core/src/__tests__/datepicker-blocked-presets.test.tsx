import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DateInput } from "../components/DateInput";
import { DatePicker, type DateRange, dateRangePresets } from "../components/DatePicker";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";
import { changeDetails } from "../test/changeDetails";

/**
 * DatePicker's `isDateDisabled` blocks days beside `minDate`/`maxDate` (and a
 * range can't reach across one), `presets` puts quick ranges beside a range
 * calendar, and `minRange`/`maxRange` disable the ends that would make a
 * range too short or too long once a start is picked. DateInput passes all
 * of them through.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const jan = (day: number) => new Date(2026, 0, day);

const day = (date: Date) =>
  waitFor(() => {
    const button = document.querySelector<HTMLButtonElement>(
      `button[data-value="${date.toISOString()}"]`,
    );
    if (!button) throw new Error(`No day button for ${date.toDateString()}`);
    return button;
  });

const focusDay = async (date: Date) => {
  const button = await day(date);
  act(() => button.focus());
  expect(button).toHaveFocus();
  return button;
};

/** Saturdays and Sundays. */
const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

// "Today" is Thursday 15 January 2026 for the presets. Only Date is faked:
// the picker's own timers and user-event's still run.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 0, 15, 12, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

describe("DatePicker isDateDisabled", () => {
  it("draws a blocked day disabled and refuses it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker value={jan(5)} onValueChange={onChange} isDateDisabled={weekend} />, {
      wrapper,
    });
    expect(await day(jan(10))).toBeDisabled();
    expect(await day(jan(11))).toBeDisabled();
    await user.click(await day(jan(10)));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(await day(jan(12)));
    expect(onChange).toHaveBeenLastCalledWith(jan(12), changeDetails);
  });

  it("combines with minDate and maxDate", async () => {
    render(
      <DatePicker
        value={jan(14)}
        onValueChange={vi.fn()}
        minDate={jan(6)}
        maxDate={jan(20)}
        isDateDisabled={(date) => date.getDate() === 13}
      />,
      { wrapper },
    );
    expect(await day(jan(5))).toBeDisabled();
    expect(await day(jan(13))).toBeDisabled();
    expect(await day(jan(21))).toBeDisabled();
    expect(await day(jan(12))).toBeEnabled();
  });

  it("skips blocked days with the arrow keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker value={jan(9)} onValueChange={onChange} isDateDisabled={weekend} />, {
      wrapper,
    });
    await focusDay(jan(9));
    // Friday the 9th, then the weekend is passed over: Monday the 12th.
    await user.keyboard("{ArrowRight}");
    expect(await day(jan(12))).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(jan(12), changeDetails);
  });

  it("keeps a range from reaching across a blocked day", async () => {
    render(
      <DatePicker
        range
        value={{ startDate: jan(8), endDate: undefined }}
        onValueChange={vi.fn()}
        isDateDisabled={(date) => date.getDate() === 13 || date.getDate() === 4}
      />,
      { wrapper },
    );
    expect(await day(jan(12))).toBeEnabled();
    expect(await day(jan(13))).toBeDisabled();
    expect(await day(jan(14))).toBeDisabled();
    expect(await day(jan(20))).toBeDisabled();
    expect(await day(jan(5))).toBeEnabled();
    expect(await day(jan(3))).toBeDisabled();
  });

  it("lets any open day start a new range once one is complete", async () => {
    render(
      <DatePicker
        range
        value={{ startDate: jan(8), endDate: jan(9) }}
        onValueChange={vi.fn()}
        isDateDisabled={(date) => date.getDate() === 13}
      />,
      { wrapper },
    );
    expect(await day(jan(13))).toBeDisabled();
    expect(await day(jan(20))).toBeEnabled();
  });

  it("is passed through by DateInput", async () => {
    const user = userEvent.setup();
    render(<DateInput id="when" label="When" value={jan(5)} isDateDisabled={weekend} />, {
      wrapper,
    });
    await user.click(screen.getByRole("combobox", { name: "When" }));
    expect(await day(jan(10))).toBeDisabled();
    expect(await day(jan(9))).toBeEnabled();
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <DatePicker value={jan(5)} onValueChange={vi.fn()} isDateDisabled={weekend} />,
      { wrapper },
    );
    await day(jan(5));
    await expectNoAxeViolations(container);
  });
});

describe("DatePicker minRange and maxRange", () => {
  it("disables the ends that would make the range too short, but keeps the start", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DatePicker
        range
        value={{ startDate: jan(10), endDate: undefined }}
        onValueChange={onChange}
        minRange={3}
      />,
      { wrapper },
    );
    expect(await day(jan(9))).toBeDisabled();
    expect(await day(jan(11))).toBeDisabled();
    expect(await day(jan(8))).toBeEnabled();
    expect(await day(jan(12))).toBeEnabled();
    expect(await day(jan(10))).toBeEnabled();
    // The start picked again can't make a 3-day range: nothing changes.
    await user.click(await day(jan(10)));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(await day(jan(12)));
    expect(onChange).toHaveBeenLastCalledWith(
      { startDate: jan(10), endDate: jan(12) },
      changeDetails,
    );
  });

  it("disables the ends that would make the range too long", async () => {
    render(
      <DatePicker
        range
        value={{ startDate: jan(10), endDate: undefined }}
        onValueChange={vi.fn()}
        maxRange={5}
      />,
      { wrapper },
    );
    expect(await day(jan(14))).toBeEnabled();
    expect(await day(jan(15))).toBeDisabled();
    expect(await day(jan(6))).toBeEnabled();
    expect(await day(jan(5))).toBeDisabled();
  });

  it("leaves every day open until a start is picked", async () => {
    render(
      <DatePicker range defaultValue={{}} onValueChange={vi.fn()} minRange={3} maxRange={5} />,
      {
        wrapper,
      },
    );
    expect(await day(jan(14))).toBeEnabled();
    expect(await day(jan(16))).toBeEnabled();
  });

  it("picks from the keyboard, skipping the days too close to the start", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DatePicker
        range
        defaultValue={{ startDate: jan(10), endDate: undefined }}
        onValueChange={onChange}
        minRange={3}
      />,
      { wrapper },
    );
    await focusDay(jan(10));
    await user.keyboard("{ArrowRight}");
    expect(await day(jan(12))).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(
      { startDate: jan(10), endDate: jan(12) },
      changeDetails,
    );
  });
});

describe("DatePicker presets", () => {
  it("dateRangePresets gives the built-in ranges, ending today", () => {
    const ranges = dateRangePresets().map((preset) => [preset.label, preset.range()]);
    expect(ranges).toEqual([
      ["Today", { startDate: jan(15), endDate: jan(15) }],
      ["Last 7 days", { startDate: jan(9), endDate: jan(15) }],
      ["Last 30 days", { startDate: new Date(2025, 11, 17), endDate: jan(15) }],
      ["This month", { startDate: jan(1), endDate: jan(15) }],
      ["Last month", { startDate: new Date(2025, 11, 1), endDate: new Date(2025, 11, 31) }],
    ]);
    expect(dateRangePresets({ today: "Heute" })[0].label).toBe("Heute");
  });

  it("lists the built-in presets with `presets`, and a pick sets the range", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker range presets onValueChange={onChange} />, { wrapper });
    const group = screen.getByRole("group", { name: "Presets" });
    expect(
      within(group)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Today", "Last 7 days", "Last 30 days", "This month", "Last month"]);
    const lastWeek = within(group).getByRole("button", { name: "Last 7 days" });
    await user.click(lastWeek);
    expect(onChange).toHaveBeenLastCalledWith(
      { startDate: jan(9), endDate: jan(15) },
      changeDetails,
    );
    // Uncontrolled, the picker keeps it and marks the preset that matches.
    expect(lastWeek).toHaveAttribute("aria-pressed", "true");
    expect(await day(jan(12))).toBeInTheDocument();
    expect((await day(jan(12))).parentElement?.className).toMatch(/alpha-weak/);
  });

  it("names the list and the built-in presets through `labels`", () => {
    render(
      <DatePicker
        range
        presets
        onValueChange={vi.fn()}
        labels={{ presets: "Schnellauswahl", presetRanges: { today: "Heute" } }}
      />,
      { wrapper },
    );
    const group = screen.getByRole("group", { name: "Schnellauswahl" });
    expect(within(group).getByRole("button", { name: "Heute" })).toBeInTheDocument();
    expect(within(group).getByRole("button", { name: "Last month" })).toBeInTheDocument();
  });

  it("takes presets of its own, and picks one from the keyboard", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const presets = [
      { label: "First week", range: () => ({ startDate: jan(1), endDate: jan(7) }) },
      // Ends given late first, and with times: the preset is still the days.
      {
        label: "Second week",
        range: () => ({ startDate: new Date(2026, 0, 14, 18), endDate: new Date(2026, 0, 8, 9) }),
      },
    ];
    render(<DatePicker range presets={presets} onValueChange={onChange} />, { wrapper });
    const second = screen.getByRole("button", { name: "Second week" });
    act(() => screen.getByRole("button", { name: "First week" }).focus());
    await user.tab();
    expect(second).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(
      { startDate: jan(8), endDate: jan(14) },
      changeDetails,
    );
    await user.keyboard(" ");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("disables a preset whose range breaks the picker's rules", () => {
    render(
      <DatePicker
        range
        presets
        onValueChange={vi.fn()}
        minDate={jan(1)}
        maxRange={10}
        isDateDisabled={(date) => date.getTime() === jan(3).getTime()}
      />,
      { wrapper },
    );
    const button = (name: string) => screen.getByRole("button", { name });
    expect(button("Today")).toBeEnabled();
    expect(button("Last 7 days")).toBeEnabled();
    // Past maxRange, and before minDate.
    expect(button("Last 30 days")).toBeDisabled();
    expect(button("Last month")).toBeDisabled();
    // Reaches across the blocked 3rd.
    expect(button("This month")).toBeDisabled();
  });

  it("follows `value` when controlled", async () => {
    const user = userEvent.setup();
    const Controlled = () => {
      const [range, setRange] = useState<DateRange>({
        startDate: jan(2),
        endDate: jan(3),
      });
      return <DatePicker range presets value={range} onValueChange={setRange} />;
    };
    render(<Controlled />, { wrapper });
    const today = screen.getByRole("button", { name: "Today" });
    expect(today).toHaveAttribute("aria-pressed", "false");
    await user.click(today);
    expect(today).toHaveAttribute("aria-pressed", "true");
    expect((await day(jan(15))).closest('[role="gridcell"]')).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("fills DateInput's fields and closes the picker", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateInput
        range
        id="trip"
        startLabel="From"
        endLabel="To"
        presets
        onValueChange={onChange}
      />,
      { wrapper },
    );
    const from = screen.getByRole("combobox", { name: "From" }) as HTMLInputElement;
    await user.click(from);
    await user.click(await screen.findByRole("button", { name: "Last 7 days" }));
    expect(onChange).toHaveBeenLastCalledWith(
      { startDate: jan(9), endDate: jan(15) },
      changeDetails,
    );
    await waitFor(() => expect(from).toHaveAttribute("aria-expanded", "false"));
    expect(from.value).toBe("Jan 9, 2026");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <DatePicker range months={2} presets value={{ startDate: jan(9), endDate: jan(15) }} />,
      { wrapper },
    );
    await day(jan(9));
    await expectNoAxeViolations(container);
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import type React from "react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Setting } from "../components/Setting";
import { Slider } from "../components/Slider";
import { Switch } from "../components/Switch";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";

/**
 * `<Slider variant="row">` is the whole pill as a slider: the label inside,
 * the value on the right, a fill to the value. It is still the native range
 * input underneath, so the keyboard and screen readers get the same slider.
 * `<Setting variant="pill">` is the matching row for other controls.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const Glow = (props: { formatValue?: (v: number) => string; step?: number; start?: number }) => {
  const [value, setValue] = useState(props.start ?? 57);
  return (
    <Slider
      variant="row"
      label="Glow"
      value={value}
      onValueChange={setValue}
      step={props.step}
      max={props.step ? 6.28 : 100}
      formatValue={props.formatValue}
    />
  );
};

describe("Slider variant row", () => {
  it("is a slider named by its label, with the value shown inside the row", () => {
    render(<Glow />, { wrapper });
    const slider = screen.getByRole("slider", { name: "Glow" }) as HTMLInputElement;
    expect(slider.value).toBe("57");
    expect(screen.getByText("57")).toBeInTheDocument();
  });

  it("fills to the value and follows a change", () => {
    const { container } = render(<Glow />, { wrapper });
    const fillWidth = () =>
      Math.round(
        Number.parseFloat(
          container.querySelector<HTMLElement>('[style*="width"]')?.style.width ?? "",
        ),
      );
    expect(fillWidth()).toBe(57);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "80" } });
    expect(screen.getByText("80")).toBeInTheDocument();
    expect(fillWidth()).toBe(80);
  });

  it("shows the value at its step, without float dust", () => {
    render(<Glow step={0.05} start={2.95} />, { wrapper });
    fireEvent.change(screen.getByRole("slider"), { target: { value: "0.30000000000000004" } });
    expect(screen.getByText("0.3")).toBeInTheDocument();
  });

  it("reads the formatted value to a screen reader", () => {
    render(<Glow formatValue={(v) => `${v}%`} />, { wrapper });
    expect(screen.getByText("57%")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "57%");
  });

  it("commits once a drag ends", () => {
    const onValueCommit = vi.fn();
    render(<Slider variant="row" label="Phase" defaultValue={10} onValueCommit={onValueCommit} />, {
      wrapper,
    });
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "40" } });
    fireEvent.pointerUp(slider);
    expect(onValueCommit).toHaveBeenCalledWith(40);
  });

  it("stacks with pill Setting rows without accessibility violations", async () => {
    const { container } = render(
      <div>
        <Setting variant="pill" label="Animate background">
          <Switch checked onCheckedChange={() => {}} />
        </Setting>
        <Slider variant="row" label="Motion speed" defaultValue={60} />
      </div>,
      { wrapper },
    );
    expect(screen.getByRole("switch", { name: "Animate background" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

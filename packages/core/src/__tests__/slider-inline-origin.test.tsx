import { fireEvent, render, screen } from "@testing-library/react";
import type React from "react";
import { describe, expect, it } from "vitest";
import { Slider } from "../components/Slider";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";

/**
 * Editor panels (Stack Photos): `origin` fills a bipolar control from its
 * zero, and `variant="inline"` puts label, track and value on one line so the
 * thumb never covers the label.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const fillOf = (container: HTMLElement) => {
  const style = (container.querySelector("[style*='--slider-fill-from']") as HTMLElement).style;
  return { start: style.getPropertyValue("--slider-fill-from"), width: style.width };
};

describe("Slider origin", () => {
  it("fills from the origin to the value, on either side", () => {
    const { container } = render(
      <Slider label="Exposure" min={-5} max={5} step={0.1} origin={0} defaultValue={2.5} />,
      { wrapper },
    );
    let fill = fillOf(container);
    expect(fill.start).toBe("50%");
    expect(fill.width).toBe("25%");

    fireEvent.change(screen.getByRole("slider", { name: "Exposure" }), {
      target: { value: "-2.5" },
    });
    fill = fillOf(container);
    expect(fill.start).toBe("25%");
    expect(fill.width).toBe("25%");
    // A tick marks the origin.
    expect(container.querySelector("[style*='--slider-origin']")).not.toBeNull();
  });

  it("fills from the start without an origin, as before", () => {
    const { container } = render(<Slider label="Grain" defaultValue={30} />, { wrapper });
    const fill = fillOf(container);
    expect(fill.start).toBe("0%");
    expect(fill.width).toBe("30%");
    expect(container.querySelector("[style*='--slider-origin']")).toBeNull();
  });
});

describe("Slider variant inline", () => {
  it("is one slider named by its label, with the value beside the track", async () => {
    const { container } = render(
      <Slider
        variant="inline"
        size="xs"
        label="Temperature"
        min={-100}
        max={100}
        origin={0}
        defaultValue={-12}
      />,
      { wrapper },
    );
    const slider = screen.getByRole("slider", { name: "Temperature" }) as HTMLInputElement;
    expect(slider.value).toBe("-12");
    expect(screen.getByText("-12")).toBeTruthy();
    // The label sits outside the track, so the thumb can't cover it.
    const label = screen.getByText("Temperature");
    const track = container.querySelector("[class*='sliderWrapper']") as HTMLElement;
    expect(track.contains(label)).toBe(false);
    await expectNoAxeViolations(container);
  });

  it("tints the row's fill with a tone, and leaves it grey without one", () => {
    const { container, rerender } = render(
      <Slider variant="row" label="Exposure" tone="brand" value={40} onValueChange={() => {}} />,
    );
    expect(container.querySelector("[class*='tone-brand']")).toBeTruthy();
    rerender(<Slider variant="row" label="Exposure" value={40} onValueChange={() => {}} />);
    expect(container.querySelector("[class*='tone-']")).toBeNull();
  });
});

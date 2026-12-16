import { fireEvent, render, screen } from "@testing-library/react";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Slider } from "../components/Slider";
import { LayoutProvider } from "../contexts/LayoutProvider";

/**
 * Touch drags tick at the points that mean something (an end, the origin),
 * never on every step; a mouse, the keys and `haptics={false}` get none.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

let vibrate: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vibrate = vi.fn();
  Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
});
afterEach(() => {
  Reflect.deleteProperty(navigator, "vibrate");
});

const drag = (slider: HTMLElement, values: number[], pointerType = "touch") => {
  fireEvent.pointerDown(slider, { pointerType });
  for (const v of values) fireEvent.change(slider, { target: { value: String(v) } });
};

describe("Slider haptics", () => {
  it("ticks on reaching an end, not on the steps between", () => {
    render(<Slider label="Volume" defaultValue={50} />, { wrapper });
    const slider = screen.getByRole("slider", { name: "Volume" });
    drag(slider, [60, 70, 80, 90]);
    expect(vibrate).not.toHaveBeenCalled();
    drag(slider, [100]);
    expect(vibrate).toHaveBeenCalledTimes(1);
    drag(slider, [0]);
    expect(vibrate).toHaveBeenCalledTimes(2);
  });

  it("ticks on landing on or crossing the origin", () => {
    render(<Slider label="Exposure" min={-5} max={5} origin={0} defaultValue={2} />, { wrapper });
    const slider = screen.getByRole("slider", { name: "Exposure" });
    drag(slider, [1, 0]);
    expect(vibrate).toHaveBeenCalledTimes(1);
    drag(slider, [-1, -2]);
    expect(vibrate).toHaveBeenCalledTimes(1);
    drag(slider, [3]);
    expect(vibrate).toHaveBeenCalledTimes(2);
  });

  it("stays quiet with a mouse or with haptics off", () => {
    const { unmount } = render(<Slider label="Volume" defaultValue={50} />, { wrapper });
    drag(screen.getByRole("slider", { name: "Volume" }), [100], "mouse");
    expect(vibrate).not.toHaveBeenCalled();
    unmount();
    render(<Slider label="Volume" defaultValue={50} haptics={false} />, { wrapper });
    drag(screen.getByRole("slider", { name: "Volume" }), [100]);
    expect(vibrate).not.toHaveBeenCalled();
  });
});

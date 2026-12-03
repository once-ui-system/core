import { fireEvent, render, screen } from "@testing-library/react";
import type React from "react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "../components/ColorPicker";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { formatColor, parseHsva } from "../internal/colorPickerMath";
import { expectNoAxeViolations } from "../test/axe";

/**
 * ColorPicker: a saturation/brightness area, hue and opacity tracks (each a
 * keyboard slider), a value field in HEX, RGB or OKLCH, and swatches. It
 * reports the colour in the chosen format.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

const slider = (name: string) => screen.getByRole("slider", { name, hidden: true });
const valueField = () =>
  document.querySelector<HTMLInputElement>("input[id$='-value']") as HTMLInputElement;

describe("colour math", () => {
  it("round-trips hex, and writes rgb and oklch", () => {
    const red = parseHsva("#ff0000");
    expect(red).toBeDefined();
    expect(formatColor(red!, "hex")).toBe("#ff0000");
    expect(formatColor(red!, "rgb")).toBe("rgb(255, 0, 0)");
    expect(formatColor(red!, "oklch")).toBe("oklch(62.8% 0.258 29.2)");
    expect(formatColor({ ...red!, a: 0.5 }, "rgb")).toBe("rgba(255, 0, 0, 0.5)");
  });

  it("keeps the hue for a grey", () => {
    expect(parseHsva("#808080", 200)?.h).toBe(200);
  });
});

describe("ColorPicker", () => {
  it("moves the hue with the arrow keys and reports hex", () => {
    const onValueChange = vi.fn();
    render(<ColorPicker defaultValue="#ff0000" onValueChange={onValueChange} />, { wrapper });
    const hue = slider("Hue");
    expect(hue).toHaveAttribute("aria-valuenow", "0");
    fireEvent.keyDown(hue, { key: "ArrowRight", shiftKey: true });
    expect(hue).toHaveAttribute("aria-valuenow", "15");
    expect(onValueChange).toHaveBeenLastCalledWith("#ff4000");
  });

  it("takes a typed colour in any format on Enter", () => {
    const onValueChange = vi.fn();
    render(<ColorPicker defaultValue="#000000" onValueChange={onValueChange} />, { wrapper });
    fireEvent.change(valueField(), { target: { value: "rgb(0, 128, 255)" } });
    fireEvent.keyDown(valueField(), { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("#0080ff");
  });

  it("switches format and reports the colour in it", () => {
    const onValueChange = vi.fn();
    render(<ColorPicker defaultValue="#ff0000" onValueChange={onValueChange} />, { wrapper });
    fireEvent.click(screen.getByRole("tab", { name: "RGB", hidden: true }));
    expect(onValueChange).toHaveBeenLastCalledWith("rgb(255, 0, 0)");
    // RGB edits each channel in its own field.
    expect(screen.getByLabelText("Red")).toHaveValue("255");
    expect(screen.getByLabelText("Green")).toHaveValue("0");
  });

  it("in RGB, takes a typed channel and steps it with the arrow keys", () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        defaultValue="#ff0000"
        format="rgb"
        supportAlpha
        onValueChange={onValueChange}
      />,
      { wrapper },
    );
    const green = screen.getByLabelText("Green");
    fireEvent.change(green, { target: { value: "128" } });
    fireEvent.keyDown(green, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("rgb(255, 128, 0)");
    fireEvent.keyDown(screen.getByLabelText("Opacity", { selector: "input" }), {
      key: "ArrowDown",
      shiftKey: true,
    });
    expect(onValueChange).toHaveBeenLastCalledWith("rgba(255, 128, 0, 0.9)");
  });

  it("shows opacity only with supportAlpha", () => {
    const onValueChange = vi.fn();
    const { unmount } = render(<ColorPicker defaultValue="#ff0000" />, { wrapper });
    expect(screen.queryByRole("slider", { name: "Opacity", hidden: true })).toBeNull();
    unmount();

    render(<ColorPicker supportAlpha defaultValue="#ff0000" onValueChange={onValueChange} />, {
      wrapper,
    });
    fireEvent.keyDown(slider("Opacity"), { key: "Home" });
    expect(onValueChange).toHaveBeenLastCalledWith("#ff000000");
  });

  it("picks a swatch", () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker themeSwatches={false} swatches={["#123456"]} onValueChange={onValueChange} />,
      { wrapper },
    );
    fireEvent.click(screen.getByRole("button", { name: "#123456", hidden: true }));
    expect(onValueChange).toHaveBeenLastCalledWith("#123456");
  });

  it("follows its value prop", () => {
    const Controlled = () => {
      const [value, setValue] = useState("#ff0000");
      return (
        <>
          <ColorPicker value={value} onValueChange={setValue} />
          <button type="button" onClick={() => setValue("#00ff00")}>
            Green
          </button>
        </>
      );
    };
    render(<Controlled />, { wrapper });
    fireEvent.click(screen.getByText("Green"));
    expect(valueField().value).toBe("#00ff00");
    expect(slider("Hue")).toHaveAttribute("aria-valuenow", "120");
  });

  it("has no axe violations", async () => {
    const { container } = render(<ColorPicker supportAlpha swatches={["#123456"]} />, {
      wrapper,
    });
    await expectNoAxeViolations(container);
  });
});

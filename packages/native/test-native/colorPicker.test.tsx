import { describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { ColorPicker } from "../src/components/ColorPicker";
import { formatColor, parseHsva } from "../src/components/colorPickerMath";
import { ThemeProvider } from "../src/theme";

async function mount(props: Partial<Parameters<typeof ColorPicker>[0]> = {}) {
  const onValueChange = jest.fn();
  const onValueCommit = jest.fn();
  await render(
    <ThemeProvider theme="dark">
      <ColorPicker
        defaultValue="#ff0000"
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
        {...props}
      />
    </ThemeProvider>,
  );
  return { onValueChange, onValueCommit };
}

describe("colorPickerMath", () => {
  it("round-trips hex, rgb and oklch", () => {
    const red = parseHsva("#ff0000");
    expect(red).toBeTruthy();
    if (!red) return;
    expect(formatColor(red, "hex")).toBe("#ff0000");
    expect(formatColor(red, "rgb")).toBe("rgb(255, 0, 0)");
    expect(formatColor({ ...red, a: 0.5 }, "rgb")).toBe("rgba(255, 0, 0, 0.5)");
    const fromOklch = parseHsva(formatColor(red, "oklch"));
    expect(fromOklch && formatColor(fromOklch, "hex")).toBe("#ff0000");
  });
});

describe("ColorPicker", () => {
  it("shows the value and switches format", async () => {
    const { onValueCommit } = await mount();
    expect(screen.getByDisplayValue("#ff0000")).toBeTruthy();
    await fireEvent.press(screen.getByText("RGB"));
    expect(onValueCommit).toHaveBeenLastCalledWith("rgb(255, 0, 0)");
    expect(screen.getByDisplayValue("rgb(255, 0, 0)")).toBeTruthy();
  });

  it("takes a typed colour on submit", async () => {
    const { onValueCommit } = await mount();
    const field = screen.getByTestId("color-picker-field");
    await fireEvent.changeText(field, "#00ff00");
    await fireEvent(field, "submitEditing");
    expect(onValueCommit).toHaveBeenLastCalledWith("#00ff00");
  });

  it("steps the hue for a screen reader and picks a swatch", async () => {
    const { onValueCommit } = await mount({ themeSwatches: false, swatches: ["#0000ff"] });
    await fireEvent(screen.getByTestId("color-picker-hue"), "accessibilityAction", {
      nativeEvent: { actionName: "increment" },
    });
    expect(onValueCommit).toHaveBeenLastCalledWith("#ff2a00");
    await fireEvent.press(screen.getByLabelText("#0000ff"));
    expect(onValueCommit).toHaveBeenLastCalledWith("#0000ff");
  });

  it("drags the area", async () => {
    const { onValueChange, onValueCommit } = await mount();
    const area = screen.getByTestId("color-picker-area");
    await fireEvent(area, "layout", { nativeEvent: { layout: { width: 200, height: 160 } } });
    const touch = (x: number, y: number) => ({
      nativeEvent: {
        pageX: x,
        pageY: y,
        locationX: x,
        locationY: y,
        touches: [{}],
        changedTouches: [{}],
      },
      touchHistory: {
        numberActiveTouches: 1,
        indexOfSingleActiveTouch: 0,
        mostRecentTimeStamp: 50,
        touchBank: [
          {
            touchActive: true,
            startPageX: 0,
            startPageY: 0,
            startTimeStamp: 0,
            currentPageX: x,
            currentPageY: y,
            currentTimeStamp: 50,
            previousPageX: 0,
            previousPageY: 0,
            previousTimeStamp: 0,
          },
        ],
      },
    });
    const call = (name: string, e: unknown) =>
      act(() => void (area.props[name] as (e: unknown) => void)(e));
    await call("onResponderGrant", touch(0, 0));
    await call("onResponderMove", touch(100, 80));
    await call("onResponderRelease", touch(0, 160));
    expect(onValueChange).toHaveBeenCalled();
    expect(onValueCommit).toHaveBeenLastCalledWith("#000000");
  });
});

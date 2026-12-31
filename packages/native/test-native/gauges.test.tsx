import { describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { LinearGauge, RadialGauge, Text } from "../src";
import { ThemeProvider } from "../src/theme";

const themed = (node: ReactNode) => <ThemeProvider theme="dark">{node}</ThemeProvider>;
const lit = () => screen.queryAllByTestId("tick-on", { includeHiddenElements: true }).length;
const unlit = () => screen.queryAllByTestId("tick-off", { includeHiddenElements: true }).length;

describe("RadialGauge", () => {
  it("lights its share of the ticks and says its value", async () => {
    await render(themed(<RadialGauge value={50} unit="%" line={{ count: 40 }} edgePad={2} />));
    expect(lit()).toBe(18);
    expect(unlit()).toBe(18);
    const gauge = screen.getByRole("progressbar", { name: "Gauge" });
    expect(gauge.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 50, text: "50%" });
    expect(screen.getByText("50")).toBeTruthy();
  });

  it("shows children in place of the value, and keeps a value past 100 on the ring", async () => {
    await render(
      themed(
        <RadialGauge value={140} line={{ count: 10 }} aria-label="Load">
          <Text>Full</Text>
        </RadialGauge>,
      ),
    );
    expect(screen.queryByText("140")).toBeNull();
    expect(lit()).toBe(10);
  });

  it("lights up one tick at a time", async () => {
    jest.useFakeTimers();
    const view = await render(themed(<RadialGauge value={0} line={{ count: 10 }} />));
    await view.rerender(themed(<RadialGauge value={30} line={{ count: 10 }} />));
    expect(lit()).toBe(0);
    await act(() => void jest.advanceTimersByTime(20));
    expect(lit()).toBe(1);
    for (let i = 0; i < 5; i++) await act(() => void jest.advanceTimersByTime(20));
    expect(lit()).toBe(3);
    jest.useRealTimers();
  });
});

describe("LinearGauge", () => {
  it("draws once it knows its width, with a label at every quarter", async () => {
    await render(themed(<LinearGauge value={25} line={{ count: 8 }} labels="percentage" />));
    expect(lit()).toBe(0);
    await fireEvent(screen.getByTestId("gauge-ticks"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 40 } },
    });
    expect(lit()).toBe(2);
    expect(unlit()).toBe(6);
    expect(screen.getByText("75%")).toBeTruthy();
  });
});

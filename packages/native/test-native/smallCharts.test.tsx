import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { BarChart, BreakdownList, PieChart, Sparkline } from "../src";
import { makeValueFormatter } from "../src/components/charts/valueFormat";
import { ThemeProvider } from "../src/theme";

const wrap = (node: ReactNode) => render(<ThemeProvider theme="dark">{node}</ThemeProvider>);
const layout = (width: number, height: number) => ({
  nativeEvent: { layout: { x: 0, y: 0, width, height } },
});

interface Spend {
  name: string;
  value: number;
}
const SPEND: Spend[] = [
  { name: "Rent", value: 300 },
  { name: "Staff", value: 600 },
  { name: "Coffee", value: 100 },
];

describe("Sparkline", () => {
  it("is one image, read as a summary of its values", async () => {
    await wrap(<Sparkline data={[120, 90, 360, 340]} testID="s" />);
    expect(screen.getByRole("image").props.accessibilityLabel).toBe(
      "Trend from 120 to 340, high 360, low 90",
    );
  });

  it("reads rows by key, writes the summary in valueFormat, and takes its own words", async () => {
    const view = await wrap(
      <Sparkline
        data={[
          { day: "Mon", rate: 0.2 },
          { day: "Tue", rate: 0.42 },
        ]}
        valueFormat="percent"
      />,
    );
    expect(screen.getByLabelText("Trend from 20% to 42%, high 42%")).toBeTruthy();
    await view.rerender(
      <ThemeProvider theme="dark">
        <Sparkline data={[]} aria-label="Visits this week" />
      </ThemeProvider>,
    );
    expect(screen.getByLabelText("Visits this week")).toBeTruthy();
  });

  it("draws once it knows its width", async () => {
    await wrap(<Sparkline data={[1, 2, 3]} variant="bar" testID="s" />);
    const box = screen.getByTestId("s");
    expect(box.children).toHaveLength(0);
    await fireEvent(box, "layout", layout(90, 32));
    expect(screen.getByTestId("s").children).toHaveLength(1);
  });
});

describe("PieChart", () => {
  const pie = async (node: ReactNode) => {
    await wrap(node);
    await fireEvent(screen.getByTestId("pie-plot"), "layout", layout(300, 200));
  };

  it("reads every slice with its share, and names them in the legend", async () => {
    await pie(<PieChart data={SPEND} testID="pie" />);
    expect(screen.getByLabelText("Rent 300, 30%; Staff 600, 60%; Coffee 100, 10%")).toBeTruthy();
    expect(screen.getByText("Coffee")).toBeTruthy();
  });

  it("shows a slice's value on a tap and hides it on the next", async () => {
    await pie(
      <PieChart
        data={SPEND}
        testID="pie"
        legend={{ display: false }}
        ring={{ inner: 50, outer: 80 }}
        valueFormat={(v) => `${v} Ft`}
      />,
    );
    await fireEvent.press(screen.getByTestId("slice-1"));
    expect(screen.getByText("600 Ft")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("slice-1"));
    expect(screen.queryByText("600 Ft")).toBeNull();
  });

  it("sorts largest first, keeps each colour, and still draws a tiny share", async () => {
    const rows = [
      { name: "Tiny", value: 1 },
      { name: "Big", value: 900 },
    ];
    await pie(<PieChart data={rows} testID="pie" />);
    const colour = (i: number) => screen.getByTestId(`slice-${i}`).props.stroke;
    const [tiny, big] = [colour(0), colour(1)];
    await screen.rerender(
      <ThemeProvider theme="dark">
        <PieChart data={rows} testID="pie" sort ring={{ inner: 60, outer: 80 }} />
      </ThemeProvider>,
    );
    expect(screen.getByLabelText("Big 900, 100%; Tiny 1, 0%")).toBeTruthy();
    expect([colour(0), colour(1)]).toEqual([big, tiny]);
    expect(screen.getByTestId("slice-1").props.d).toBeTruthy();
  });

  it("draws one slice as a whole circle and skips rows without a size", async () => {
    await pie(
      <PieChart
        data={[
          { name: "All", value: 5 },
          { name: "None", value: 0 },
        ]}
        testID="pie"
      />,
    );
    expect(screen.getByTestId("slice-0").props.d).toMatch(/A.*A/);
    expect(screen.queryByTestId("slice-1")).toBeNull();
  });
});

describe("BreakdownList", () => {
  it("ranks the rows, folds the rest and writes each share", async () => {
    await wrap(<BreakdownList data={SPEND} nameKey="name" limit={1} showShare />);
    expect(screen.getByLabelText("Staff, 600, 60%")).toBeTruthy();
    expect(screen.getByLabelText("Other, 400, 40%")).toBeTruthy();
    expect(screen.queryByText("Rent")).toBeNull();
    const width = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).width;
    expect(width("bar-0")).toBe("100%");
    expect(Number.parseFloat(String(width("bar-1")))).toBeCloseTo(66.67, 1);
  });

  it("hands the pressed row back, and only rows that lead somewhere are buttons", async () => {
    const onRowPress = jest.fn();
    await wrap(<BreakdownList data={SPEND} nameKey="name" limit={2} onRowPress={onRowPress} />);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    await fireEvent.press(screen.getByText("Rent"));
    expect(onRowPress).toHaveBeenCalledWith(SPEND[0]);
  });
});

describe("valueFormat", () => {
  it("writes numbers as core does", () => {
    expect(makeValueFormatter(undefined)(12400.456)).toBe("12,400.46");
    expect(makeValueFormatter("compact")(12400)).toBe("12.4K");
    expect(makeValueFormatter("percent")(0.42)).toBe("42%");
    expect(makeValueFormatter("number", "not a locale")(1000)).toBe("1,000");
  });

  it("writes compact numbers itself where the engine's Intl cannot", () => {
    const spy = jest
      .spyOn(Intl.NumberFormat.prototype, "resolvedOptions")
      .mockReturnValue({} as Intl.ResolvedNumberFormatOptions);
    const write = makeValueFormatter("compact");
    expect([950, 12400, -1200, 999960, 2500000].map(write)).toEqual([
      "950",
      "12.4K",
      "-1.2K",
      "1M",
      "2.5M",
    ]);
    spy.mockRestore();
  });

  it("writes a BarChart's rows", async () => {
    await wrap(
      <BarChart
        data={[{ month: "Jan", sales: 1200 }]}
        series={{ key: "sales" }}
        valueFormat={(v) => `€${v}`}
        testID="bars"
      />,
    );
    await fireEvent(screen.getByTestId("bars-plot"), "layout", layout(300, 200));
    expect(screen.getByLabelText("Jan: sales €1200")).toBeTruthy();
  });
});

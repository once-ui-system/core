import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { LineChart } from "../modules/data/LineChart";

const data = ["Mon", "Tue", "Wed"].map((day, i) => ({ day, visitors: [120, 180, 150][i] }));

const valueLabels = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("span")).filter((el) => /^\d+$/.test(el.textContent ?? ""));

describe("value axis side", () => {
  it("puts the value labels on the left by default and on the right with reverseY", () => {
    const left = render(
      <LayoutProvider>
        <LineChart data={data} xKey="day" series={{ key: "visitors" }} />
      </LayoutProvider>,
    );
    const leftLabels = valueLabels(left.container);
    expect(leftLabels.length).toBeGreaterThan(0);
    for (const el of leftLabels) expect(el.style.right).not.toBe("");
    left.unmount();

    const right = render(
      <LayoutProvider>
        <LineChart data={data} xKey="day" series={{ key: "visitors" }} reverseY />
      </LayoutProvider>,
    );
    const rightLabels = valueLabels(right.container);
    expect(rightLabels.length).toBeGreaterThan(0);
    for (const el of rightLabels) {
      expect(el.style.right).toBe("");
      expect(Number.parseFloat(el.style.left)).toBeGreaterThan(50);
    }
  });
});

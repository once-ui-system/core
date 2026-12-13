import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LayoutProvider } from "../contexts/LayoutProvider.js";
import { Button, LiquidGlass } from "../index.js";
import { bezelWidth, displacementMap, refractsBackdrop } from "../internal/liquidGlass.js";

const at = (map: ReturnType<typeof displacementMap>, x: number, y: number) => {
  const i = (y * map.width + x) * 4;
  return [map.data[i], map.data[i + 1]];
};

describe("liquid glass displacement map", () => {
  const shape = { width: 200, height: 56, radius: 28 };
  const map = displacementMap(shape);

  it("leaves the middle clear", () => {
    expect(at(map, 100, 28)).toEqual([128, 128]);
  });

  it("points inward at the rim, strongest at the edge", () => {
    const [leftR] = at(map, 1, 28);
    const [rightR] = at(map, 198, 28);
    const [, topG] = at(map, 100, 0);
    const [, bottomG] = at(map, 100, 55);
    // Left edge samples to the right (R above 128), right edge to the left.
    expect(leftR).toBeGreaterThan(200);
    expect(rightR).toBeLessThan(56);
    expect(topG).toBeGreaterThan(200);
    expect(bottomG).toBeLessThan(56);
    // Eases off going in.
    expect(at(map, 8, 28)[0]).toBeLessThan(leftR);
  });

  it("keeps the bezel within the shape", () => {
    expect(bezelWidth(shape)).toBeLessThanOrEqual(28);
    expect(bezelWidth({ width: 40, height: 40, radius: 8 })).toBeGreaterThanOrEqual(4);
  });
});

describe("LiquidGlass and Button glass", () => {
  it("draws CSS glass and no SVG filter where the browser can't refract (jsdom)", () => {
    expect(refractsBackdrop()).toBe(false);
    const { container } = render(
      <LiquidGlass as="nav" aria-label="Main" radius="full">
        <Button variant="glass" label="Book" />
      </LiquidGlass>,
      { wrapper: LayoutProvider },
    );
    const nav = container.querySelector("nav");
    expect(nav?.className).toMatch(/glass/);
    expect(nav?.className).not.toMatch(/refract/);
    expect(container.querySelector("button")?.className).toMatch(/glass/);
    expect(document.querySelector("filter")).toBeNull();
  });
});

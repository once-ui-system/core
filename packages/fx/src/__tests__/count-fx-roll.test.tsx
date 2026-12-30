import { LayoutProvider } from "@once-ui-system/core";
import { act, render, screen } from "@testing-library/react";
import type React from "react";
import { describe, expect, it } from "vitest";
import { CountFx } from "../CountFx.js";
import { buildRollTokens } from "../internal/RollDigits.js";
import { expectNoAxeViolations } from "../test/axe.js";
import {
  controlAnimationFrames,
  installIntersectingObserver,
  mockReducedMotion,
} from "../test/fxTestUtils.js";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

/** The digit each wheel's strip is turned to, read from its transform (one step is 1.25em). */
const wheelDigits = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll<HTMLElement>("[aria-hidden='true'] > span > span:last-child"),
  )
    .filter((strip) => strip.children.length === 11)
    .map((strip) => {
      const match = strip.style.transform.match(/translate3d\(0(?:px)?, (-?[\d.]+)em/);
      const steps = match ? -Number(match[1]) / 1.25 : 0;
      return (((Math.round(steps) % 10) + 10) % 10) + 0;
    });

/**
 * `effect="roll"`: a wheel per digit, driven from script each frame. The
 * accessible text is the number; the wheels land on its digits; reduced
 * motion jumps straight there; `from` waits for the number to be on screen.
 */
describe("CountFx roll", () => {
  it("reads the number, not the wheels", async () => {
    const { container } = render(<CountFx value={1284} separator="," effect="roll" />, {
      wrapper,
    });
    expect(screen.getByText("1,284")).toBeInTheDocument();
    expect(wheelDigits(container)).toEqual([1, 2, 8, 4]);
    await expectNoAxeViolations(container);
  });

  it("lays out a column only one end has, for both ends", () => {
    const tokens = buildRollTokens("1,307", "24,860");
    const digits = tokens.filter((token) => token.kind === "digit");
    expect(digits).toHaveLength(5);
    expect(digits[0]).toMatchObject({ place: 4, inFrom: false, inTo: true });
    expect(digits[4]).toMatchObject({ place: 0, inFrom: true, inTo: true });
  });

  it("rolls every wheel onto the new digits", () => {
    const frames = controlAnimationFrames();
    const { container, rerender } = render(
      <CountFx value={1307} separator="," effect="roll" duration={160} />,
      { wrapper },
    );
    rerender(<CountFx value={24860} separator="," effect="roll" duration={160} />);
    act(() => frames.step(12));
    expect(frames.pending()).toHaveLength(0);
    expect(wheelDigits(container)).toEqual([2, 4, 8, 6, 0]);
    expect(screen.getByText("24,860")).toBeInTheDocument();
  });

  it("jumps straight to the value under reduced motion", () => {
    mockReducedMotion(true);
    const frames = controlAnimationFrames();
    const { container, rerender } = render(<CountFx value={5} effect="roll" />, { wrapper });
    rerender(<CountFx value={42} effect="roll" />);
    expect(frames.request).not.toHaveBeenCalled();
    expect(wheelDigits(container)).toEqual([4, 2]);
    mockReducedMotion(false);
  });

  it("with `from`, starts there and counts once on screen", () => {
    installIntersectingObserver(true);
    const frames = controlAnimationFrames();
    const { container } = render(<CountFx value={90} from={10} effect="roll" duration={160} />, {
      wrapper,
    });
    act(() => frames.step(12));
    expect(wheelDigits(container)).toEqual([9, 0]);
  });

  it("turns back one step when told to go down (a countdown wrapping 00 to 59)", () => {
    const frames = controlAnimationFrames();
    const pad = (n: number) => String(Math.round(n)).padStart(2, "0");
    const { container, rerender } = render(
      <CountFx value={0} format={pad} effect="roll" direction="down" duration={160} />,
      { wrapper },
    );
    rerender(<CountFx value={59} format={pad} effect="roll" direction="down" duration={160} />);
    act(() => frames.step(2));
    // The ones wheel is between 0 and 9 on its way down, not climbing 1, 2, 3.
    const strips = Array.from(container.querySelectorAll<HTMLElement>("span")).filter(
      (el) => el.children.length === 11,
    );
    const ones = strips[strips.length - 1];
    const em = -Number(ones.style.transform.match(/translate3d\(0(?:px)?, (-?[\d.]+)em/)?.[1]);
    expect(em / 1.25).toBeGreaterThan(9);
    act(() => frames.step(12));
    expect(wheelDigits(container)).toEqual([5, 9]);
  });

  it("keeps one wheel per digit when the value changes before the roll lands", () => {
    const frames = controlAnimationFrames();
    const { container, rerender } = render(<CountFx value={10} effect="roll" duration={260} />, {
      wrapper,
    });
    for (const value of [37, 64, 12, 58, 41]) {
      rerender(<CountFx value={value} effect="roll" duration={260} />);
      expect(wheelDigits(container)).toHaveLength(2);
      act(() => frames.step(2));
    }
    act(() => frames.step(24));
    expect(wheelDigits(container)).toEqual([4, 1]);
  });

  it("keeps the decimals of the numbers it runs between when cut short", () => {
    const frames = controlAnimationFrames();
    const { container, rerender } = render(<CountFx value={9.99} effect="roll" duration={260} />, {
      wrapper,
    });
    rerender(<CountFx value={8.33} effect="roll" duration={260} />);
    act(() => frames.step(4));
    rerender(<CountFx value={9.99} effect="roll" duration={260} />);
    expect(wheelDigits(container)).toHaveLength(3);
    act(() => frames.step(24));
    expect(wheelDigits(container)).toEqual([9, 9, 9]);
  });
});

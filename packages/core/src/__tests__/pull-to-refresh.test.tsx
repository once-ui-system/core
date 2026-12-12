import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PullToRefresh } from "../components/PullToRefresh";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";

const touch = (target: Element, type: string, y: number) => {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, "touches", {
    value: type === "touchend" ? [] : [{ clientX: 50, clientY: y }],
  });
  target.dispatchEvent(event);
  return event;
};

const pull = (target: Element, dy: number, steps = 10) => {
  touch(target, "touchstart", 100);
  let last: Event | undefined;
  for (let i = 1; i <= steps; i++) last = touch(target, "touchmove", 100 + (dy * i) / steps);
  touch(target, "touchend", 100 + dy);
  return last;
};

const setup = (onRefresh: () => unknown) =>
  render(
    <LayoutProvider>
      <PullToRefresh onRefresh={onRefresh}>
        <p>Bookings</p>
      </PullToRefresh>
    </LayoutProvider>,
  );

afterEach(() => {
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
});

describe("PullToRefresh", () => {
  it("refreshes when pulled past the threshold, and holds a spinner until it settles", async () => {
    let settle: () => void = () => {};
    const onRefresh = vi.fn(() => new Promise<void>((resolve) => (settle = resolve)));
    setup(onRefresh);
    const moved = pull(screen.getByText("Bookings"), 200);
    expect(moved?.defaultPrevented).toBe(true);
    expect(onRefresh).toHaveBeenCalledTimes(1);
    await act(async () => {});
    expect(screen.getByRole("status")).toHaveTextContent("Refreshing");
    await act(async () => settle());
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("springs back from a short pull without refreshing", () => {
    const onRefresh = vi.fn();
    setup(onRefresh);
    pull(screen.getByText("Bookings"), 60);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("leaves the gesture to scrolling when the page is not at the top", () => {
    const onRefresh = vi.fn();
    setup(onRefresh);
    Object.defineProperty(window, "scrollY", { configurable: true, value: 300 });
    const moved = pull(screen.getByText("Bookings"), 200);
    expect(moved?.defaultPrevented).toBe(false);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("ignores pushes up", () => {
    const onRefresh = vi.fn();
    setup(onRefresh);
    pull(screen.getByText("Bookings"), -200);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("has no axe violations", async () => {
    const { container } = setup(() => {});
    await expectNoAxeViolations(container);
  });
});

import { act, render, screen } from "@testing-library/react";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Drawer } from "../components/Drawer";
import { resetScrollLockState } from "../components/ScrollLock";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { resetDialogState } from "../test/dialogTestUtils";

type DrawerProps = React.ComponentProps<typeof Drawer>;

const open = (props: Partial<DrawerProps> = {}) => {
  vi.useFakeTimers();
  const onClose = vi.fn();
  render(
    <LayoutProvider>
      <Drawer open onClose={onClose} title="More" {...props}>
        {props.children ?? <p>Places</p>}
      </Drawer>
    </LayoutProvider>,
  );
  act(() => vi.advanceTimersByTime(32)); // two frames: the entrance waits for a painted closed state
  const panel = screen.getByRole("dialog");
  Object.defineProperty(panel, "offsetHeight", { configurable: true, value: 400 });
  Object.defineProperty(panel, "offsetWidth", { configurable: true, value: 300 });
  return { panel, onClose };
};

/** A touch event jsdom can dispatch: it has no Touch constructor. */
const touch = (target: Element, type: string, x: number, y: number, timeStamp: number) => {
  const event = new Event(type, { bubbles: true, cancelable: true });
  const point = { clientX: x, clientY: y, target };
  Object.defineProperty(event, "touches", { value: type === "touchend" ? [] : [point] });
  Object.defineProperty(event, "timeStamp", { value: timeStamp });
  target.dispatchEvent(event);
  return event;
};

/** Drag from (x, y) by (dx, dy) in `steps` moves of 16ms each, then let go. */
const drag = (target: Element, dx: number, dy: number, steps = 10, x = 100, y = 100) => {
  touch(target, "touchstart", x, y, 0);
  const moves = [];
  for (let i = 1; i <= steps; i++) {
    moves.push(touch(target, "touchmove", x + (dx * i) / steps, y + (dy * i) / steps, i * 16));
  }
  touch(target, "touchend", x + dx, y + dy, steps * 16 + 16);
  return moves;
};

beforeEach(() => {
  resetScrollLockState();
  resetDialogState();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Drawer: swipe to close", () => {
  it("closes a bottom drawer pulled down past a third of its height", () => {
    const { panel, onClose } = open({ side: "bottom" });
    const moves = drag(screen.getByText("Places"), 0, 180, 20);
    expect(moves.at(-1)?.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(panel.style.transform).toContain("translateY(calc(100%");
  });

  it("closes on a short, fast flick", () => {
    const { onClose } = open({ side: "bottom" });
    drag(screen.getByText("Places"), 0, 60, 3);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("springs back from a short, slow pull", () => {
    const { panel, onClose } = open({ side: "bottom" });
    drag(screen.getByText("Places"), 0, 60, 30);
    expect(onClose).not.toHaveBeenCalled();
    expect(panel.style.transform).toBe("");
  });

  it("leaves pushes away from the edge and sideways drags alone", () => {
    const { onClose } = open({ side: "bottom" });
    drag(screen.getByText("Places"), 0, -200, 10);
    drag(screen.getByText("Places"), 200, 20, 10);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("lets scrolled content scroll back first", () => {
    const { onClose } = open({
      side: "bottom",
      children: (
        <div data-testid="list" style={{ overflowY: "auto" }}>
          Places
        </div>
      ),
    });
    const list = screen.getByTestId("list");
    Object.defineProperty(list, "scrollHeight", { configurable: true, value: 1000 });
    Object.defineProperty(list, "clientHeight", { configurable: true, value: 300 });
    list.scrollTop = 120;
    drag(list, 0, 200, 10);
    expect(onClose).not.toHaveBeenCalled();
    list.scrollTop = 0;
    drag(list, 0, 200, 10);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("keeps text fields' own drags", () => {
    const { onClose } = open({ side: "bottom", children: <input aria-label="Name" /> });
    drag(screen.getByLabelText("Name"), 0, 200, 10);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("is off for side drawers unless asked, and pushes toward their edge when on", () => {
    const first = open({ side: "right" });
    drag(screen.getByText("Places"), 200, 0, 10);
    expect(first.onClose).not.toHaveBeenCalled();
  });

  it("closes a right drawer swiped right with swipeToClose", () => {
    const { onClose } = open({ side: "right", swipeToClose: true });
    drag(screen.getByText("Places"), 200, 0, 10);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows a grab bar on a bottom drawer, and none with handle={false}", () => {
    open({ side: "bottom" });
    expect(document.querySelector("[data-drawer-handle]")).not.toBeNull();
  });

  it("drops the grab bar when asked", () => {
    open({ side: "bottom", handle: false });
    expect(document.querySelector("[data-drawer-handle]")).toBeNull();
  });
});

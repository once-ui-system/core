import { act, render as baseRender, screen } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { MascotLoader } from "../modules/ai/MascotLoader";
import { expectNoAxeViolations } from "../test/axe";

const wrapper = ({ children }: { children: ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);
const render = (ui: ReactElement) => baseRender(ui, { wrapper });

afterEach(() => {
  vi.useRealTimers();
});

describe("MascotLoader", () => {
  it("is one status region named Loading, with the mascot hidden from screen readers", async () => {
    const { container } = render(<MascotLoader seed="stack" />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Loading");
    expect(status.getAttribute("data-phase")).toBe("hop");
    expect(screen.queryByRole("img")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("settles to wait after waitAfter and only then shows the status line", () => {
    vi.useFakeTimers();
    render(<MascotLoader waitAfter={1000} status="Still opening your workspace" />);
    const status = screen.getByRole("status");
    expect(status.textContent).not.toContain("Still opening");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(status.getAttribute("data-phase")).toBe("wait");
    expect(status.textContent).toContain("Still opening your workspace");
  });

  it("spins the mascot only while it hops", () => {
    vi.useFakeTimers();
    const { container } = render(<MascotLoader waitAfter={1000} />);
    expect(container.querySelectorAll('[data-loader-motion="spin"]')).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(container.querySelector("[data-loader-motion]")).toBeNull();
  });

  it("jumps when done and calls onComplete once it lands", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { rerender } = render(<MascotLoader onComplete={onComplete} />);
    rerender(<MascotLoader done onComplete={onComplete} />);
    expect(screen.getByRole("status").getAttribute("data-phase")).toBe("arrive");
    expect(onComplete).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("sizes the mascot from a number in px", () => {
    render(<MascotLoader size={96} />);
    const style = screen.getByRole("status").getAttribute("style") ?? "";
    expect(style).toContain("--mascot-loader-size: 96px");
  });
});

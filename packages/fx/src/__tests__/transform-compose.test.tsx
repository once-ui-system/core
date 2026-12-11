import { LayoutProvider } from "@once-ui-system/core";
import { render as baseRender, fireEvent } from "@testing-library/react";
import { createRef, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { FlipFx } from "../FlipFx.js";
import { TiltFx } from "../TiltFx.js";
import { TypeFx } from "../TypeFx.js";

/**
 * Ported from 2.2's `breakpoint-transform-border.test.tsx` (#184): an
 * effect's own `transform` replaced the translate its `translateX` /
 * `translateY` props resolve to, TiltFx took any touch-capable laptop for a
 * phone (#187), and FadingLettersFx (3.0's `TypeFx mode="fade"`) typed `ref`
 * without forwarding it. A bare number is on the token scale in 3.0.
 */

/** A style prop moves Flex to ClientFlex, which reads the layout context. */
const render = (ui: ReactElement) => baseRender(ui, { wrapper: LayoutProvider });

/** The setup's matchMedia answers false to every query, so the pointer can hover. */
const hoverNone = () =>
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query === "(hover: none)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as unknown as MediaQueryList,
  );

describe("FlipFx transform", () => {
  it("composes the flip with translateX/translateY", () => {
    const { getByRole } = render(<FlipFx translateY={16} flipped front="front" back="back" />);
    expect(getByRole("button").style.transform).toBe(
      "translate(0, var(--static-space-16)) perspective(1200px) rotateY(180deg)",
    );
  });

  it("keeps the translate when not flipped", () => {
    const { getByRole } = render(<FlipFx translateX="m" front="front" back="back" />);
    expect(getByRole("button").style.transform).toBe(
      "translate(var(--responsive-space-m), 0) perspective(1200px) rotateY(0deg)",
    );
  });

  it("writes only the turn with neither", () => {
    const { getByRole } = render(<FlipFx front="front" back="back" />);
    expect(getByRole("button").style.transform).toBe("perspective(1200px) rotateY(0deg)");
  });
});

describe("TiltFx", () => {
  const tiltSetup = () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 0;
    });
    // jsdom lays nothing out; a zero-sized box would tilt by NaN degrees.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 100, height: 100 }),
    );
  };

  it("keeps the translate in front of the tilt", () => {
    tiltSetup();
    const { getByText } = render(
      <TiltFx translateY={32} reducedMotion={false}>
        tilt
      </TiltFx>,
    );
    const tilt = getByText("tilt") as HTMLElement;
    fireEvent.mouseMove(tilt, { clientX: 0, clientY: 0 });
    expect(tilt.style.transform).toMatch(
      /^translate\(0, var\(--static-space-32\)\) perspective\(1000px\)/,
    );
  });

  it("tilts under a mouse even where touch events exist", () => {
    tiltSetup();
    // jsdom has `ontouchstart`, which 2.x read as a touch device.
    expect("ontouchstart" in window).toBe(true);
    const { getByText } = render(<TiltFx reducedMotion={false}>tilt</TiltFx>);
    const tilt = getByText("tilt") as HTMLElement;
    fireEvent.mouseMove(tilt, { clientX: 0, clientY: 0 });
    expect(tilt.style.transform).toMatch(/^perspective\(1000px\)/);
  });

  /** A frame queue the test steps by hand, 1/60 s apart. */
  const frames = () => {
    let queue: FrameRequestCallback[] = [];
    let time = 0;
    let id = 1;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      queue.push(callback);
      return id++;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 100, height: 100 }),
    );
    return (count: number) => {
      for (let i = 0; i < count && queue.length; i++) {
        const run = queue;
        queue = [];
        time += 1000 / 60;
        for (const callback of run) callback(time);
      }
      return queue.length;
    };
  };
  const angle = (el: HTMLElement, axis: "X" | "Y") =>
    Number(el.style.transform.match(new RegExp(`rotate${axis}\\((-?[\\d.]+)deg\\)`))?.[1]);

  it("follows the pointer on a spring and settles flat after leaving", () => {
    const step = frames();
    const { getByText } = render(<TiltFx reducedMotion={false}>tilt</TiltFx>);
    const tilt = getByText("tilt") as HTMLElement;
    fireEvent.mouseMove(tilt, { clientX: 100, clientY: 50 });
    step(1);
    // One frame in, the card is on its way, not already there.
    const early = angle(tilt, "Y");
    expect(early).toBeLessThan(0);
    expect(early).toBeGreaterThan(-2);
    step(120);
    expect(angle(tilt, "Y")).toBeCloseTo(-2, 2);
    expect(tilt.style.getPropertyValue("--tilt-fx-x")).toBe("100.00%");
    fireEvent.mouseLeave(tilt);
    expect(step(240)).toBe(0);
    expect(angle(tilt, "Y")).toBe(0);
    expect(tilt.style.getPropertyValue("--tilt-fx-light")).toBe("0.000");
  });

  it("draws the light unless told not to", () => {
    frames();
    const { getByText, rerender } = render(<TiltFx reducedMotion={false}>tilt</TiltFx>);
    expect(getByText("tilt").querySelector('[aria-hidden="true"]')).not.toBeNull();
    rerender(
      <TiltFx reducedMotion={false} light={false}>
        tilt
      </TiltFx>,
    );
    expect(getByText("tilt").querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it("does not tilt where the pointer cannot hover", () => {
    tiltSetup();
    hoverNone();
    const { getByText } = render(<TiltFx reducedMotion={false}>tilt</TiltFx>);
    const tilt = getByText("tilt") as HTMLElement;
    fireEvent.mouseMove(tilt, { clientX: 0, clientY: 0 });
    expect(tilt.style.transform).toBe("");
  });
});

describe("TypeFx mode=fade (2.x FadingLettersFx)", () => {
  it("forwards its ref to the Text it renders", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(<TypeFx ref={ref} mode="fade" words="hi there" state="visible" />);
    expect(ref.current).toBe(container.firstElementChild);
  });
});

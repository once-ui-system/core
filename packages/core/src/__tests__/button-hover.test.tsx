import { render, screen } from "@testing-library/react";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Button } from "../components/Button";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";

/**
 * `hover` adds a CSS-only effect on hover and focus. What the component owns:
 * the effect's class and palette, a decorative layer that a screen reader
 * never hears, and a pixel grid of square tiles that covers the button and
 * dissolves the same way on every render.
 */

// jsdom lays nothing out: give every element a button's box.
const box = { offsetWidth: 192, offsetHeight: 48 };
const saved: Record<string, PropertyDescriptor | undefined> = {};
beforeEach(() => {
  for (const [key, value] of Object.entries(box)) {
    saved[key] = Object.getOwnPropertyDescriptor(HTMLElement.prototype, key);
    Object.defineProperty(HTMLElement.prototype, key, { configurable: true, get: () => value });
  }
});
afterEach(() => {
  for (const key of Object.keys(box)) {
    const d = saved[key];
    if (d) Object.defineProperty(HTMLElement.prototype, key, d);
  }
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

describe("Button hover", () => {
  it("adds nothing without hover", () => {
    const { container } = render(<Button>Buy</Button>, { wrapper });
    expect(container.querySelector('[aria-hidden="true"] span')).toBeNull();
    expect(screen.getByRole("button").className).not.toMatch(/hover/);
  });

  it("draws the pixel grid in a hidden layer, the label still the button's name", async () => {
    const { container } = render(
      <Button hover="pixel" suffixIcon="arrowRight">
        Get Jupiter, $15
      </Button>,
      { wrapper },
    );
    const button = screen.getByRole("button", { name: "Get Jupiter, $15" });
    expect(button.className).toMatch(/hover-pixel/);
    const layer = button.querySelector('[aria-hidden="true"]');
    // 192 × 48 at the default 12px: 16 × 4 squares
    expect(layer?.children.length).toBe(64);
    await expectNoAxeViolations(container);
  });

  it("sizes the squares with pixelSize, rounding up to cover the edge", () => {
    render(
      <Button hover="pixel" pixelSize={20}>
        Big squares
      </Button>,
      { wrapper },
    );
    const button = screen.getByRole("button", { name: "Big squares" });
    const layer = button.querySelector<HTMLElement>('[aria-hidden="true"]');
    expect(layer?.style.getPropertyValue("--pixel-size")).toBe("20px");
    // ceil(192 / 20) × ceil(48 / 20) = 10 × 3
    expect(layer?.children.length).toBe(30);
    expect(button.getAttribute("pixelSize")).toBeNull();
  });

  it("is the same grid on every render, so server and client agree", () => {
    const delays = () =>
      Array.from(
        render(<Button hover="pixel">A</Button>, {
          wrapper,
        }).container.querySelectorAll<HTMLElement>("[style*='--pixel-delay']"),
      ).map((el) => el.style.getPropertyValue("--pixel-delay"));
    expect(delays()).toEqual(delays());
  });

  it("draws the fill in accent on a primary button and in the button's tone otherwise", () => {
    render(
      <>
        <Button hover="sweep">Primary</Button>
        <Button hover="sweep" variant="secondary" tone="danger">
          Danger
        </Button>
        <Button hover="rise" hoverTone="success">
          Chosen
        </Button>
      </>,
      { wrapper },
    );
    expect(screen.getByRole("button", { name: "Primary" }).className).toMatch(/hover-tone-accent/);
    expect(screen.getByRole("button", { name: "Danger" }).className).toMatch(/hover-tone-danger/);
    expect(screen.getByRole("button", { name: "Chosen" }).className).toMatch(/hover-tone-success/);
  });

  it("needs no layer for glow and pulse, and works on a link", () => {
    render(
      <>
        <Button hover="glow">Glow</Button>
        <Button hover="pulse" href="/pricing">
          Pricing
        </Button>
      </>,
      { wrapper },
    );
    expect(
      screen.getByRole("button", { name: "Glow" }).querySelector('[aria-hidden="true"]'),
    ).toBeNull();
    const link = screen.getByRole("link", { name: "Pricing" });
    expect(link.className).toMatch(/hover-pulse/);
  });
});

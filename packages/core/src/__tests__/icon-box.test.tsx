/**
 * `<Icon box>`: the icon in a box (solid, transparent, gradient) in a tone,
 * instead of a hand-built Row with padding, radius and a background.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon } from "../components/Icon";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { expectNoAxeViolations } from "../test/axe";

const span = (node: React.ReactElement) =>
  render(<LayoutProvider>{node}</LayoutProvider>).container.firstElementChild as HTMLElement;

describe("Icon box", () => {
  it("draws no box by default", () => {
    const el = span(<Icon name="sparkle" />);
    expect(el.dataset.box).toBeUndefined();
    expect(el.dataset.tone).toBeUndefined();
    expect(el.className).toContain("color-inherit");
  });

  it.each(["tint", "outline", "solid", "gradient"] as const)("draws a %s box in its tone", (box) => {
    const el = span(<Icon name="sparkle" box={box} tone="brand" />);
    expect(el.dataset.box).toBe(box);
    expect(el.dataset.tone).toBe("brand");
    // The box colours the glyph, so the inherited colour class steps aside.
    expect(el.className).not.toContain("color-inherit");
  });

  it("defaults the tone to neutral", () => {
    expect(span(<Icon name="sparkle" box="solid" />).dataset.tone).toBe("neutral");
  });

  it("lets onBackground still recolour the glyph", () => {
    const el = span(<Icon name="sparkle" box="outline" onBackground="accent-strong" />);
    expect(el.className).toContain("accent-on-background-strong");
  });

  it("takes box true as a tint", () => {
    expect(span(<Icon name="sparkle" box />).dataset.box).toBe("tint");
  });

  it("draws a circle with shape", () => {
    expect(span(<Icon name="sparkle" box shape="circle" />).dataset.shape).toBe("circle");
    expect(span(<Icon name="sparkle" />).dataset.shape).toBeUndefined();
  });

  it("overrides the fill and hairline, alpha syntax included", () => {
    const el = span(
      <Icon name="sparkle" box="tint" background="brand/12" border="accent-alpha-medium" />,
    );
    expect(el.style.getPropertyValue("--icon-box-background")).toContain("var(--brand-alpha)");
    expect(el.style.getPropertyValue("--icon-box-background")).toContain("12%");
    expect(el.style.getPropertyValue("--icon-box-border")).toBe("var(--accent-alpha-medium)");
  });

  it("ignores background without a box", () => {
    const el = span(<Icon name="sparkle" background="brand/12" />);
    expect(el.style.getPropertyValue("--icon-box-background")).toBe("");
  });

  it("stays decorative", async () => {
    const { container } = render(<Icon name="sparkle" box="gradient" tone="accent" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    await expectNoAxeViolations(container);
  });
});

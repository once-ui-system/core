import { act, render, screen } from "@testing-library/react";
import type React from "react";
import { describe, expect, it } from "vitest";
import { StyleScope } from "../components/StyleScope";
import { ToggleButton } from "../components/ToggleButton";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { ThemeProvider, useStyle } from "../contexts/ThemeProvider";

/**
 * `data-tint` colours selected controls inside it (styles/tint.scss reads it
 * in CSS). StyleScope sets it; an explicit `tone` opts a control out.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <LayoutProvider>{children}</LayoutProvider>
);

describe("data-tint", () => {
  it("StyleScope's tint lands as data-tint on its element", () => {
    const { container } = render(
      <StyleScope config={{ tint: "brand" }}>
        <ToggleButton label="Grid" selected />
      </StyleScope>,
      { wrapper },
    );
    expect(container.querySelector('[data-tint="brand"]')).not.toBeNull();
  });

  it("a ToggleButton with no tone follows the tint; tone neutral keeps the grey", () => {
    render(
      <>
        <ToggleButton label="Follows" selected />
        <ToggleButton label="Grey" tone="neutral" selected />
        <ToggleButton label="Brand" tone="brand" selected />
      </>,
      { wrapper },
    );
    const cls = (name: string) => screen.getByRole("button", { name }).className;
    expect(cls("Follows")).not.toMatch(/untinted|toned/);
    expect(cls("Grey")).toMatch(/untinted/);
    expect(cls("Brand")).toMatch(/toned/);
  });

  it("ThemeProvider's tint lands on <html>, and setStyle changes and stores it", () => {
    let setStyle: ReturnType<typeof useStyle>["setStyle"] = () => {};
    function Grab() {
      setStyle = useStyle().setStyle;
      return null;
    }
    render(
      <ThemeProvider tint="accent">
        <Grab />
      </ThemeProvider>,
    );
    expect(document.documentElement.getAttribute("data-tint")).toBe("accent");
    act(() => setStyle({ tint: "brand" }));
    expect(document.documentElement.getAttribute("data-tint")).toBe("brand");
    expect(localStorage.getItem("data-tint")).toBe("brand");
    localStorage.removeItem("data-tint");
    document.documentElement.removeAttribute("data-tint");
  });
});

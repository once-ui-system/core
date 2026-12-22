import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Logo } from "../components/Logo";
import { StyleScope } from "../components/StyleScope";
import { ThemeInit } from "../components/ThemeInit";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { ToastProvider } from "../contexts/ToastProvider";
import { themeCssBlock } from "../utils/themeCss";

const NAME = "x}</style><script>alert(1)</script>";

describe("names in generated theme CSS", () => {
  it("writes only plain custom properties", () => {
    expect(themeCssBlock("a", { "--ok-1": "red", [`--${NAME}`]: "red", color: "red" })).toBe(
      "a{--ok-1:red;}",
    );
  });

  it("drops a font role or scale step that would end the rule", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const scale = { 600: "#ff0000", [NAME]: "#00ff00" };
    const scope = renderToStaticMarkup(
      <StyleScope
        fonts={{ heading: "Georgia", [NAME]: "serif" } as never}
        config={{ brandScale: scale as never, accentScale: { light: scale, dark: scale } as never }}
      >
        text
      </StyleScope>,
    );
    expect(scope).toContain("--font-heading:Georgia;");
    expect(scope).toContain("--scheme-brand-600:#ff0000;");
    expect(scope).toContain("--scheme-accent-600:#ff0000;");
    expect(scope).not.toContain("alert(1)");
    const init = renderToStaticMarkup(
      <ThemeInit config={{ brandScale: scale } as never} dataStyle={{} as never} />,
    );
    expect(init).toContain("--scheme-brand-600:#ff0000;");
    expect(init).not.toContain("alert(1)");
  });
});

it("Logo links only to a safe href", () => {
  const draw = (href: string) =>
    render(
      <LayoutProvider>
        <ToastProvider>
          <Logo text="Fjell" monogram href={href} />
        </ToastProvider>
      </LayoutProvider>,
    ).container.querySelector("a");
  expect(draw("javascript:alert(1)")).toBeNull();
  expect(draw("/home")?.getAttribute("href")).toBe("/home");
});

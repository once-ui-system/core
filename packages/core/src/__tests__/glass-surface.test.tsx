import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LayoutProvider } from "../contexts/LayoutProvider.js";
import { Card, Dialog, Grid, Row } from "../index.js";

const css = (file: string) =>
  readFileSync(join(__dirname, "../../../foundations/scss", file), "utf8");

describe("the glass surface style", () => {
  it("draws background=floating as a class, on the server too", () => {
    const html = renderToStaticMarkup(<Grid background="floating" />);
    expect(html).toContain("floating-background");
    const { container } = render(<Row background="floating" />, { wrapper: LayoutProvider });
    expect(container.querySelector(".floating-background")).not.toBeNull();
  });

  it("floats a dialog and leaves a card on the plain surface", () => {
    const { container } = render(
      <>
        <Card href="#">Card</Card>
        <Dialog open onClose={() => {}} title="Book" />
      </>,
      { wrapper: LayoutProvider },
    );
    expect(document.querySelector("[role=dialog]")?.className).toContain("floating-background");
    expect(container.querySelector(".floating-background")).toBeNull();
  });

  it("falls back to the panel's own look outside glass", () => {
    const rule = css("styles/background.generated.scss").match(
      /\.floating-background \{[^}]*\}/,
    )?.[0];
    expect(rule).toContain(
      "var(--floating-surface, var(--floating-fill, var(--surface-background)))",
    );
    // Every token glass sets, the other styles unset, so a filled scope
    // inside a glass app takes its panels back.
    const theme = css("tokens/theme.scss").replace(/\/\*[\s\S]*?\*\//g, "");
    const reset = theme.match(
      /\[data-surface="filled"\],\s*\[data-surface="translucent"\] \{([^}]*)\}/,
    )?.[1];
    const set = new Set(theme.match(/--floating-[a-z]+(?=:)/g));
    expect(set.size).toBeGreaterThan(5);
    for (const token of set) expect(reset).toContain(`${token}:`);
  });
});

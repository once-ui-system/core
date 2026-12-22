import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Flex } from "../components/Flex";
import { Grid } from "../components/Grid";
import { StyleScope } from "../components/StyleScope";
import { ThemeInit } from "../components/ThemeInit";
import { LayoutProvider } from "../contexts/LayoutProvider";
import { breakpointSizes } from "../utils/layoutClasses";

const html = (node: React.ReactNode) =>
  renderToStaticMarkup(<LayoutProvider>{node}</LayoutProvider>);

describe("breakpoint sizes are in the server's HTML", () => {
  it.each([
    ["Flex", Flex as React.ElementType],
    ["Grid", Grid as React.ElementType],
  ])("%s writes a class and its value, with no script", (_name, Box) => {
    const out = html(
      <Box
        maxWidth="300px"
        m={{ maxWidth: "100%", minHeight: 320 }}
        s={{ aspectRatio: "4 / 3", height: "below-header" }}
      />,
    );
    for (const name of [
      "m-set-max-width",
      "m-set-min-height",
      "s-set-aspect-ratio",
      "s-set-height",
    ])
      expect(out).toContain(name);
    expect(out).toContain("--m-max-width:100%");
    expect(out).toContain("--s-aspect-ratio:4 / 3");
    expect(out).toContain("--s-height:calc(100dvh - var(--header-height))");
    // A number off the scale declares the scaled length it reads.
    expect(out).toContain("--m-min-height:var(--ou-n-320)");
    expect(out).toContain("--ou-n-320:calc(20rem * var(--scaling, 1))");
  });

  it("does not repeat what a narrower step inherits, except from xl", () => {
    const xl = { width: "10rem" };
    const l = { ...xl };
    const m = { ...l, width: "5rem" };
    expect(
      breakpointSizes([
        ["xl", xl],
        ["l", l],
        ["m", m],
        ["s", m],
      ]).classes,
    ).toEqual(["xl-set-width", "l-set-width", "m-set-width"]);
  });

  it("writes nothing for breakpoints that set no size", () => {
    expect(html(<Flex m={{ direction: "column", gap: "8" }} />)).not.toContain("-set-");
  });
});

describe("StyleScope inside an app with its own colours", () => {
  // jsdom does not weigh `:is()` and `:where()` as a browser does, so this
  // compares the selectors' weight rather than the computed colour.
  const weight = (selector: string) =>
    (
      selector.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, "").match(/\[data-(?!theme)|:root/g) ??
      []
    ).length;
  const selectorsFor = (css: string, declaration: string) =>
    [...css.matchAll(/([^{}<>]+)\{([^{}]*)\}/g)]
      .filter(([, , body]) => body.includes(declaration))
      .flatMap(([, selector]) => selector.split(/,(?=html:root|:root|\[data-style-scope)/));

  it("outranks the app's page and surface rules, in a scope with a theme of its own", () => {
    const colours = {
      pageBackground: { light: "#010101", dark: "#020202" },
      surfaceBackground: { light: "#030303", dark: "#040404" },
    };
    const app = renderToStaticMarkup(
      <ThemeInit config={{ surface: "filled", ...colours } as never} dataStyle={{} as never} />,
    );
    const scope = renderToStaticMarkup(<StyleScope config={{ theme: "dark", ...colours }} />);
    for (const declaration of ["--page-background:", "--surface-background:"]) {
      const strongest = Math.max(...selectorsFor(app, declaration).map(weight));
      // The scope itself, the scope following the page's theme, a theme inside it.
      const own = selectorsFor(scope, declaration);
      expect(own.length).toBeGreaterThanOrEqual(3);
      for (const selector of own.filter((branch) => !branch.startsWith(":root"))) {
        expect(weight(selector)).toBeGreaterThan(strongest);
      }
    }
  });
});

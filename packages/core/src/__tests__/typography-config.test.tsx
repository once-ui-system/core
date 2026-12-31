import { act, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Heading } from "../components/Heading";
import { StyleScope } from "../components/StyleScope";
import { Text } from "../components/Text";
import { ThemeInit } from "../components/ThemeInit";
import { defineConfig } from "../config";
import { ThemeProvider } from "../contexts/ThemeProvider";
import { type TypographyConfig, typographyCss } from "../utils/typography";

const css = (config: TypographyConfig) => typographyCss(".x", config);

describe("typographyCss", () => {
  it("writes nothing for no config or an empty one", () => {
    expect(typographyCss(".x", undefined)).toBe("");
    expect(css({})).toBe("");
    expect(css({ display: {}, body: { m: {} } })).toBe("");
  });

  it("sets a style's size, line height and letter spacing", () => {
    expect(css({ display: { xl: { size: 88, lineHeight: 1.05, letterSpacing: "-0.03em" } } })).toBe(
      ".x{--font-size-display-xl:5.5rem;--line-height-display-xl:calc(var(--font-size-display-xl) * 1.05);--letter-spacing-display-xl:-0.03em;}",
    );
  });

  it("takes any CSS length", () => {
    expect(css({ heading: { l: { size: "clamp(1rem, 2vw, 2rem)", lineHeight: "2rem" } } })).toBe(
      ".x{--font-size-heading-l:clamp(1rem, 2vw, 2rem);--line-height-heading-l:2rem;}",
    );
  });

  it("gives a new size the style's usual line-height ratio", () => {
    expect(css({ body: { m: { size: 18 } } })).toContain(
      "--line-height-body-m:calc(var(--font-size-body-m) * 1.5);",
    );
  });

  it("changes display's weight without touching the ramp the other families fall back to", () => {
    const rule = css({ display: { weight: { strong: 700 } } });
    expect(rule).toBe(".x{--font-display-weight-strong:700;}");
  });

  it("changes another family's weight in the text classes and the component styles", () => {
    expect(css({ body: { weight: { strong: 650, medium: 550 } } })).toBe(
      ".x{--font-body-weight-medium:550;--font-body-weight-strong:650;--font-weight-body-strong:650;}",
    );
  });

  it("spreads a family's line height and spacing over its sizes, each size's own first", () => {
    const rule = css({
      label: { letterSpacing: "0.02em", lineHeight: 1.4, s: { letterSpacing: "0.08em" } },
    });
    for (const size of ["xl", "l", "m", "xs"]) {
      expect(rule).toContain(`--letter-spacing-label-${size}:0.02em;`);
    }
    expect(rule).toContain("--letter-spacing-label-s:0.08em;");
    expect(rule.match(/--line-height-label-/g)).toHaveLength(5);
  });

  it("puts m and s in media queries, the narrower last", () => {
    expect(
      css({ display: { l: { size: 64, m: { size: 48 }, s: { size: 36, lineHeight: 1.2 } } } }),
    ).toBe(
      ".x{--font-size-display-l:4rem;--line-height-display-l:calc(var(--font-size-display-l) * 1.06);}" +
        "@media (max-width: 1024px){.x{--font-size-display-l:3rem;}}" +
        "@media (max-width: 768px){.x{--font-size-display-l:2.25rem;--line-height-display-l:calc(var(--font-size-display-l) * 1.2);}}",
    );
  });

  it("sizes the line height with a size that only a breakpoint sets", () => {
    expect(css({ display: { xl: { s: { size: 40 } } } })).toBe(
      "@media (max-width: 768px){.x{--font-size-display-xl:2.5rem;--line-height-display-xl:calc(var(--font-size-display-xl) * 1);}}",
    );
  });

  it("reads code's size through the label scale it falls back to", () => {
    expect(css({ code: { s: { lineHeight: 1.6 } } })).toBe(
      ".x{--line-height-code-s:calc(var(--font-size-code-s, var(--font-size-label-s)) * 1.6);}",
    );
  });

  it("writes no value that could close the rule, and no unknown name", () => {
    const hostile = {
      body: { m: { size: "1rem}body{display:none" }, weight: { "x}y": 1, strong: Number.NaN } },
      "a}b": { m: { size: 10 } },
    } as unknown as TypographyConfig;
    const rule = css(hostile);
    expect(rule).not.toContain("display:none");
    expect(rule).not.toContain("a}b");
    expect(rule).not.toContain("x}y");
    expect(rule).not.toContain("NaN");
  });
});

describe("typography in the theme", () => {
  const typography = { display: { xl: { size: 80, s: { size: 40 } } } } as const;

  it("is in ThemeInit's server HTML and never an attribute", () => {
    const html = renderToStaticMarkup(<ThemeInit config={{ brand: "cyan", typography }} />);
    expect(html).toContain("html:root{--font-size-display-xl:5rem;");
    expect(html).toContain("@media (max-width: 768px){html:root{--font-size-display-xl:2.5rem;}}");
    expect(html).not.toContain("[object Object]");
    expect(html).not.toContain('"typography"');
  });

  it("follows a change on ThemeProvider and leaves with it", () => {
    const sheets = () => [...document.querySelectorAll("style")].map((s) => s.textContent).join("");
    const view = render(<ThemeProvider typography={typography}>x</ThemeProvider>);
    expect(sheets()).toContain("--font-size-display-xl:5rem");
    act(() =>
      view.rerender(<ThemeProvider typography={{ body: { m: { size: 17 } } }}>x</ThemeProvider>),
    );
    expect(sheets()).not.toContain("--font-size-display-xl");
    expect(sheets()).toContain("--font-size-body-m:1.0625rem");
    view.unmount();
    expect(sheets()).not.toContain("--font-size-body-m");
  });

  it("applies to one StyleScope only", () => {
    const html = renderToStaticMarkup(<StyleScope config={{ typography }}>x</StyleScope>);
    expect(html).toMatch(/\[data-style-scope="[^"]+"\]\{--font-size-display-xl:5rem;/);
    expect(html).toMatch(/768px\)\{\[data-style-scope="[^"]+"\]\{--font-size-display-xl:2.5rem;/);
    expect(html).not.toContain("html:root{");
  });

  it("is checked by defineConfig", () => {
    const { style } = defineConfig({ style: { typography: { body: { m: { size: 17 } } } } });
    expect(style.typography.body.m.size).toBe(17);
    // @ts-expect-error a misspelt measure fails to compile
    defineConfig({ style: { typography: { body: { m: { lineheight: 1.5 } } } } });
    // @ts-expect-error and so does a family that does not exist
    defineConfig({ style: { typography: { title: { m: { size: 17 } } } } });
  });
});

describe.each([
  ["Text", Text],
  ["Heading", Heading],
] as const)("%s", (_, Component) => {
  const attrs = (html: string) => html.slice(0, html.indexOf(">"));

  it("takes a letter-spacing step or a length", () => {
    expect(renderToStaticMarkup(<Component letterSpacing="wide">a</Component>)).toContain(
      "letter-spacing:var(--letter-spacing-wide)",
    );
    expect(renderToStaticMarkup(<Component letterSpacing="0.08em">a</Component>)).toContain(
      "letter-spacing:0.08em",
    );
  });

  it("sets capitals in CSS and keeps the text as written", () => {
    const html = renderToStaticMarkup(<Component uppercase>New in 3.13</Component>);
    expect(html).toContain("text-transform:uppercase");
    expect(html).toContain("New in 3.13");
    expect(attrs(html)).not.toMatch(/ uppercase/);
  });

  it("limits the line length", () => {
    expect(renderToStaticMarkup(<Component maxWidth="60ch">a</Component>)).toContain(
      "max-width:60ch",
    );
    expect(renderToStaticMarkup(<Component maxWidth="s">a</Component>)).toContain(
      "max-width:var(--responsive-width-s)",
    );
    const number = renderToStaticMarkup(<Component maxWidth={300}>a</Component>);
    expect(number).toContain("max-width:var(--ou-n-300)");
    expect(number).toContain("--ou-n-300:calc(18.75rem * var(--scaling, 1))");
    expect(attrs(number)).not.toMatch(/maxwidth/i);
    // The class that gives an inline element a box to limit.
    expect(number).toContain("text-measure");
  });

  it("adds nothing when none of them is set", () => {
    const html = renderToStaticMarkup(<Component textVariant="body-default-m">a</Component>);
    expect(html).not.toMatch(/letter-spacing|text-transform|max-width|text-measure|style=/);
  });
});

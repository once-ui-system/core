import { join } from "node:path";
import { render } from "@testing-library/react";
import { compile } from "sass";
import { describe, expect, it } from "vitest";
import { Column } from "../components/Column";
import { Row } from "../components/Row";

/**
 * A scrolling Column let its children shrink. Every Once UI box is a flex
 * item, and a flex item that hides its overflow has no minimum height, so a
 * list of cards that clip their photo to the radius (`overflow="hidden"`)
 * squashed into the pane's height: in the December 2026 benchmark a listings
 * page rendered twelve cards as 46 px strips with their text cut off, where a
 * block scroll area (shadcn's ScrollArea, Tailwind's `overflow-y-auto`) keeps
 * each card whole and scrolls. Foundations' utilities now hold a scrolling
 * column's children at their own height; a child that opts in to shrinking
 * still shrinks. jsdom has no layout, so this checks which elements the
 * compiled rule selects.
 */

const FOUNDATIONS = join(
  __dirname,
  "..",
  "..",
  "..",
  "foundations",
  "scss",
  "styles",
  "utilities.scss",
);

const shrinkSelectors = () => {
  const css = compile(FOUNDATIONS, { style: "expanded", logger: { warn: () => {} } }).css;
  return [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, , body]) => /flex-shrink:\s*0/.test(body))
    .map(([, selector]) => selector.trim());
};

const keepsSize = (el: Element) => shrinkSelectors().some((selector) => el.matches(selector));

describe("a scrolling Column keeps its children at their own height", () => {
  it("holds a card that clips its overflow", () => {
    const { getByTestId } = render(
      <Column overflowY="auto" fillHeight>
        <Column data-testid="card" overflow="hidden" radius="l">
          card
        </Column>
      </Column>,
    );
    expect(keepsSize(getByTestId("card"))).toBe(true);
  });

  it("holds the children of overflow=auto and overflowY=scroll columns, and plain elements", () => {
    const { getByTestId } = render(
      <>
        <Column overflow="auto">
          <Column data-testid="a" overflow="hidden" />
        </Column>
        <Column overflowY="scroll">
          <li data-testid="b">plain</li>
        </Column>
      </>,
    );
    expect(keepsSize(getByTestId("a"))).toBe(true);
    expect(keepsSize(getByTestId("b"))).toBe(true);
  });

  it("lets a child that opts in to shrinking shrink", () => {
    const { getByTestId } = render(
      <Column overflowY="auto">
        <Column data-testid="fill" fillHeight overflowY="auto" />
        <Column data-testid="zero" minHeight={0} />
      </Column>,
    );
    expect(keepsSize(getByTestId("fill"))).toBe(false);
    expect(keepsSize(getByTestId("zero"))).toBe(false);
  });

  it("leaves rows and columns that do not scroll alone", () => {
    const { getByTestId } = render(
      <>
        <Row overflowX="auto">
          <Column data-testid="row-child" overflow="hidden" />
        </Row>
        <Column overflow="hidden">
          <Column data-testid="hidden-child" overflow="hidden" />
        </Column>
        <Column>
          <Column data-testid="plain-child" overflow="hidden" />
        </Column>
      </>,
    );
    expect(keepsSize(getByTestId("row-child"))).toBe(false);
    expect(keepsSize(getByTestId("hidden-child"))).toBe(false);
    expect(keepsSize(getByTestId("plain-child"))).toBe(false);
  });

  it("stays at no specificity, so a flex value on the child wins", () => {
    for (const selector of shrinkSelectors()) {
      expect(selector.startsWith(":where(")).toBe(true);
      expect(selector).toMatch(/>\s*:where\(/);
    }
  });
});

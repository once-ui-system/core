import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Row } from "../components/Row";

const css = readFileSync(
  createRequire(import.meta.url).resolve("@once-ui-system/foundations/css/styles.css"),
  "utf8",
);

describe("wrap at a breakpoint", () => {
  it.each(["xl", "l", "m", "s", "xs"] as const)("wraps and stops wrapping at %s", (size) => {
    const wraps = renderToStaticMarkup(<Row {...{ [size]: { wrap: true } }}>x</Row>);
    expect(wraps).toContain(`${size}-flex-wrap`);
    expect(css).toContain(`.${size}-flex-wrap{flex-wrap:wrap}`);

    const stops = renderToStaticMarkup(<Row wrap {...{ [size]: { wrap: false } }} />);
    expect(stops).toContain(`${size}-flex-nowrap`);
    expect(css).toContain(`.${size}-flex-nowrap{flex-wrap:nowrap}`);
  });

  it("carries down to smaller sizes and stays out of the way otherwise", () => {
    expect(renderToStaticMarkup(<Row m={{ wrap: true }} />)).toContain("xs-flex-wrap");
    expect(renderToStaticMarkup(<Row m={{ gap: "8" }} />)).not.toMatch(/flex-(no)?wrap/);
  });
});

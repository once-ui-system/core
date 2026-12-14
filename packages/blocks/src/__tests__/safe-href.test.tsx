import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Banner } from "../Banner.js";
import { safeHref } from "../internal/safeHref.js";

describe("safeHref", () => {
  it("drops script and data schemes, keeps web, mail and relative links", () => {
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref(" java\tscript:alert(1)")).toBeUndefined();
    expect(safeHref("data:text/html,x")).toBeUndefined();
    expect(safeHref("https://once-ui.com")).toBe("https://once-ui.com");
    expect(safeHref("mailto:hi@example.com")).toBe("mailto:hi@example.com");
    expect(safeHref("/pricing")).toBe("/pricing");
  });

  it("keeps a script href out of Banner's link", () => {
    const { container } = render(
      <Banner link={{ label: "Go", href: "javascript:alert(1)" }}>Sale</Banner>,
    );
    const link = container.querySelector("a");
    expect(link?.getAttribute("href") ?? null).toBeNull();
  });
});

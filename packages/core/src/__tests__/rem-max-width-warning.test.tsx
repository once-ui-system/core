import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Column, Grid, Row } from "../components/index.js";

// 3.2.0 bench: `maxWidth={90}` (90rem in 2.x) is 90 px in 3.0.
describe("maxWidth rem-habit warning", () => {
  afterEach(() => vi.restoreAllMocks());

  it("warns once for a layout maxWidth number between 10 and 120", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Column maxWidth={91} />);
    render(<Column maxWidth={91} />);
    render(<Grid maxWidth={47} />);
    const messages = warn.mock.calls.map((c) => String(c[0]));
    expect(messages.filter((m) => m.includes("maxWidth={91}"))).toHaveLength(1);
    expect(messages.some((m) => m.includes('maxWidth="91rem"'))).toBe(true);
    expect(messages.some((m) => m.includes("<Grid maxWidth={47}>"))).toBe(true);
  });

  it("stays quiet for px-sized maxima, strings and tokens", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Row maxWidth={320} />);
    render(<Row maxWidth="40rem" />);
    render(<Row maxWidth="m" />);
    render(<Row maxWidth={4} />);
    expect(warn.mock.calls.some((c) => String(c[0]).includes("token scale"))).toBe(false);
  });
});

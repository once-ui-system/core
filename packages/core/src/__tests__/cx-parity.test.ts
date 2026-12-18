import clsx from "clsx";
import { describe, expect, it } from "vitest";
import { cx as blocksCx } from "../../../blocks/src/internal/cx";
import { cx as fxCx } from "../../../fx/src/internal/cx";
import { cx } from "../utils/cx";

/** core, blocks and fx join class names themselves; clsx stays a devDependency for this test. */
const cases: unknown[][] = [
  [],
  ["a"],
  ["a", "b"],
  ["a", undefined, null, false, true, 0, "", "b"],
  [1, 2n, -1, Number.NaN],
  [{ a: true, b: false, c: 1, d: 0, e: "x", f: "", g: null }],
  [["a", ["b", ["c", { d: true, e: false }]], 0, null, []]],
  ["a", ["", false, "b"], { c: true }],
  [[[]], {}, [{}]],
  [" spaced ", "x"],
  [Object.assign(Object.create({ inherited: true }), { own: true })],
  [() => "fn"],
];

describe("cx matches clsx", () => {
  for (const args of cases) {
    it(JSON.stringify(args, (_k, v) => (typeof v === "bigint" ? `${v}n` : v)) ?? "fn", () => {
      const want = clsx(...(args as Parameters<typeof clsx>));
      for (const fn of [cx, blocksCx, fxCx]) {
        expect(fn(...(args as Parameters<typeof cx>))).toBe(want);
      }
    });
  }
});

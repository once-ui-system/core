import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ALIGN_ALIGNMENTS,
  BREAKPOINTS,
  BREAKPOINTS_CASCADE,
  FLEX_DIRECTIONS,
  FONT_TYPES,
  GRID_COLUMNS,
  GRID_ROWS,
  JUSTIFY_ALIGNMENTS,
  MARGIN_AUTO_PREFIXES,
  OFFSET_SIDES,
  OFFSET_TOKENS,
  offsetValue,
  POSITION_VALUES,
  RADIUS_CORNERS,
  RADIUS_SIZES,
  SCHEMES,
  SPACING_FAMILIES,
  SPACING_TOKENS,
  spacingVar,
  WEIGHTS,
} from "../scripts/utilities.spec.mjs";

const ROOT = join(__dirname, "..");
const GENERATED = join(ROOT, "scss/styles/spacing.generated.scss");

/**
 * `scss/styles/` was 5,789 hand-written lines with no loop in it, and the
 * matrix had drifted: every spacing family carried all 23 tokens except `mx`,
 * which was missing 48 and 56. Nobody reading 1,504 lines was going to catch
 * that. These tests guard the generated file against the same drift.
 */
describe("generated utilities", () => {
  it("matches the spec — a stale checked-in file fails CI", () => {
    // The generator's own --check mode, so the test and CI agree by construction.
    expect(() =>
      execFileSync("node", ["scripts/generate-utilities.mjs", "--check"], { cwd: ROOT }),
    ).not.toThrow();
  });

  it("carries every family at every token", () => {
    const css = readFileSync(GENERATED, "utf8");
    const missing: string[] = [];
    for (const { prefix } of SPACING_FAMILIES) {
      for (const token of SPACING_TOKENS) {
        if (!css.includes(`.${prefix}-${token} {`)) missing.push(`.${prefix}-${token}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("gives the whole matrix its expected size", () => {
    // A tripwire, not a tautology: the numbers are the public class surface,
    // so growing or shrinking the matrix should be a deliberate, visible edit.
    expect(SPACING_FAMILIES.length).toBe(15);
    expect(SPACING_TOKENS.length).toBe(24);
    expect(SPACING_FAMILIES.length * SPACING_TOKENS.length).toBe(360);
  });

  it("gives the margin families, and only them, an auto value at every breakpoint", () => {
    const css = readFileSync(GENERATED, "utf8");
    for (const { prefix } of MARGIN_AUTO_PREFIXES) {
      expect(css).toContain(`.${prefix}-auto {`);
      for (const { key } of BREAKPOINTS_CASCADE) expect(css).toContain(`.${key}-${prefix}-auto {`);
    }
    expect(MARGIN_AUTO_PREFIXES.map((f) => f.prefix)).toEqual([
      "margin",
      "margin-x",
      "margin-y",
      "margin-top",
      "margin-right",
      "margin-bottom",
      "margin-left",
    ]);
    expect(css).toMatch(/\.margin-left-auto \{\n {2}margin-left: auto;\n\}/);
    expect(css).not.toMatch(/\.(padding(-[xytrbl]\w*)?|g)-auto \{/);
    // A side still follows the shorthand, so `margin="16" marginLeft="auto"` keeps the auto.
    expect(css.indexOf(".margin-auto {")).toBeLessThan(css.indexOf(".margin-left-16 {"));
  });

  it("carries every token the layout layer defines", () => {
    // `--static-space-72` shipped as a token with no utility class in any
    // family — the mirror of the `mx-48` drift, and just as invisible.
    const layout = readFileSync(join(ROOT, "scss/tokens/layout.scss"), "utf8");
    const defined = [...layout.matchAll(/--static-space-(\d+):/g)].map((m) => m[1]);
    const missing = defined.filter((t) => !SPACING_TOKENS.includes(t));
    expect(missing).toEqual([]);
  });

  it("scales t-shirt sizes with the viewport and never a numeric step", () => {
    // `--responsive-space-*` tracks the viewport; `--static-space-*` does not.
    // Swapping them silently rescales every margin in every app.
    expect(spacingVar("16")).toBe("var(--static-space-16)");
    expect(spacingVar("160")).toBe("var(--static-space-160)");
    expect(spacingVar("m")).toBe("var(--responsive-space-m)");
    expect(spacingVar("xl")).toBe("var(--responsive-space-xl)");
  });

  it("is the only spacing source the entrypoint pulls in", () => {
    const index = readFileSync(join(ROOT, "scss/styles/index.scss"), "utf8");
    expect(index).toContain('@use "./spacing.generated.scss";');
    expect(index).not.toMatch(/@use "\.\/spacing\.scss"/);
    expect(index).toContain('@use "./position.generated.scss";');
    expect(index).not.toMatch(/@use "\.\/position\.scss"/);
    expect(index).toContain('@use "./flex.generated.scss";');
    expect(index).not.toMatch(/@use "\.\/flex\.scss"/);
    expect(index).toContain('@use "./border.generated.scss";');
    expect(index).not.toMatch(/@use "\.\/border\.scss"/);
    for (const name of ["background", "display"]) {
      expect(index).toContain(`@use "./${name}.generated.scss";`);
      expect(index).not.toMatch(new RegExp(`@use "\\./${name}\\.scss"`));
    }
  });

  it("leaves no hand-written file behind for a generated one", () => {
    // A stray original still sitting next to its generated replacement is an
    // invitation to edit the wrong file and wonder why nothing changed.
    const dir = join(ROOT, "scss/styles");
    const files = readdirSync(dir);
    const generated = files.filter((f) => f.endsWith(".generated.scss"));
    expect(generated.length).toBeGreaterThan(0);
    for (const g of generated) {
      expect(files, g).not.toContain(g.replace(".generated", ""));
    }
  });

  /**
   * A generator cannot read a Sass variable, so the breakpoint widths are
   * stated twice — in the spec and in breakpoints.scss, which components still
   * `@include`. If they drift, generated utilities and component styles switch
   * at different widths and the layout tears mid-resize.
   */
  it("is the source breakpoints.scss is generated from", () => {
    const scss = readFileSync(join(ROOT, "scss/styles/breakpoints.scss"), "utf8");
    for (const { key, query } of BREAKPOINTS) {
      expect(scss, `@media ${key}`).toContain(`@media ${query}`);
      // Ten call sites `@include` these by name, core components included.
      expect(scss, `mixin ${key}`).toContain(`@mixin ${key} {`);
    }
  });

  /**
   * `xl` is the one min-width step. It means "above all the other steps" — the
   * layout context resolves it as `Infinity` — so a max-width query cannot
   * express it, and as min-width it matches the context exactly at every width
   * without inventing a sixth bucket for the widest screens.
   */
  it("makes xl the only min-width step, one past l", () => {
    const xl = BREAKPOINTS.find((b) => b.key === "xl");
    const l = BREAKPOINTS.find((b) => b.key === "l");
    expect(xl?.query).toBe("(min-width: 1441px)");
    expect(l?.query).toBe("(max-width: 1440px)");
    // No width falls in both, and none falls in neither.
    expect(Number(xl?.query.match(/\d+/)?.[0])).toBe(Number(l?.query.match(/\d+/)?.[0]) + 1);
    for (const b of BREAKPOINTS.filter((x) => x.key !== "xl")) {
      expect(b.query, b.key).toContain("max-width");
    }
  });

  it("emits breakpoint rules widest first so the narrow one wins", () => {
    // The max-width steps all match on a phone, so the last one in the file
    // decides. Ascending order would let `.l-` overrule `.xs-` — backwards, and
    // only visible on a small screen. `xl` leads: it is min-width and never
    // overlaps the rest, so its position is free.
    const css = readFileSync(join(ROOT, "scss/styles/position.generated.scss"), "utf8");
    const order = [...css.matchAll(/@media \(max-width: (\d+)px\)/g)].map((m) => Number(m[1]));
    expect(order).toEqual([...order].sort((a, b) => b - a));
    expect(BREAKPOINTS_CASCADE.map((b) => b?.key)).toEqual(["xl", "l", "m", "s", "xs"]);
  });

  it("repeats every position rule at every breakpoint", () => {
    const css = readFileSync(join(ROOT, "scss/styles/position.generated.scss"), "utf8");
    const expected = POSITION_VALUES.length + OFFSET_SIDES.length * OFFSET_TOKENS.length;
    for (const { key } of BREAKPOINTS) {
      const found = (css.match(new RegExp(`\\.${key}-(position|offset)-`, "g")) || []).length;
      expect(found, `breakpoint ${key}`).toBe(expected);
    }
  });

  /**
   * `.<bp>-flex-show` and `.<bp>-grid-show` live only inside their own query.
   * A base display: none hid `l={{ hide: true }} s={{ hide: false }}` above l,
   * where nothing hides it; the components emit a show class only under a
   * wider hide, which covers the wider widths on its own.
   */
  it("gives no show class a rule outside its own breakpoint", () => {
    for (const file of ["flex", "grid"]) {
      const css = readFileSync(join(ROOT, `scss/styles/${file}.generated.scss`), "utf8");
      const base = css.split("@media")[0];
      for (const { key } of BREAKPOINTS) {
        expect(base, `base .${key}-${file}-show`).not.toContain(`.${key}-${file}-show`);
        expect(css, `.${key}-${file}-show`).toContain(`.${key}-${file}-show {`);
      }
    }
  });

  it("repeats direction and alignment at every breakpoint", () => {
    const css = readFileSync(join(ROOT, "scss/styles/flex.generated.scss"), "utf8");
    for (const { key } of BREAKPOINTS) {
      for (const dir of FLEX_DIRECTIONS) {
        expect(css, `.${key}-flex-${dir}`).toContain(`.${key}-flex-${dir} {`);
      }
      for (const { suffix } of JUSTIFY_ALIGNMENTS) {
        expect(css, `.${key}-justify-${suffix}`).toContain(`.${key}-justify-${suffix} {`);
      }
      for (const { suffix } of ALIGN_ALIGNMENTS) {
        expect(css, `.${key}-align-${suffix}`).toContain(`.${key}-align-${suffix} {`);
      }
    }
  });

  /**
   * `align-items: space-between` is not valid — those are `align-content`
   * values — so the browser dropped the declaration and computed `normal`.
   * Fifteen classes, counting breakpoints, that did nothing at all.
   */
  it("emits no align-items rule for a distribution value", () => {
    const css = readFileSync(join(ROOT, "scss/styles/flex.generated.scss"), "utf8");
    for (const suffix of ["between", "around", "even"]) {
      expect(css, `.align-${suffix}`).not.toMatch(new RegExp(`\\.(\\w+-)?align-${suffix} \\{`));
      // Still valid on justify-content, where they mean what they say.
      expect(css, `.justify-${suffix}`).toContain(`.justify-${suffix} {`);
    }
    expect(ALIGN_ALIGNMENTS.map((a) => a.suffix)).toEqual([
      "start",
      "center",
      "end",
      "stretch",
      "baseline",
    ]);
  });

  it("emits align-items: baseline at the base and at every breakpoint", () => {
    const css = readFileSync(join(ROOT, "scss/styles/flex.generated.scss"), "utf8");
    expect(css).toMatch(/\.align-baseline \{\s*align-items: baseline;/);
    for (const key of ["xl", "l", "m", "s", "xs"])
      expect(css).toContain(`.${key}-align-baseline {`);
  });

  it("emits auto margins, and no auto padding or gap", () => {
    const css = readFileSync(join(ROOT, "scss/styles/spacing.generated.scss"), "utf8");
    expect(css).toMatch(/\.margin-left-auto \{\s*margin-left: auto;/);
    expect(css).toMatch(/\.margin-x-auto \{\s*margin-left: auto;\s*margin-right: auto;/);
    expect(css).toContain(".s-margin-top-auto {");
    expect(css).not.toMatch(/\.(\w+-)?(padding|padding-[a-z]+|g)-auto \{/);
  });

  it("resets lists and buttons at zero specificity", () => {
    const css = readFileSync(join(ROOT, "scss/styles/display.generated.scss"), "utf8");
    expect(css).toMatch(/:where\(\.reset-list\) \{\s*list-style: none;\s*margin: 0;\s*padding: 0;/);
    expect(css).toMatch(/:where\(\.reset-button\) \{[^}]*background: none;[^}]*font: inherit;/);
    expect(css).toContain(".list-disc {");
  });

  /**
   * `border-radius: none` is not a valid declaration — the parser rejects it,
   * and the element fell back to the initial 0px, so the class only ever
   * worked by accident. Rendering is unchanged; the rule is now real.
   */
  it("gives radius-none a valid zero", () => {
    const css = readFileSync(join(ROOT, "scss/styles/border.generated.scss"), "utf8");
    expect(css).toMatch(/\.radius-none \{\s*border-radius: 0;/);
    expect(css).not.toContain("border-radius: none");
  });

  it("carries every scheme at every weight, plain and alpha", () => {
    const css = readFileSync(join(ROOT, "scss/styles/border.generated.scss"), "utf8");
    const missing: string[] = [];
    for (const scheme of SCHEMES) {
      for (const weight of WEIGHTS) {
        if (!css.includes(`.${scheme}-border-${weight} {`)) missing.push(`${scheme}-${weight}`);
        if (!css.includes(`.${scheme}-border-alpha-${weight} {`))
          missing.push(`${scheme}-alpha-${weight}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("rounds every corner group at every radius step, full included", () => {
    const css = readFileSync(join(ROOT, "scss/styles/border.generated.scss"), "utf8");
    const missing: string[] = [];
    for (const { suffix } of RADIUS_CORNERS) {
      for (const size of [...RADIUS_SIZES, "full"]) {
        if (!css.includes(`.radius-${size}-${suffix} {`)) missing.push(`.radius-${size}-${suffix}`);
      }
    }
    expect(missing).toEqual([]);
  });

  /**
   * There is no `--font-display` token. `.font-family-display` referenced it
   * and so applied nothing — measured in Chromium, the element kept its
   * inherited font while every sibling class applied the real one. Both
   * display classes read `--font-heading`, as `.font-display` already did.
   */
  it("points every font family at a token that exists", () => {
    const tokens = readFileSync(join(ROOT, "scss/tokens/theme.scss"), "utf8");
    const css = readFileSync(join(ROOT, "scss/styles/typography.generated.scss"), "utf8");
    for (const { name, family } of FONT_TYPES) {
      expect(tokens, `--font-${family}`).toContain(`--font-${family}:`);
      expect(css, `.font-family-${name}`).toContain(
        `.font-family-${name} {\n  font-family: var(--font-${family});`,
      );
    }
    expect(css).not.toContain("var(--font-display)");
  });

  it("tracks display type tighter as it grows, and only display", () => {
    const tokens = readFileSync(join(ROOT, "scss/tokens/typography.scss"), "utf8");
    const steps = [...tokens.matchAll(/--letter-spacing-(\w+-\w+):\s*([^;]+);/g)];
    // xs is small enough that tightening would start closing the counters.
    expect(steps.map(([, style, value]) => [style, value])).toEqual([
      ["display-xl", "-0.05em"],
      ["display-l", "-0.04em"],
      ["display-m", "-0.03em"],
      ["display-s", "-0.02em"],
    ]);
  });

  it("reads each text style's own spacing, inherited when it has none", () => {
    const css = readFileSync(join(ROOT, "scss/styles/typography.generated.scss"), "utf8");
    for (const { name } of FONT_TYPES) {
      // Zero specificity: a component's own letter-spacing in this layer wins.
      expect(css).toContain(
        `:where(.font-${name}.font-m, .font-${name} > .font-m) {\n  letter-spacing: var(--letter-spacing-${name}-m, inherit);`,
      );
    }
    // The only family with a spacing by default goes last, so `inherit` cannot undo it.
    expect(css.lastIndexOf("letter-spacing: var(--letter-spacing-display-")).toBe(
      css.lastIndexOf("letter-spacing:"),
    );
  });

  it("lets every family take its own weight, display included", () => {
    const css = readFileSync(join(ROOT, "scss/styles/typography.generated.scss"), "utf8");
    for (const { name } of FONT_TYPES) {
      const value = `font-weight: var(--font-${name}-weight-strong, var(--font-weight-display-strong));`;
      const child = css.indexOf(`:where(.font-${name}) > .font-strong {\n  ${value}`);
      const own = css.indexOf(`:where(.font-${name}).font-strong {\n  ${value}`);
      expect(child).toBeGreaterThan(-1);
      expect(own).toBeGreaterThan(css.lastIndexOf(") > .font-strong {"));
    }
  });

  it("gives code the label scale until it has a size of its own", () => {
    const css = readFileSync(join(ROOT, "scss/styles/typography.generated.scss"), "utf8");
    expect(css).toContain("var(--font-size-code-m, var(--font-size-label-m))");
    expect(css).toContain("var(--line-height-code-m, var(--line-height-label-m))");
  });

  /**
   * `overflow="clip"` and `"visible"` type-check on every layout primitive and
   * had no class, so the prop reached the DOM as a class name with no rule.
   */
  it("carries every overflow value on every axis, at every breakpoint", () => {
    const css = readFileSync(join(ROOT, "scss/styles/display.generated.scss"), "utf8");
    const missing: string[] = [];
    for (const bp of ["", ...BREAKPOINTS.map((b) => `${b.key}-`)]) {
      for (const axis of ["overflow", "overflow-x", "overflow-y"]) {
        for (const value of ["auto", "scroll", "hidden", "clip", "visible"]) {
          if (!css.includes(`.${bp}${axis}-${value} {`)) missing.push(`.${bp}${axis}-${value}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  /**
   * `Grid rows` was typed and documented and had no class, so the prop reached
   * the DOM as a `rows` attribute. Rows mirror columns: the same twelve steps,
   * at the base and at every breakpoint.
   */
  it("carries every row count that columns has, at every breakpoint", () => {
    const css = readFileSync(join(ROOT, "scss/styles/grid.generated.scss"), "utf8");
    expect(GRID_ROWS).toEqual(GRID_COLUMNS);
    const missing: string[] = [];
    for (const bp of ["", ...BREAKPOINTS.map((b) => `${b.key}-`)]) {
      for (const n of GRID_ROWS) {
        if (!css.includes(`.${bp}rows-${n} {\n`)) missing.push(`.${bp}rows-${n}`);
      }
    }
    expect(missing).toEqual([]);
    expect(css).toContain(".rows-4 {\n  grid-template-rows: repeat(4, 1fr);");
    // Base rules first, so a breakpoint row count overrides the base one.
    expect(css.indexOf(".rows-12 {")).toBeLessThan(css.indexOf("@media"));
  });

  it("writes a bare 0 for offsets and a token for spacing", () => {
    // position.scss wrote `top: 0`, spacing.scss wrote `var(--static-space-0)`.
    // Identical in the browser, but reproducing each exactly is what made the
    // switch to generated output provable rather than merely plausible.
    expect(offsetValue("0")).toBe("0");
    expect(offsetValue("16")).toBe("var(--static-space-16)");
    expect(spacingVar("0")).toBe("var(--static-space-0)");
  });

  it("gives offsets the numeric steps only", () => {
    // A t-shirt size scales with the viewport; an offset that moved when the
    // viewport did would fight the breakpoint variants around it.
    expect(OFFSET_TOKENS).not.toContain("m");
    expect(OFFSET_TOKENS.every((t) => /^\d+$/.test(t))).toBe(true);
    expect(SPACING_TOKENS).toContain("m");
  });

  it("hides the thin scrollbar's thumb only for a mouse that is elsewhere", () => {
    const css = readFileSync(join(ROOT, "scss/styles/display.generated.scss"), "utf8");
    for (const prefix of ["", "s-"]) {
      const box = `.${prefix}scrollbar-minimal`;
      // Inside `(hover: hover)`, so a touch screen keeps its thumb, and never
      // while the keyboard focus is on the box or in it.
      expect(css).toMatch(
        new RegExp(
          `@media \\(hover: hover\\) \\{\\s+\\${box}:not\\(:hover, :focus-visible, :has\\(:focus-visible\\)\\) \\{\\s+--scrollbar-thumb: var\\(--static-transparent\\);`,
        ),
      );
    }
  });
});

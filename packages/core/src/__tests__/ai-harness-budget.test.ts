import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Byte budgets for what an agent reads: AGENTS.md, one bundle and a few
 * component slices. Every later turn of a run re-sends them, so a few KB here
 * cost tens of KB a run. Each budget is the size the harness diet (December
 * 2026) left plus about 5%. Growing past one is a choice: cut something, or raise the budget here
 * and say what the bytes buy.
 */
const ROOT = path.join(__dirname, "..", "..");
const AI = path.join(ROOT, "ai");
const size = (file: string) => statSync(file).size;

const over = (file: string, budget: number) => {
  const bytes = size(file);
  return bytes <= budget
    ? null
    : `${path.relative(ROOT, file)} is ${bytes.toLocaleString("en")} bytes, over its budget of ${budget.toLocaleString("en")} (about ${Math.round(bytes / 2.3).toLocaleString("en")} tokens). Trim it in its source (scripts/generate-ai-spec.cjs, ai/tooling/rules.md, the task file) or raise the budget in ai-harness-budget.test.ts and say why.`;
};

const BUNDLES: Record<string, number> = {
  "app-shell": 46_300,
  auth: 33_400,
  chat: 47_000,
  dashboard: 54_200,
  "docs-page": 33_200,
  editor: 41_300,
  "list-page": 46_100,
  "map-app": 44_700,
  "marketing-hero": 46_000,
  page: 41_000,
  pricing: 49_600,
  roadmap: 37_100,
  settings: 47_600,
};

const SLICE_MAX = 6_800;
const SLICE_MEDIAN = 800;
const SLICE_TOTAL = 309_000;

describe("ai harness byte budgets", () => {
  it("keeps AGENTS.md small", () => {
    expect(over(path.join(ROOT, "AGENTS.md"), 4_500)).toBeNull();
  });

  it("keeps the component index small", () => {
    expect(over(path.join(AI, "index.md"), 4_650)).toBeNull();
  });

  it("has a budget for every bundle and nothing else", () => {
    const ids = readdirSync(path.join(AI, "bundles"))
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.slice(0, -3));
    expect(ids.sort(), "a new bundle needs a budget in ai-harness-budget.test.ts").toEqual(
      Object.keys(BUNDLES).sort(),
    );
  });

  it.each(Object.entries(BUNDLES))("keeps bundles/%s.md within budget", (id, budget) => {
    expect(over(path.join(AI, "bundles", `${id}.md`), budget)).toBeNull();
  });

  it("keeps the component slices small", () => {
    const dir = path.join(AI, "components");
    const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
    expect(files.length).toBeGreaterThan(0);
    expect(files.map((f) => over(path.join(dir, f), SLICE_MAX)).filter(Boolean)).toEqual([]);
    const sizes = files.map((f) => size(path.join(dir, f))).sort((a, b) => a - b);
    const median = sizes[Math.floor(sizes.length / 2)];
    expect(
      median,
      `the median slice is ${median} bytes, over its budget of ${SLICE_MEDIAN}`,
    ).toBeLessThanOrEqual(SLICE_MEDIAN);
    const total = sizes.reduce((a, b) => a + b, 0);
    expect(
      total,
      `the slices total ${total} bytes, over their budget of ${SLICE_TOTAL}`,
    ).toBeLessThanOrEqual(SLICE_TOTAL);
  });
});

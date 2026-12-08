import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Byte budgets for what an agent reads: AGENTS.md, one bundle and a few
 * component slices. Every later turn of a run re-sends them, so a few KB here
 * cost tens of KB a run. Each budget is the size the harness diet (December
 * 2026, second round: pricing and app-shell cut again) left plus about 5%. Growing past one is a choice: cut something, or raise the budget here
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
  "app-shell": 44_300,
  // +200 B (Dec 2026): the house-look line every bundle carries.
  // No-grey-fills rule (Lorant 8 Dec: grey surfaces look dull).
  auth: 33_100,
  chat: 46_200,
  dashboard: 52_600,
  "docs-page": 32_400,
  // +600 (Dec 2026): Icon box, the props and its gotcha, which replace the
  // Row-around-an-Icon boxes agents hand-built in the editor's media list.
  // +5,300 (5 Dec 2026): the Pro look. On 3.4.0 the blind judge picked
  // shadcn's video editor 6-0: misaligned unnamed tracks, a blank canvas on a
  // phone, a bare inspector. The gold example now has a ruler and named
  // tracks, a framed canvas with a timecode, a designed empty inspector and
  // the phone Drawer, and Drawer's slice comes with it.
  // +100 B (Dec 2026): the one-border-per-edge rule.
  // Clip tones per source and the meta line (Lorant 8 Dec: one wash per track read as flat).
  // Lorant's 8 Dec editor review: media rows, symbol-only header, one transport
  // timecode, no neutral clips, stage padding, track controls column.
  editor: 48_700,
  "list-page": 44_800,
  "map-app": 43_200,
  "marketing-hero": 45_300,
  page: 39_600,
  pricing: 44_100,
  roadmap: 36_200,
  settings: 46_800,
};

const SLICE_MAX = 6_800;
const SLICE_MEDIAN = 800;
// +11,000 (7 Dec 2026): the twelve billing blocks. Most of it is
// BillingProvider's slice (the adapter and its types) and the labels type;
// the blocks inside the provider take no adapter, so their slices stay small.
// +500 for ScrubberBlock.meta and ScrubberTrack.controls (8 Dec editor review).
const SLICE_TOTAL = 320_500;

describe("ai harness byte budgets", () => {
  it("keeps AGENTS.md small", () => {
    expect(over(path.join(ROOT, "AGENTS.md"), 4_500)).toBeNull();
  });

  // One December 2026 run listed ai/tooling and read spec.json and four more
  // tool files: 8.8% of the round's input. The folder opens with a README
  // that sends an agent back.
  it("sends an agent that lists ai/tooling back to AGENTS.md", () => {
    const readme = readFileSync(path.join(AI, "tooling", "README.md"), "utf8");
    expect(readme).toMatch(/^# ai\/tooling: for tools, not for agents/);
    expect(readme).toContain("AGENTS.md");
    expect(size(path.join(AI, "tooling", "README.md"))).toBeLessThan(1_000);
  });

  it("starts AGENTS.md with the read list", () => {
    const lines = readFileSync(path.join(ROOT, "AGENTS.md"), "utf8").split("\n");
    expect(lines[2]).toMatch(
      /^\*\*Read in one step, by path, no folder listings:\*\* `ai\/bundles\//,
    );
    expect(lines[2]).toContain("Never `ai/tooling/`");
  });

  it("keeps the component index small", () => {
    // 4,850 (7 Dec 2026): the billing blocks' names.
    expect(over(path.join(AI, "index.md"), 4_850)).toBeNull();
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

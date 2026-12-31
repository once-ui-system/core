import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import spec from "../../ai/tooling/spec.json";

/**
 * In the 2.1.0-rc.0 benchmark an agent opened the 131 KB `spec.json` in 50
 * of 60 runs, each time to look up a type a slice named but did not define,
 * and it read the 40 KB catalog and a dozen slices one call at a time. These
 * keep the harness an agent reads self-contained and small.
 */
// The JSON the tools read is under ai/tooling/; the Markdown an agent reads
// (bundles, slices) is under ai/.
const AI = path.join(__dirname, "..", "..", "ai");
const TOOLING = path.join(AI, "tooling");
const read = (file: string) => JSON.parse(readFileSync(path.join(TOOLING, file), "utf8"));
const types = spec.types as unknown as Record<string, unknown>;
const typeNames = (value: unknown) =>
  [...JSON.stringify(value ?? null).matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)]
    .map(([word]) => word)
    .filter((word) => Object.hasOwn(types, word));

type Slice = { props?: unknown; returns?: unknown; types?: Record<string, unknown> };
const slices = readdirSync(path.join(TOOLING, "components")).map(
  (file) => [file, read(`components/${file}`) as Slice] as const,
);
const index = read("tasks/index.json") as { tasks: { id: string; file: string }[] };

describe("ai harness without spec.json", () => {
  it.each(slices)("%s defines every type it names", (_, slice) => {
    const defined = slice.types ?? {};
    const named = typeNames([slice.props, slice.returns, Object.values(defined)]);
    expect(named.filter((name) => !defined[name])).toEqual([]);
  });

  it("never sends an agent to spec.json from a slice, a bundle or the compact rules", () => {
    for (const [file, slice] of slices)
      expect([file, JSON.stringify(slice)]).not.toContain("spec.json");
    for (const file of readdirSync(path.join(AI, "components"))) {
      expect([file, readFileSync(path.join(AI, "components", file), "utf8")]).not.toContain(
        "spec.json",
      );
    }
    for (const file of readdirSync(path.join(AI, "bundles"))) {
      expect(readFileSync(path.join(AI, "bundles", file), "utf8")).not.toMatch(/see spec\.json/);
    }
    const rules = readFileSync(path.join(TOOLING, "rules.compact.md"), "utf8");
    expect(rules.match(/spec\.json/g)).toHaveLength(1);
    expect(rules).toMatch(/Never open `spec\.json`/);
  });

  // 25,000 until 2.4; raised by 500 bytes, about 125 tokens, for the AI
  // components (loader, working line, voice, mascot) so no existing purpose
  // had to be cut to fit them. 3.0 adds 300 more, about 75 tokens, for
  // Sparkline and ChartSummary, which arrived with the catalog at 25,497.
  // The 2.x merge adds 300 more for LogoLoader, Logo's monogram and Map's
  // globe, which brought it to 25,899. GallerySection adds 100 more; it
  // brought the catalog to 26,132. EmptyState brought it to 26,197. The
  // components pulled forward from 3.1 (Sidebar, Combobox, Calendar,
  // StatTile, PeerCursor, canvas, RichTextEditor and the Map additions)
  // get 2,300 more, about 575 tokens, so each keeps a purpose line. The
  // held 3.0 work (MascotPanel and its parts, the settings blocks, Scene,
  // the control-room primitives, theme presets) brought it to 29,645; the
  // cap moves to 30,500, about 125 tokens of headroom. The own icon set (178
  // names, 71 more) brought it to 30,968; the cap moves to 31,200. 3.1
  // (colour tokens at any opacity, WorkspaceSwitcher, then TabBar,
  // WorkspacePanel, ColorButton and mascot mediums) moves it to 32,500.
  // ColorPicker (its purpose line, about 30 tokens) moves it to 32,700. The
  // venue feature icons (20 names) bring it to 32,683. Undo, redo, archive, at,
  // zoomIn and zoomOut (6 names) bring it to 32,731; the cap moves to 32,800.
  // PageTabs, TabBarMore, StatTiles and BreakdownList (3.2's app gaps) move
  // it to 33,189; the cap moves to 33,300. LandingPage (blocks' landing kit)
  // brings it to 33,303; the cap moves to 33,400. ComparisonSection (a
  // landing table and chart) and the landing kit's parts (StageHeader,
  // CountingStats, ClosingCta, MomentBand, LandingEffectSlot) bring it to
  // 34,117; the cap moves to 34,200. SettingsDialog (personal settings in a
  // dialog) brings it to 34,313; the cap moves to 34,400. The billing blocks
  // (PlanPicker, BillingOverview, AddonList, CreditsCard, InvoiceList,
  // CheckoutDialog, the payout views and their provider) bring it to 36,253;
  // the cap moves to 36,400. useForm, FileTree's checkboxes and lazy folders,
  // DatePicker's blocked dates and presets, and RTL with LabelsProvider (3.5's
  // app-depth gaps) bring it to about 36,500; the cap moves to 36,800. The four OAuth consent
  // blocks (OAuthConsent, ConsentChoiceList, ConsentLogos, OAuthConsentNotice)
  // bring it to 36,939 (9 Dec 2026); the cap moves to 37,100. AppShell and
  // AppAppearance (the app shell from app.json) bring it to 37,326 (10 Dec
  // 2026); the cap moves to 37,500.
  // Agents no longer load the catalog (ai/index.md replaced it), but the
  // docs site, the MCP server and the studio still do.
  // MascotLoader (12 Dec 2026) moves it to 37,600. PullToRefresh (12 Dec
  // 2026) brings it to 37,683; the cap moves to 37,800.
  // The notification center (13 Dec 2026) brings it to 38,213; the cap moves to 38,500.
  // Markdown and StreamingMarkdown (16 Dec 2026) bring it to 38,767, and the
  // newsletter blocks to 39,171; the cap moves to 39,400. StateArtProvider
  // (the app mascot in EmptyState, 18 Dec 2026) moves it to 39,500.
  // CanvasGraph and CanvasPorts (the node graph, 20 Dec 2026): 39,800.
  // FillScreen (21 Dec 2026): 40,000.
  // AppPageHeader and AppPageActions (31 Dec 2026): 40,500.
  // SoundProvider and SoundSettings (31 Dec 2026): 40,900.
  it("keeps the catalog small enough to load on every task", () => {
    expect(statSync(path.join(TOOLING, "catalog.json")).size).toBeLessThan(40_900);
  });
});

describe("ai task bundles in one file", () => {
  it.each(index.tasks.map((t) => [t.id, t.file] as const))(
    "%s has a bundle with every slice, type and gotcha its task names",
    (id, file) => {
      const task = read(file) as { components: string[]; gotchas?: string[] };
      const bundle = read(`bundles/${id}.json`) as {
        components: Record<string, Slice>;
        gotchas: Record<string, string>;
        mixins: Record<string, unknown>;
        types: Record<string, unknown>;
      };
      expect(Object.keys(bundle.components)).toEqual(task.components);
      expect(Object.keys(bundle.gotchas)).toEqual(task.gotchas ?? []);
      const named = typeNames([
        Object.values(bundle.components).map((c) => [c.props, c.returns]),
        Object.values(bundle.mixins),
        Object.values(bundle.types),
      ]);
      expect(named.filter((name) => !bundle.types[name])).toEqual([]);
    },
  );
});

/**
 * In the 2.1.0 benchmark an agent made 10 calls a run, and from the JSON
 * bundle on it re-sent 20k–60k tokens of docs on each call to fetch one or
 * two more files: the rules, the example, a slice the bundle lacked. The
 * Markdown bundle is the one file an agent reads before writing.
 */
describe("ai task bundles as one Markdown read", () => {
  it.each(index.tasks.map((t) => [t.id, t.file] as const))(
    "%s carries the rules, its components, the common ones, its gotchas and its example",
    (id, file) => {
      const task = read(file) as {
        components: string[];
        gotchas?: string[];
        example?: string | string[];
        omit?: string[];
      };
      const md = readFileSync(path.join(AI, "bundles", `${id}.md`), "utf8");
      const gotchas = read("gotchas.json") as Record<string, { rule: string; inRules?: boolean }>;
      // `omit` drops a common component the task's screens never use.
      const common = ["Button", "IconButton", "Input", "Dialog"].filter(
        (name) => !task.omit?.includes(name),
      );
      for (const name of [...task.components, ...common]) {
        if (Object.hasOwn(spec.components, name)) expect(md).toContain(`\n### ${name}`);
      }
      for (const name of task.omit ?? []) {
        if (!task.components.includes(name)) expect(md).not.toContain(`\n### ${name}\n`);
      }
      // The end of each rule: the start may point at a file the bundle replaces.
      // A gotcha the rules already state is in the bundle once, as a rule.
      for (const id of task.gotchas ?? []) {
        if (gotchas[id].inRules) expect(md).not.toContain(`- ${gotchas[id].rule}`);
        else expect(md).toContain(gotchas[id].rule.slice(-60));
      }
      expect(md).toContain("## Layout");
      if (task.example) expect(md).toContain("## Gold example");
      expect(md).not.toMatch(/see spec\.json/);
      // 50,000 until the 3.1 components moved into 3.0, then 60,000. The
      // harness diet scoped the rules and cut the examples to their skeleton;
      // ai-harness-budget.test.ts holds each bundle to its own size.
      expect(md.length).toBeLessThan(55_000);
    },
  );

  it("is what AGENTS.md routes to, task by task", () => {
    const agents = readFileSync(path.join(AI, "..", "AGENTS.md"), "utf8");
    for (const { id } of index.tasks) expect(agents).toContain(`\`ai/bundles/${id}.md\``);
  });
});

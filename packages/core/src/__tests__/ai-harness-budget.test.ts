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

// 30 Dec 2026: Text's and Heading's `letterSpacing`, `uppercase` and `maxWidth`
// (about 150 bytes in every bundle that lists TextProps), and the `typography`
// types in marketing-hero's StyleScope slice.
const BUNDLES: Record<string, number> = {
  // +250 (21 Dec 2026): Nav `groups`/`groupsOpenOn`, NavGroup `display`/`openOn`
  // and NavItem `suffix`, the flyout groups Lorant asked for.
  // +300 (25 Dec): `menu`, `onRename` and the rename props on NavItem and NavGroup.
  "app-shell": 45_200, // +150 (21 Dec): Kbar anchor, shortcut, tabs, queryItem, preview
  auth: 32_700,
  chat: 46_200,
  dashboard: 52_700,
  "docs-page": 32_400,
  // +600 (Dec 2026): Icon box, the props and its gotcha, which replace the
  // Row-around-an-Icon boxes agents hand-built in the editor's media list.
  // +5,300 (5 Dec 2026): the Pro look. On 3.4.0 the blind judge picked
  // shadcn's video editor 6-0: misaligned unnamed tracks, a blank canvas on a
  // phone, a bare inspector. The gold example now has a ruler and named
  // tracks, a framed canvas with a timecode, a designed empty inspector and
  // the phone Drawer, and Drawer's slice comes with it.
  editor: 46_400,
  // 45,000 (18 Dec 2026): EmptyState joins the list page, and the shared states
  // rule names EmptyState kinds for errors and the 404 page.
  "list-page": 45_200,
  "map-app": 43_200,
  // 45,400 (19 Dec 2026): artwork in solid fills, small tiles two to a row on phones.
  "marketing-hero": 46_500,
  // 39,700 (24 Dec 2026): FillScreen and ChatScreen join the page index.
  // 39,900 (31 Dec 2026): AppPageHeader and AppPageActions.
  page: 40_100,
  pricing: 44_200,
  roadmap: 36_200,
  settings: 46_800,
};

// 6,900 (9 Dec 2026): LabelsProvider's slice names every component's labels
// type, and DatePicker's presets and FileTree's labels land in it with 3.5.
// 7,000 (15 Dec 2026): Table's phone sort select labels (sortBy, sortNone,
// ascending, descending) in TableLabels.
// 7,200 (16 Dec 2026): app.json `phone.topBar` in AppShell's slice.
// 7,300 (18 Dec 2026): app.json `entry` (signed-in redirect, splash) in AppShell's slice.
// 7,700 (18 Dec 2026): app.json `phone.moreLook` and the nav item `hue` in
// AppShell's slice (the phone launcher).
// 7,900 (18 Dec 2026): AppShell's `stateArt` (the mascot in every EmptyState).
// 8,000 (19 Dec 2026): `phone.more`'s three cases (sheet, rail, none).
// 8,100 (19 Dec 2026): app.json `appearance.emphasis` (soft or solid) and its label.
// 8,250 (27 Dec 2026): app.json `app.wordmark`, the bell in `phone.topBar` and
// the notifications adapter's `href`.
// 8,650 (29 Dec 2026): app.json `nav.customize`, the nav item `more` and the
// words of the Customize sidebar dialog.
// 8,750 (31 Dec 2026): app.json `header`, and the nav item `tabs` and `info`.
// 9,100 (1 Jan 2027): AppShell's `pageHeader`, the look of every page header.
const SLICE_MAX = 9_100;
const SLICE_MEDIAN = 800;
// +11,000 (7 Dec 2026): the twelve billing blocks. Most of it is
// BillingProvider's slice (the adapter and its types) and the labels type;
// the blocks inside the provider take no adapter, so their slices stay small.
// +1,000 (8 Dec 2026): MapModel, a 3D model on a Map.
// +9,000 (8 Dec 2026): the app-depth gaps. LabelsProvider (about 6,700 bytes:
// its one prop names every component's labels type), DatePicker's
// isDateDisabled, presets and minRange/maxRange (about 670) and FileTree's
// checkable, loadChildren and labels (about 280).
// +2,000 (9 Dec 2026): the four OAuth consent blocks.
// +7,500 (10 Dec 2026): AppShell and AppAppearance. Most of it is the
// AppManifest and adapter types app.json needs; the settings blocks' adapters
// stay out of AppShell's slice (appSettingsSections takes them).
// +5,000 (10 Dec 2026): AuthFlow, and app.json's auth section (AuthSpec) in
// AppShell's slice. The adapters' provider client shapes are not in a slice.
// +500 (11 Dec 2026): CountFx's roll props (`from`, `motionBlur`, `direction`,
// `out-quart`), listed in CountFx's and CountdownFx's slices, and TiltFx `light`.
// +600 (12 Dec 2026): MascotLoader, the mascot splash every Dopler app loads with.
// +900 (13 Dec 2026): LiquidGlass, and Button's `glass` variant.
// +3,000 (13 Dec 2026): the notification center (NotificationBell,
// NotificationPanel, NotificationRow) and Dropdown's `sheet`.
// +200 (15 Dec 2026): Table's phone layout (`phone`, `phoneLayout`), which
// left preview 13 bytes over, and Slider's `origin` and `inline` variant.
// +300 (15 Dec 2026): app.json `phone.moreFoot` in AppShell's slice.
// +600 (15 Dec 2026): blocks HelpMenu's slice (one Help button for app headers)
// and AppShell's `feedbackUnread` adapter.
// +200 (16 Dec 2026): the landing CTA hover (`hover` on ClosingCta,
// `primaryHover` on HeroSection and CtaSection).
// +700 (16 Dec 2026): MascotPanel's `choices` prop and Medium/Seed rows, Slider `tone`.
// +200 (16 Dec 2026): Slider `haptics`, StyleScope `tint`.
// +1,300 (16 Dec 2026): Markdown and StreamingMarkdown, the zero-dependency
// renderer for AI answers.
// +1_100 (16 Dec 2026): ThemeProvider `tint`, StylePanel's Tint row and its
// option labels, repeated in every StylePanel part's slice.
// +2_900 (16 Dec 2026): the newsletter blocks' three slices (NewsletterOptIn,
// NewsletterSignup, NewsletterSetting) and their labels type.
// +300 (16 Dec 2026): app.json `phone.topBar` (Help, then the avatar).
// +200 (16 Dec 2026): Markdown `size` and the MDX elements\' `size` prop.
// +1_000 (18 Dec 2026): app.json `entry` and AppSplash's slice (it takes
// `app` and `entry`, not the whole manifest, to stay small).
// +600 (18 Dec 2026): TabBarMore `look` and `searchLabel`, and app.json
// `phone.moreLook` and the nav item `hue` (the phone launcher).
// +700 (18 Dec 2026): StateArtProvider's slice, EmptyState `kind` and
// AppShell `stateArt` (the app mascot in empty, error and 404 states).
// +2_400 (20 Dec 2026): CanvasGraph and CanvasPorts' slices (the node graph
// for workflow builders: ports, edges, drag-to-connect).
// +300 (19 Dec 2026): `emphasis` (soft or solid) on the style config, StyleScope and app.json.
// +500 (21 Dec 2026): Nav `groups`/`groupsOpenOn`, NavGroup `display`/`openOn`,
// NavItem `suffix` (flyout groups), on top of the sections' `backdrop`,
// `spacing` and `align` from the same day.
// +500 (22 Dec 2026): AccordionGroup `variant` and `size`.
// +1_100 (18 Dec 2026): ChatScreen's slice, ChatMessage `reactions` and the
// `answer` variant, ChatMessageList `contentMaxWidth`.
// +400 (21 Dec 2026): FillScreen's slice (split pages whose panes scroll alone).
// +1_000 (24 Dec 2026): QuoteShare's slice.
// +700 (24 Dec 2026): ReadingProgress' slice.
// +300 (27 Dec 2026): InfiniteScroll `labels`, there and in LabelsProvider's.
// +200 (27 Dec 2026): app.json `app.wordmark` and the phone bell, see SLICE_MAX.
// +200 (28 Dec 2026): app.json `auth.plans`, AuthFlow `plans` and `search`.
// +700 (29 Dec 2026): app.json `nav.customize`, see SLICE_MAX.
// +100 (29 Dec 2026): TabBarMore `header` and its AppShell slot, and the two
// words of the phone slots in Customize sidebar.
// +1_000 (31 Dec 2026): AppPageHeader and AppPageActions, see SLICE_MAX.
// +2_800 (30 Dec 2026): the `typography` config and its types, in
// ThemeProvider's, ThemeInit's and StyleScope's slices.
// +700 (31 Dec 2026): SoundProvider and SoundSettings.
// +600 (1 Jan 2027): AppShell `pageHeader` and the two AppPageHeader props,
// with `ink` merged in beside them.
const SLICE_TOTAL = 373_300;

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
    // 4,950 (9 Dec 2026): useForm and LabelsProvider (3.5's app-depth gaps).
    // 5,050 (9 Dec 2026): the OAuth consent blocks' names.
    // 5,100 (12 Dec 2026): PullToRefresh.
    // 5,250 (13 Dec 2026): the notification center's names.
    // 5,300 (16 Dec 2026): the newsletter blocks' names.
    // 5,400 (20 Dec 2026): CanvasGraph and CanvasPorts.
    // 5,450 (31 Dec 2026): AppPageHeader and AppPageActions.
    // 5,500 (31 Dec 2026): SoundProvider and SoundSettings.
    expect(over(path.join(AI, "index.md"), 5_500)).toBeNull();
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

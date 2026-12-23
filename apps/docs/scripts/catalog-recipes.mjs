/**
 * Hand-picked previews for the Components overview tiles, read by
 * `render-catalog.mjs`. A page with no recipe gets its first live example.
 * A recipe says where a better picture is and what to do before taking it:
 *
 *   url      another page to shoot: a docs path ("/modules/map#markers"), or
 *            "dev:/path" for the dev sandbox's proof pages (apps/dev, run with
 *            `pnpm dev:dev`, or pass --dev <url>). "{theme}" becomes light or dark.
 *   example  which live example on the page, counted from 0 (default 0)
 *   image    take the page's Nth large screenshot instead of an example
 *   steps    what to do first: ["click", selector], ["hover", selector],
 *            ["press", "Control+K"], ["wait", ms], ["scroll", selector],
 *            ["eval", "js run in the page"]
 *   popover  also take in what the steps opened (a menu, a tooltip, a dialog
 *            in a portal), next to the example that opened it
 *   subject  a CSS selector to shoot instead, padded by `pad`, or "viewport"
 *            for the whole window (an app screen, an open dialog)
 *   union    shoot every visible match of `subject` as one box (a trigger
 *            and the panel it opened)
 *   minFill  a lower bar for `--check`, for a tile that is meant to be sparse
 *   narrow   cap the example's content at this many pixels wide, so a field
 *            or a bar fills the tile instead of drawing a thin line across it
 *   cover    fill the tile with the top of a tall example instead of
 *            shrinking all of it
 *   zoom     the most a small subject may grow (default 2.2)
 *   viewport the window for a "viewport" shot (default 1280 x 800)
 *   waitUntil / settle  when to start: Playwright's goto event (default
 *            "networkidle") and the ms after it (default 1200)
 *   size     2 renders the tile at twice the size, for the featured row
 *
 * After a change, render the slugs you touched and look at them, then run
 * `node scripts/render-catalog.mjs --check`: it fails on a tile that is
 * nearly empty or still missing.
 */

/** The featured App building blocks row is shown larger. */
const large = { size: 2 };

/** A field or a bar drawn at a field's width, not the whole column. */
const field = { narrow: 340 };
/** Open what the example's button opens, and show both. */
const opens = (label) => ({
  steps: [
    ["click", `[data-exclude-nav] > div button:has-text("${label}")`],
    ["wait", 700],
  ],
  popover: true,
});

export const recipes = {
  // App building blocks: real screens from the dev sandbox's proof pages,
  // in the tile's own theme.
  "apps/appShell": {
    ...large,
    url: "dev:/app-shell-proof/fjell/home?theme={theme}",
    subject: "viewport",
    viewport: { width: 1280, height: 800 },
    steps: [
      ["press", "Control+b"],
      ["wait", 900],
    ],
  },
  "apps/authFlow": { ...large, url: "dev:/auth-flow-proof", subject: "viewport" },
  "apps/oauthConsent": {
    ...large,
    url: "dev:/oauth-consent-proof",
    subject: "viewport",
    viewport: { width: 1280, height: 1000 },
  },
  "apps/settingsBlocks": { ...large, steps: [["wait", 2500]] },
  "apps/billingBlocks": { ...large, cover: true },
  "apps/sidebar": { ...large },
  "apps/tabBar": { ...large },
  "apps/workspaceSwitcher": {
    ...large,
    url: "dev:/workspace-switcher-proof",
    steps: [
      ["click", "button:has-text('Ember')"],
      ["wait", 700],
    ],
    subject: "viewport",
    viewport: { width: 1000, height: 625 },
  },
  "apps/notificationCenter": {
    ...large,
    url: "dev:/notification-center-proof",
    steps: [
      ["click", "button[aria-label*='otification']"],
      ["wait", 900],
    ],
    subject: "viewport",
    viewport: { width: 1000, height: 625 },
  },

  // Product modules: the richest example, not the first.
  "modules/ai": { example: 4 },
  // An empty drop zone is what it looks like; its dashed edge is faint.
  "modules/mediaUpload": { minFill: 0.04 },
  "modules/codeBlock": { example: 2 },
  "modules/runtimeCatalog": {
    url: "dev:/runtime-catalog-proof",
    subject: "viewport",
    viewport: { width: 1100, height: 690 },
  },
  "modules/kbar": {
    url: "/components/overview",
    subject: "viewport",
    steps: [
      ["press", "Control+k"],
      ["wait", 900],
    ],
  },
  "components/newsletterBlocks": {
    url: "dev:/newsletter-proof",
    subject: "viewport",
    viewport: { width: 1100, height: 690 },
  },
  "components/headerMenu": {
    url: "dev:/nav-kit-proof",
    subject: "viewport",
    viewport: { width: 390, height: 640 },
    steps: [
      ["click", "header button, button[aria-label='Open menu']"],
      ["wait", 1200],
    ],
  },

  // Layout and content: an example that shows the idea.
  "components/flex": { example: 3 },
  "components/line": { example: 2, minFill: 0.2 },

  // Overlays: open them.
  "components/dropdown": opens("Select an option"),
  "components/dialog": opens("Open Dialog"),
  "components/drawer": { ...opens("Open drawer"), subject: "viewport" },
  "components/hoverCard": {
    example: 2,
    steps: [
      ["hover", "[data-exclude-nav] > div a"],
      ["wait", 1600],
    ],
    popover: true,
  },
  "components/tooltip": { example: 3, zoom: 3, minFill: 0.25 },
  // Toasts dismiss themselves after 6 s: shoot before the page goes idle.
  "components/toast": { waitUntil: "load", settle: 1500 },
  "components/option": { example: 3, narrow: 360 },
  "components/scrollToTop": {
    steps: [
      [
        "eval",
        "document.querySelectorAll('[data-visible=false]').forEach((el) => el.setAttribute('data-visible', 'true'))",
      ],
      ["wait", 600],
    ],
    zoom: 3,
    minFill: 0.25,
  },
  "effects/celebrationFx": { steps: [["wait", 200]], minFill: 0.2 },
  "effects/typeFx": { steps: [["wait", 3000]], pad: 120 },
  "components/banner": { minFill: 0.2 },
  "components/navIcon": { narrow: 200, zoom: 3 },
  "components/styleOverlay": { ...opens("Open"), subject: "viewport" },

  // Fields: at a field's width; the pickers open.
  "form-controls/input": field,
  "form-controls/textarea": field,
  "form-controls/numberInput": field,
  "form-controls/tagInput": field,
  "form-controls/colorInput": field,
  "form-controls/combobox": {
    ...field,
    steps: [
      ["click", "[data-exclude-nav] > div input"],
      ["wait", 700],
    ],
    popover: true,
  },
  "form-controls/select": {
    ...field,
    steps: [
      ["click", "[data-exclude-nav] > div input, [data-exclude-nav] > div button"],
      ["wait", 700],
    ],
    popover: true,
  },
  "form-controls/dateInput": {
    ...field,
    steps: [
      ["click", "[data-exclude-nav] > div input, [data-exclude-nav] > div button"],
      ["wait", 700],
    ],
    popover: true,
  },
  "components/slider": field,
  "components/progressBar": field,
  "components/scrubber": field,
  "data/linearGauge": field,

  // Sparse by nature.
  "modules/scene": { minFill: 0.3 },
  "effects/shineFx": { minFill: 0.3 },

  // Small by nature: let them grow more.
  "components/spinner": { zoom: 4, minFill: 0.15 },
  "components/statusIndicator": { zoom: 4, minFill: 0.2 },
  "components/icon": { zoom: 3 },
  "components/logo": { zoom: 3 },
  "components/smartLink": { zoom: 3 },
  "components/kbd": { zoom: 3 },
  "components/inlineCode": { zoom: 3 },
  "components/themeSwitcher": { zoom: 3 },
  "components/visuallyHidden": { zoom: 3 },
};

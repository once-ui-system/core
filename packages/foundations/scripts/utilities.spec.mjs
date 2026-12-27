/**
 * The utility class surface, as data.
 *
 * `scss/styles/` was 5,789 lines of hand-written classes with not one loop in
 * it — every `.p-16`, `.mt-24` and `.g-8` typed out in full. The cost is not
 * the typing, it is that a hand-maintained matrix drifts: `.mx-48` and
 * `.mx-56` were simply missing while every sibling family had all 23 tokens,
 * and no reader of 1,504 lines was ever going to notice. A matrix belongs in
 * a loop, and the values belong in one place both the loop and the docs can
 * read.
 *
 * Generated CSS is emitted to `scss/styles/<name>.generated.scss`, which the
 * entrypoint imports. The generator is idempotent and CI fails if the checked-in
 * output does not match a fresh run, so the file on disk is always the file the
 * spec describes.
 */

/** Static spacing steps, then the five viewport-responsive ones. */
export const SPACING_TOKENS = [
  "0",
  "1",
  "2",
  "4",
  "8",
  "12",
  "16",
  "20",
  "24",
  "32",
  "40",
  "48",
  "56",
  "64",
  "72",
  "80",
  "104",
  "128",
  "160",
  "xs",
  "s",
  "m",
  "l",
  "xl",
];

/** A t-shirt size scales with the viewport; a numeric step never does. */
export const spacingVar = (token) =>
  /^\d+$/.test(token) ? `var(--static-space-${token})` : `var(--responsive-space-${token})`;

/**
 * Prefix → the properties it sets. The prefixes spell the prop out
 * (`padding-top-16`, not `pt-16`) since 3.0: Tailwind CSS owns `p-*`, `mt-*`
 * and the rest with a different scale (its `p-4` is 1rem, Once UI's 4px), and
 * an app that uses both would see Tailwind's rule land on Once UI's elements.
 * `g-*` has no Tailwind namesake, so gap keeps its short prefix. `x`/`y` expand to the two physical sides
 * rather than to `inline`/`block` logical properties, matching what the
 * hand-written file shipped; changing that is a separate, visible decision.
 */
export const SPACING_FAMILIES = [
  { prefix: "margin", props: ["margin"] },
  { prefix: "margin-x", props: ["margin-left", "margin-right"] },
  { prefix: "margin-y", props: ["margin-top", "margin-bottom"] },
  { prefix: "margin-top", props: ["margin-top"] },
  { prefix: "margin-right", props: ["margin-right"] },
  { prefix: "margin-bottom", props: ["margin-bottom"] },
  { prefix: "margin-left", props: ["margin-left"] },
  { prefix: "padding", props: ["padding"] },
  { prefix: "padding-x", props: ["padding-left", "padding-right"] },
  { prefix: "padding-y", props: ["padding-top", "padding-bottom"] },
  { prefix: "padding-top", props: ["padding-top"] },
  { prefix: "padding-right", props: ["padding-right"] },
  { prefix: "padding-bottom", props: ["padding-bottom"] },
  { prefix: "padding-left", props: ["padding-left"] },
  { prefix: "g", props: ["gap"] },
];

/**
 * `auto` is a margin value, not a spacing step: `marginLeft="auto"` pushes an
 * item to the end of its row and `marginX="auto"` centres a block. Padding
 * and gap have no `auto`, so only the margin families get it, at the base and
 * at every breakpoint.
 */
export const MARGIN_AUTO_PREFIXES = SPACING_FAMILIES.filter(({ prefix }) =>
  prefix.startsWith("margin"),
);

/**
 * Not part of the token matrix: a negative one-pixel gap that laps adjacent
 * borders onto each other so a row of bordered children reads as one hairline
 * instead of two. It takes a child selector, so it stays a hand-written pair
 * rather than being bent into the loop above.
 */
export const SPACING_EXTRAS = [
  { selector: ".g-horizontal--1 > *:not(:first-child)", decls: ["margin-left: -1px;"] },
  { selector: ".g-vertical--1 > *:not(:first-child)", decls: ["margin-top: -1px;"] },
];

/**
 * The viewport steps, narrowest first. This is the single source: `breakpoints.scss`
 * is generated from it, so the widths cannot be stated twice and drift — which
 * would have generated utilities and component styles switching at different
 * widths, tearing the layout mid-resize.
 */
export const BREAKPOINTS = [
  { key: "xs", query: "(max-width: 480px)" },
  { key: "s", query: "(max-width: 768px)" },
  { key: "m", query: "(max-width: 1024px)" },
  { key: "l", query: "(max-width: 1440px)" },
  // The one min-width step, and the reason the scale is complete.
  //
  // `xl` has always meant "above all the others" — the layout context resolves
  // it as `Infinity` — so a max-width query cannot express it; it is the space
  // past `l`, not a narrower slice. As a min-width query it means exactly what
  // the context already says it means, which keeps CSS and JS agreeing at
  // every width without inventing a sixth bucket for the widest screens.
  { key: "xl", query: "(min-width: 1441px)" },
];

/**
 * The order rules must be *emitted* in: `xl` first, then widest max-width down
 * to narrowest.
 *
 * The max-width steps all match on a narrow viewport, so the last one in the
 * file wins — emit ascending and `.xs-` would be overruled by `.l-` on a
 * phone, exactly backwards. `xl` leads because it is the only min-width step
 * and never overlaps the rest: at any width, either it matches or some max-width
 * step does, never both.
 */
export const BREAKPOINTS_CASCADE = [
  BREAKPOINTS.find((b) => b.key === "xl"),
  ...[...BREAKPOINTS].reverse().filter((b) => b.key !== "xl"),
];

export const POSITION_VALUES = ["relative", "fixed", "absolute", "sticky", "static"];

/** Offsets take the numeric steps only — no t-shirt sizes, unlike spacing. */
export const OFFSET_TOKENS = SPACING_TOKENS.filter((t) => /^\d+$/.test(t));

/**
 * Offsets are classed `offset-top-16` (3.0): Tailwind CSS's `top-16` is 4rem,
 * Once UI's 1rem, and the bare name would take Tailwind's rule in an app that
 * uses both.
 */
export const OFFSET_SIDES = ["top", "left", "bottom", "right"];

/**
 * `0` is emitted bare rather than as `var(--static-space-0)`.
 *
 * The token resolves to `0` either way, so this changes nothing in the
 * browser — but spacing.scss wrote the var and position.scss wrote the
 * literal, and reproducing each file exactly is what makes the switch to
 * generated output provable instead of merely plausible.
 */
export const offsetValue = (token) => (token === "0" ? "0" : `var(--static-space-${token})`);

/* ---------------------------------------------------------------- flex --- */

export const FLEX_DIRECTIONS = ["column", "row", "column-reverse", "row-reverse"];

export const FLEX_WRAP = [
  { suffix: "flex-wrap", value: "wrap" },
  { suffix: "flex-nowrap", value: "nowrap" },
  { suffix: "flex-wrap-reverse", value: "wrap-reverse" },
];

/** `flex: 0` through `flex: 12`. */
export const FLEX_VALUES = Array.from({ length: 13 }, (_, i) => String(i));

/** `justify-content` takes the distribution values as well as the positional ones. */
export const JUSTIFY_ALIGNMENTS = [
  { suffix: "start", value: "flex-start" },
  { suffix: "center", value: "center" },
  { suffix: "end", value: "flex-end" },
  { suffix: "between", value: "space-between" },
  { suffix: "around", value: "space-around" },
  { suffix: "even", value: "space-evenly" },
  { suffix: "stretch", value: "stretch" },
];

/**
 * `align-items` takes only the positional values.
 *
 * `space-between` and its siblings belong to `align-content`, so the browser
 * dropped `align-items: space-between` and computed `normal` — `.align-between`,
 * `.align-around` and `.align-even` were fifteen classes, counting breakpoints,
 * that did nothing at all.
 *
 * They are not emitted. Nothing renders differently: an element that used to
 * get a class doing nothing now gets no class. `horizontal` and `vertical` keep
 * their full unions, because which of the two properties a value reaches
 * depends on `direction` — on a row `horizontal` is `justify-content`, on a
 * column it is `align-items` — so the same value is meaningful on one axis and
 * meaningless on the other.
 */
export const ALIGN_ALIGNMENTS = [
  ...JUSTIFY_ALIGNMENTS.filter(({ suffix }) => !["between", "around", "even"].includes(suffix)),
  // `vertical="baseline"`: children line up on their first line of text.
  { suffix: "baseline", value: "baseline" },
];

/* -------------------------------------------------------------- border --- */

/** The colour families every scheme-keyed utility repeats over. */
export const SCHEMES = ["neutral", "brand", "accent", "info", "danger", "warning", "success"];

export const WEIGHTS = ["weak", "medium", "strong"];

/** Radius steps, in the source order the hand-written file used. */
export const RADIUS_SIZES = ["xl", "l", "m", "s", "xs"];

/** Nesting radii: an inner corner inset by 4 or 8 from its parent. */
export const RADIUS_NESTS = ["4", "8"];

/**
 * Corner groups and the physical corners each one rounds. `full` joins the
 * sized steps here but has no nesting variants.
 */
export const RADIUS_CORNERS = [
  { suffix: "top", corners: ["top-right", "top-left"] },
  { suffix: "right", corners: ["bottom-right", "top-right"] },
  { suffix: "bottom", corners: ["bottom-right", "bottom-left"] },
  { suffix: "left", corners: ["bottom-left", "top-left"] },
  { suffix: "top-left", corners: ["top-left"] },
  { suffix: "top-right", corners: ["top-right"] },
  { suffix: "bottom-right", corners: ["bottom-right"] },
  { suffix: "bottom-left", corners: ["bottom-left"] },
];

export const BORDER_STYLES = ["solid", "dashed"];

export const BORDER_WIDTHS = ["1", "2", "4", "6", "8"];

/** Only 1px exists per side; the wider steps are whole-border only. */
export const BORDER_SIDES = [
  { suffix: "top", props: ["border-top-width"] },
  { suffix: "bottom", props: ["border-bottom-width"] },
  { suffix: "left", props: ["border-left-width"] },
  { suffix: "right", props: ["border-right-width"] },
  { suffix: "x", props: ["border-left-width", "border-right-width"] },
  { suffix: "y", props: ["border-top-width", "border-bottom-width"] },
];

/* ---------------------------------------------------------- background --- */

/**
 * The three background ramps a scheme offers. `background` and `solid` take
 * their own token of the same name; the alpha ramp is named
 * `--<scheme>-alpha-<weight>`, without the `background` in the middle.
 */
export const BACKGROUND_RAMPS = [
  { suffix: "background", token: (scheme, w) => `--${scheme}-background-${w}` },
  { suffix: "solid", token: (scheme, w) => `--${scheme}-solid-${w}` },
  { suffix: "background-alpha", token: (scheme, w) => `--${scheme}-alpha-${w}` },
];

/**
 * Text selection inside a tinted surface, so the highlight stays legible
 * against whatever the surface is rather than falling back to the browser's
 * blue. Both rules pin the pair to the scheme's `weak` step regardless of the
 * surface's own weight — a selection that changed colour with the surface
 * would be the thing that needs the contrast checking, not the thing that
 * provides it.
 */
export const SELECTION_GROUPS = [
  {
    // Every background and alpha step shares one selection treatment.
    ramps: ["background", "background-alpha"],
    decls: (scheme) => [
      `background-color: var(--${scheme}-on-background-weak);`,
      `color: var(--${scheme}-background-weak);`,
    ],
  },
  {
    // Solid surfaces invert it: the selection reads as the page behind them.
    ramps: ["solid"],
    decls: (scheme) => [
      `background-color: var(--${scheme}-background-weak);`,
      `color: var(--${scheme}-on-background-medium);`,
    ],
  },
];

/* ------------------------------------------------------------- display --- */

/**
 * Overflow utilities, repeated at every breakpoint.
 *
 * `clip` and `visible` type-check on every `overflow` prop (they are
 * `CSSProperties["overflow"]`) and had no class, so they reached the DOM as a
 * class name with nothing behind it. They are placed so that, like the rest of
 * the list, a shorthand never beats a longhand set beside it: the two new
 * shorthands sit before every `-x`/`-y` rule, the four new longhands after
 * every shorthand. The existing rules keep their relative order, so nothing
 * that already collides resolves differently.
 */
export const OVERFLOW_RULES = [
  { suffix: "overflow-auto", prop: "overflow", value: "auto" },
  { suffix: "overflow-clip", prop: "overflow", value: "clip" },
  { suffix: "overflow-visible", prop: "overflow", value: "visible" },
  { suffix: "overflow-x-scroll", prop: "overflow-x", value: "scroll" },
  { suffix: "overflow-x-auto", prop: "overflow-x", value: "auto" },
  { suffix: "overflow-y-auto", prop: "overflow-y", value: "auto" },
  { suffix: "overflow-y-scroll", prop: "overflow-y", value: "scroll" },
  { suffix: "overflow-hidden", prop: "overflow", value: "hidden" },
  { suffix: "overflow-scroll", prop: "overflow", value: "scroll" },
  { suffix: "overflow-x-hidden", prop: "overflow-x", value: "hidden" },
  { suffix: "overflow-y-hidden", prop: "overflow-y", value: "hidden" },
  { suffix: "overflow-x-clip", prop: "overflow-x", value: "clip" },
  { suffix: "overflow-x-visible", prop: "overflow-x", value: "visible" },
  { suffix: "overflow-y-clip", prop: "overflow-y", value: "clip" },
  { suffix: "overflow-y-visible", prop: "overflow-y", value: "visible" },
];

/**
 * The minimal scrollbar, WebKit only — pseudo-elements with no matrix to them,
 * so they are stated rather than looped. They stay in this file because they
 * are what `scrollbar="minimal"` reaches for, alongside the overflow classes.
 *
 * With a mouse the thumb shows only while the pointer is over the box, or while
 * the keyboard focus is on or in it; its room stays, so nothing shifts. The
 * colour goes through a property on the box because Chromium does not repaint a
 * thumb whose own rule starts matching on `:hover`. A browser without `:has()`
 * drops the rule and keeps the thumb visible.
 */
export const SCROLLBAR_RULES = [
  {
    selector: ".scrollbar-minimal::-webkit-scrollbar",
    decls: [
      "background: var(--static-transparent);",
      "width: var(--static-space-4);",
      "height: var(--static-space-4);",
    ],
  },
  {
    selector: ".scrollbar-minimal::-webkit-scrollbar-track",
    decls: ["background: var(--static-transparent);"],
  },
  {
    selector: ".scrollbar-minimal::-webkit-scrollbar-thumb",
    decls: [
      "background: var(--scrollbar-thumb, var(--neutral-alpha-medium));",
      "transition: var(--transition-micro-medium);",
      "border-radius: var(--radius-full);",
    ],
  },
  {
    media: "(hover: hover)",
    selector: ".scrollbar-minimal:not(:hover, :focus-visible, :has(:focus-visible))",
    decls: ["--scrollbar-thumb: var(--static-transparent);"],
  },
  {
    selector: ".scrollbar-minimal::-webkit-scrollbar-thumb:hover",
    decls: ["background: var(--neutral-alpha-strong);"],
  },
  {
    selector: ".scrollbar-minimal::-webkit-scrollbar-corner",
    decls: ["background-color: var(--static-transparent);"],
  },
];

/** `opacity: 0` through `1`, in tenths, named by percentage. */
export const OPACITY_STEPS = Array.from({ length: 11 }, (_, i) => String(i * 10));

/** `-1` parks an element behind its siblings; the rest stack forward. */
export const Z_INDEX_STEPS = ["-1", ...Array.from({ length: 11 }, (_, i) => String(i))];

export const TRANSITIONS = ["micro", "macro"].flatMap((scale) =>
  ["short", "medium", "long"].map((length) => `${scale}-${length}`),
);

export const POINTER_EVENTS = ["none", "auto", "all"];

/**
 * `interactive` is the odd one out: it reads `--cursor-interactive`, which a
 * theme can point at a custom cursor. Every other value is the plain CSS
 * keyword of the same name.
 */
export const CURSORS = [
  "interactive",
  "pointer",
  "default",
  "text",
  "move",
  "not-allowed",
  "wait",
  "help",
  "grab",
  "grabbing",
  "zoom-in",
  "zoom-out",
];

/**
 * The four states a cursor preset draws (`cursor.generated.scss`) are custom
 * properties, so the utility classes follow a preset; with none set they are
 * the browser's own cursors.
 */
const CURSOR_PROPERTIES = {
  interactive: "var(--cursor-interactive)",
  pointer: "var(--cursor-pointer, pointer)",
  default: "var(--cursor-default, default)",
  text: "var(--cursor-text, text)",
  "not-allowed": "var(--cursor-disabled, not-allowed)",
};

export const cursorValue = (name) => CURSOR_PROPERTIES[name] ?? name;

/**
 * Enumerable effect properties, as classes, so a layout primitive can take
 * them as props and stay a server component. Before these, the only way to
 * write any of them was a `style` object, which is what moves `Flex` to the
 * client. Base only: none of them is a layout decision that changes per
 * breakpoint, and five copies would be most of their weight.
 *
 * `transform` is deliberately absent: it is what animations drive, frame by
 * frame, so it stays in `style`.
 */

/** `user-select`. Safari still needs the prefix, so both are written. */
export const USER_SELECT = ["none", "text", "all", "auto"];

/** Every `mix-blend-mode` keyword, plus `plus-lighter` for additive glows. */
export const BLEND_MODES = [
  "normal",
  "multiply",
  "screen",
  "overlay",
  "darken",
  "lighten",
  "color-dodge",
  "color-burn",
  "hard-light",
  "soft-light",
  "difference",
  "exclusion",
  "hue",
  "saturation",
  "color",
  "luminosity",
  "plus-lighter",
];

/**
 * The blur scale, on the static spacing steps rather than a token family of
 * its own: the t-shirt sizes match `radius` and `shadow`, and the radii they
 * resolve to are the ones the apps reached for by hand — 0.25rem behind a
 * popover, 1rem for a translucent surface (what `data-surface="translucent"`
 * uses), 3rem for an ambient glow.
 */
export const BLUR_SIZES = [
  { size: "xs", space: "4" },
  { size: "s", space: "8" },
  { size: "m", space: "16" },
  { size: "l", space: "32" },
  { size: "xl", space: "48" },
];

/* ---------------------------------------------------------------- grid --- */

/** A twelve-column grid; `columns-1` is a single `1fr` rather than a repeat. */
export const GRID_COLUMNS = Array.from({ length: 12 }, (_, i) => String(i + 1));

export const gridTemplate = (n) => (n === "1" ? "1fr" : `repeat(${n}, 1fr)`);

/**
 * Equal rows, on the same twelve steps and the same template as the columns.
 *
 * `Grid rows` was typed, documented ("how many equal rows") and in every
 * breakpoint object, and had no class: the prop fell through to the DOM as a
 * `rows` attribute and the grid's rows followed the content regardless.
 */
export const GRID_ROWS = GRID_COLUMNS;

/**
 * "As many columns as fit, each at least this wide" — the one grid the apps
 * kept writing by hand as `repeat(auto-fit, minmax(13rem, 1fr))`.
 *
 * The width is a custom property rather than a class per size, since any rem
 * or CSS length is valid; `Grid minColumnWidth` sets it inline on the same
 * element. `min(…, 100%)` keeps a single column from overflowing a container
 * narrower than the minimum. `auto-fit` rather than `auto-fill`: with fewer
 * items than tracks, the items stretch to fill the row instead of leaving
 * empty tracks at its end.
 */
export const GRID_AUTO_FIT = {
  selector: ".grid-columns-auto-fit",
  property: "--grid-min-column-width",
  template: "repeat(auto-fit, minmax(min(var(--grid-min-column-width), 100%), 1fr))",
};

/* ------------------------------------------------- colour, shadow, size --- */

/** Foreground ramps: text on a tinted background, and text on a solid fill. */
export const ON_RAMPS = ["on-background", "on-solid"];

export const SHADOW_SIZES = ["xs", "s", "m", "l", "xl"];

/** Max-width steps track the viewport, so they read the responsive scale. */
export const MAX_WIDTH_SIZES = ["xs", "s", "m", "l", "xl"];

/**
 * Sizing rules with no matrix behind them — a handful of fixed pairs, stated
 * rather than looped, because inventing a family for six rules would obscure
 * more than it saves.
 */
export const SIZE_RULES = [
  { selector: ".fill-width", decls: ["width: 100%;"] },
  { selector: ".fill-height", decls: ["height: 100%;"] },
  { selector: ".fill", decls: ["width: 100%;", "height: 100%;"] },
  { selector: ".fit-width", decls: ["width: fit-content;"] },
  { selector: ".fit-height", decls: ["height: fit-content;"] },
  { selector: ".fit", decls: ["width: fit-content;", "height: fit-content;"] },
];

/**
 * Sizes a breakpoint object sets. A size is any number or CSS length, so no
 * class matrix can hold it: `Flex` and `Grid` write the value to a custom
 * property on the element (`--m-max-width`) beside `.m-set-max-width`, which
 * reads it inside the media query. The first paint is then right at every
 * width, with no script. `!important`, because the base size is inline.
 */
export const BREAKPOINT_SIZE_PROPERTIES = [
  "width",
  "height",
  "min-width",
  "max-width",
  "min-height",
  "max-height",
  "aspect-ratio",
];

/**
 * "The viewport below the app header", for the scrolling pane of an app shell
 * and the panels that hang from its header. The apps wrote
 * `calc(100dvh - var(--static-space-56))` by hand, 25 times across five apps,
 * with the header height restated in each. `--header-height` is a token
 * (tokens/layout.scss); these read it where they are applied, so an app sets
 * it once. `dvh`, not `vh`: on mobile `vh` ignores the browser chrome and the
 * pane runs off-screen.
 */
export const BELOW_HEADER_PROPERTIES = ["height", "min-height", "max-height"];

export const belowHeaderValue = "calc(100dvh - var(--header-height))";

/* ---------------------------------------------------------- typography --- */

export const FONT_SIZES = ["xl", "l", "m", "s", "xs"];

/**
 * `align` and `wrap` on Text, Heading and Flex. They were inline styles on
 * every element that set them (a `nowrap` label, a centred heading), the most
 * frequent inline declarations core wrote after icon caps. Values outside
 * these lists still go inline.
 */
export const TEXT_ALIGNS = ["left", "center", "right", "justify", "start", "end"];
export const TEXT_WRAPS = ["wrap", "nowrap", "balance", "pretty", "stable"];

export const FONT_WEIGHTS = ["default", "normal", "medium", "strong"];

/**
 * Optical tracking for display type: the larger the size, the tighter it sets.
 * Only `display` carries it — headings and body text keep their natural
 * spacing — and `xs` gets none, being small enough that tightening would start
 * closing up the counters.
 */
export const DISPLAY_TRACKING = {
  xl: "-0.05em",
  l: "-0.04em",
  m: "-0.03em",
  s: "-0.02em",
};

/**
 * The five type families.
 *
 * `family` is the font each one asks for; `scale` is the size ramp it measures
 * against, and the two part company for `code`, which uses its own monospace
 * face at the label scale so an inline snippet matches the label beside it
 * rather than setting its own rhythm.
 */
export const FONT_TYPES = [
  // `display` sets the heading face, not a face of its own: there is no
  // `--font-display` token anywhere in the token layer. `.font-display` already
  // read `--font-heading`; `.font-family-display` read the undefined
  // `--font-display` and so applied nothing at all, leaving the element on
  // whatever it inherited. Both read the same token here, which is what the
  // two classes sharing a name always implied.
  { name: "display", family: "heading", scale: "display", tracking: DISPLAY_TRACKING },
  { name: "heading", family: "heading", scale: "heading" },
  { name: "body", family: "body", scale: "body" },
  { name: "label", family: "label", scale: "label" },
  { name: "code", family: "code", scale: "label" },
];

/**
 * Root font-size per viewport. The three steps are deliberately two values:
 * `xs` repeats the mobile scaling rather than shrinking again, so the smallest
 * screens do not end up with text smaller than the phone the scale was tuned
 * for.
 */
export const FONT_SCALING = [
  { key: "m", value: "var(--font-scaling-tablet)" },
  { key: "s", value: "var(--font-scaling-mobile)" },
  { key: "xs", value: "var(--font-scaling-mobile)" },
];

/* ------------------------------------------------------------- resets --- */

/**
 * Element resets a layout primitive adds for the element `as` names: a list's
 * bullets and indent, a button's chrome. In `:where()`, at zero specificity,
 * so any utility class on the same element (padding, background, border,
 * font) wins over them, and so does a component's own stylesheet.
 */
export const ELEMENT_RESETS = [
  { selector: ":where(.reset-list)", decls: ["list-style: none;", "margin: 0;", "padding: 0;"] },
  {
    selector: ":where(.reset-button)",
    decls: [
      "appearance: none;",
      "background: none;",
      "border: 0;",
      "margin: 0;",
      "padding: 0;",
      "font: inherit;",
      "color: inherit;",
      "text-align: inherit;",
      "cursor: pointer;",
    ],
  },
  { selector: ":where(.reset-button:disabled)", decls: ["cursor: default;"] },
  // A list that wants its markers back over the reset (`List`).
  { selector: ".list-disc", decls: ["list-style-type: disc;"] },
  { selector: ".list-decimal", decls: ["list-style-type: decimal;"] },
];

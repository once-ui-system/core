// A copy of core's internal `src/internal/cssColor.ts` (ParticleFx is its only user
// here); `__tests__/internal-parity.test.ts` holds the two to the same answers.

/**
 * E3: the one resolver for free colour props (Background, ParticleFx, the
 * charts and gauges). A value is read in this order:
 *
 * - a raw CSS colour passes through as written: `#fff`, `rgb(…)`, `hsl(…)`,
 *   `oklch(…)`, `color-mix(…)`, `var(…)` or any other function, a named
 *   colour (`white`, `rebeccapurple`) or a keyword (`transparent`,
 *   `currentColor`);
 * - a custom property name `--x` becomes `var(--x)`;
 * - a tone and weight, `brand-weak`, is the on-background colour of that tone
 *   (`var(--brand-on-background-weak)`), which is what the short form means on
 *   the role props too;
 * - anything else is a token name: `brand-on-background-weak` becomes
 *   `var(--brand-on-background-weak)`.
 *
 * With a `prefix` (the charts pass `data-`), a palette hue is that palette's
 * token first: `blue` is `var(--data-blue)`, not the CSS colour `blue`; and
 * `brand` or `accent` is the theme's colour at the palette's step,
 * `var(--function-brand-400)`, lifted toward its step 700 in dark themes.
 *
 * 2.x wrapped every value in `var(--…)`, so `#fff` became `var(--#fff)` and
 * `brand-weak` became `var(--brand-weak)`, neither of which paints anything.
 */

import { splitAlpha, withAlpha } from "./alpha.js";

const FUNCTION = /^[a-z-]+\(.*\)$/is;

const KEYWORDS = new Set(["transparent", "currentcolor", "inherit", "initial", "unset", "revert"]);

// CSS Color Module Level 4 named colours.
const NAMED = new Set(
  (
    "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue " +
    "blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk " +
    "crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki " +
    "darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen " +
    "darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue " +
    "dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite " +
    "gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki " +
    "lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan " +
    "lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen " +
    "lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen " +
    "magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen " +
    "mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream " +
    "mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid " +
    "palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum " +
    "powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown " +
    "seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen " +
    "steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen"
  ).split(" "),
);

/** The `--data-*` palette the charts and gauges draw from. */
const DATA_HUES = new Set(
  "blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan gray contrast".split(
    " ",
  ),
);

/** The theme's own colours, which a chart takes as hues: `brand`, `accent`. */
const THEME_HUES = new Set(["brand", "accent"]);

const TONES = new Set(["neutral", "brand", "accent", "info", "danger", "warning", "success"]);

const TONE_WEIGHT = /^(neutral|brand|accent|info|danger|warning|success)-(weak|medium|strong)$/;

/** A value CSS can paint as written, with no token lookup. */
export function isRawColor(value: string): boolean {
  const v = value.trim();
  if (v.startsWith("#") || FUNCTION.test(v)) return true;
  const word = v.toLowerCase();
  return KEYWORDS.has(word) || NAMED.has(word);
}

/** A colour prop as a CSS value; see the comment at the top of this file. */
export function cssColor(value: string, prefix = ""): string {
  const v = value.trim();
  // Any of the forms below at an opacity: `brand/12` is the tone itself (its
  // alpha colour), `brand-strong/40` or `--my-hue/40` that colour at 40%. A
  // raw function keeps its own slashes (`rgb(0 0 0 / 50%)`).
  if (!FUNCTION.test(v)) {
    const [base, alpha] = splitAlpha(v);
    if (alpha !== undefined && base) {
      const color = TONES.has(base) && !prefix ? `var(--${base}-alpha)` : cssColor(base, prefix);
      return withAlpha(color, alpha);
    }
  }
  if (prefix && DATA_HUES.has(v)) return `var(--${prefix}${v})`;
  // In a chart, `brand` and `accent` are the theme's colours at the step the
  // palette hues are drawn at, so they sit with them in light and dark. A
  // seeded ramp is the same in both themes, so a dark seed (a navy brand) left
  // step 400 near black on a dark page: dark themes mix in the ramp's own step
  // 700 by `--data-theme-lift` (foundations' data.scss; white would wash the
  // hue out), light themes 0%. A bare
  // tone was `var(--data-brand)` before, which no theme defines.
  if (prefix && THEME_HUES.has(v)) {
    return `color-mix(in oklch, var(--function-${v}-400), var(--function-${v}-700) var(--data-theme-lift, 0%))`;
  }
  if (isRawColor(v)) return v;
  if (v.startsWith("--")) return `var(${v})`;
  const short = TONE_WEIGHT.exec(v);
  if (short) return `var(--${short[1]}-on-background-${short[2]})`;
  if (prefix && /^[a-z]+$/.test(v)) return `var(--${prefix}${v})`;
  return `var(--${v})`;
}

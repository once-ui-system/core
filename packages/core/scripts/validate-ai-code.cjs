#!/usr/bin/env node
/**
 * Mechanical Once UI codegen validator.
 * Usage: node scripts/validate-ai-code.cjs <file.tsx> [--fix] [--next | --no-next]
 *        node scripts/validate-ai-code.cjs --stdin [--next] < file.tsx
 *
 * `--next` and `--no-next` say whether the file belongs to a Next.js app, for
 * the rules that only apply there. Without either, the file counts as Next
 * when it imports from `next` or `next/*` itself, or when the nearest
 * package.json above it (above the working directory, for `--stdin`) lists
 * `next` in `dependencies` or `devDependencies`. A peer dependency does not
 * count: a library that supports Next is not a Next app. Neither does
 * `"use client"`, which every React Server Components framework shares.
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const SPEC_PATH = path.join(ROOT, "ai", "tooling", "spec.json");

function loadSpec() {
  if (!fs.existsSync(SPEC_PATH)) return { components: {}, tokens: {} };
  return JSON.parse(fs.readFileSync(SPEC_PATH, "utf8"));
}

/**
 * The icon names the package ships, from `spec.iconNames`.
 *
 * This used to read `spec.tokens.IconName`, which the generator no longer
 * writes since the names moved to their own list — so the set came back
 * empty and the icon check never ran. The old token form is still read, so a
 * spec generated before that change keeps working.
 */
function parseIconNames(spec) {
  const names = new Set(Array.isArray(spec.iconNames) ? spec.iconNames : []);
  const raw = spec.tokens?.IconName || "";
  for (const m of raw.match(/"([^"]+)"/g) || []) names.add(m.slice(1, -1));
  return names;
}

/**
 * Which props take an `IconName`, per component — read from the spec, not
 * guessed from the prop's name: `name` is an icon on `Icon` and a form field's
 * name on `Input`, and `icon` is an `IconName` on `IconButton` but a logo
 * source on `Logo`. A component inherits the icon props of what it extends.
 */
function iconPropsByComponent(spec) {
  const components = spec.components || {};
  const own = (name) =>
    Object.entries(components[name]?.props || {})
      .filter(([, type]) => /\bIconName\b/.test(String(type)))
      .map(([prop]) => prop);
  const resolve = (name, seen) => {
    if (seen.has(name)) return [];
    seen.add(name);
    const bases = components[name]?.extends || [];
    return [...own(name), ...bases.flatMap((base) => resolve(base, seen))];
  };
  const byComponent = new Map();
  for (const name of Object.keys(components)) {
    const props = new Set(resolve(name, new Set()));
    if (props.size) byComponent.set(name, props);
  }
  return byComponent;
}

/**
 * Fields of the spec's data shapes that take an `IconName` — `icon` on a
 * `MenuLink` or a `KbarItem`, `prefixIcon` on a `CodeInstance` — which an
 * agent writes as object literals rather than as JSX props.
 */
function iconFields(spec) {
  const fields = new Set();
  for (const shape of Object.values(spec.types || {})) {
    if (!shape || typeof shape !== "object" || Array.isArray(shape)) continue;
    for (const [field, type] of Object.entries(shape)) {
      if (/\bIconName\b/.test(String(type))) fields.add(field);
    }
  }
  return fields;
}

/** Split `text` on commas at depth 0, ignoring those inside brackets and strings. */
function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if ("{[(".includes(ch)) depth++;
    else if ("}])".includes(ch)) depth--;
    else if (ch === "," && depth === 0) {
      parts.push(text.slice(from, i));
      from = i + 1;
    }
  }
  parts.push(text.slice(from));
  return parts.map((p) => p.trim()).filter(Boolean);
}

/**
 * The keys of `const name = { … }` in `source`, or `null` when the object is
 * not a plain literal this can read (it spreads another one, say).
 */
function objectLiteralKeys(source, name) {
  const m = new RegExp(`\\b(?:const|let|var)\\s+${name}\\b[^=]*=\\s*\\{`).exec(source);
  if (!m) return null;
  const start = m.index + m[0].length;
  let depth = 1;
  let quote = null;
  let i = start;
  for (; i < source.length && depth > 0; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}") depth--;
  }
  const keys = [];
  for (const entry of splitTopLevel(source.slice(start, i - 1))) {
    const key = /^(?:["']([^"']+)["']|([A-Za-z_$][\w$]*))\s*(?::|\(|$)/.exec(entry);
    if (!key) return null;
    keys.push(key[1] || key[2]);
  }
  return keys;
}

/** Strip `//` and `/* *\/` comments, keeping string contents intact enough to parse keys. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

/**
 * Names registered by augmenting `IconLibraryOverrides` in `source`: listed in
 * the interface body (`rocket: true`), or derived from an icon object in the
 * same file the way the docs recommend
 * (`extends Record<keyof typeof iconLibrary, true>`). They are real
 * `IconName`s for that app. `unresolved` is set when an augmentation names its
 * icons some way this cannot read, so the caller knows the list is partial.
 */
function registeredIconNames(text) {
  const source = stripComments(text);
  const names = new Set();
  let unresolved = false;
  for (const [, heritage, body] of source.matchAll(
    /interface\s+IconLibraryOverrides\b([^{]*)\{([^}]*)\}/g,
  )) {
    for (const [, quoted, bare] of body.matchAll(
      /(?:["']([^"']+)["']|([A-Za-z_$][\w$]*))\s*\??\s*:/g,
    )) {
      names.add(quoted || bare);
    }
    const objects = [...heritage.matchAll(/keyof\s+typeof\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
    if (heritage.trim() && !objects.length) unresolved = true;
    for (const object of objects) {
      const keys = objectLiteralKeys(source, object);
      if (keys) for (const key of keys) names.add(key);
      else unresolved = true;
    }
  }
  return { names, unresolved };
}

const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", "out", ".turbo"]);

/**
 * Icon names a project registers anywhere under `root` — an app's icons live
 * in their own module (`resources/icons.ts`), not in the file being checked,
 * and without them every custom name would read as unknown.
 */
function projectIconNames(root) {
  const names = new Set();
  let unresolved = false;
  let budget = 5000;
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (budget-- <= 0) return;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full);
      } else if (/\.(?:ts|tsx|mts|cts)$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        if (!text.includes("IconLibraryOverrides")) continue;
        const found = registeredIconNames(text);
        for (const name of found.names) names.add(name);
        unresolved ||= found.unresolved;
      }
    }
  };
  walk(root);
  return { names, unresolved };
}

/** The directory of the nearest package.json at or above `dir`, or `dir` itself. */
function projectRoot(dir) {
  let current = path.resolve(dir);
  for (;;) {
    if (fs.existsSync(path.join(current, "package.json"))) return current;
    const parent = path.dirname(current);
    if (parent === current) return path.resolve(dir);
    current = parent;
  }
}

function parseFlags(argv) {
  return {
    stdin: argv.includes("--stdin"),
    fix: argv.includes("--fix"),
    next: argv.includes("--next") ? true : argv.includes("--no-next") ? false : undefined,
    // Every file named, not only the first: `validate-ai-code a.tsx b.tsx`
    // used to check a.tsx and silently skip the rest.
    files: argv.filter((a) => !a.startsWith("-")),
  };
}

function readInputs(flags) {
  if (flags.stdin) {
    return [{ source: fs.readFileSync(0, "utf8"), file: "<stdin>" }];
  }
  if (flags.files.length === 0) {
    console.error("Usage: validate-ai-code.cjs <file.tsx…> [--fix] [--next | --no-next] | --stdin");
    process.exit(2);
  }
  return flags.files.map((file) => ({ source: fs.readFileSync(file, "utf8"), file }));
}

/**
 * Does the nearest package.json at or above `dir` depend on `next`?
 *
 * Only the nearest one: in a monorepo the app's own manifest is the one that
 * says what the app is, and the workspace root's says nothing about it.
 */
function isNextProject(dir) {
  let current = path.resolve(dir);
  for (;;) {
    const manifest = path.join(current, "package.json");
    if (fs.existsSync(manifest)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(manifest, "utf8"));
        return Boolean(pkg.dependencies?.next || pkg.devDependencies?.next);
      } catch {
        return false;
      }
    }
    const parent = path.dirname(current);
    if (parent === current) return false;
    current = parent;
  }
}

/** The file itself imports from `next` or a `next/*` subpath. */
function importsNext(source) {
  return /\bfrom\s*["']next(?:\/[^"']*)?["']|\bimport\s*["']next\/[^"']*["']/.test(source);
}

/**
 * A literal colour in a styling position.
 *
 * The rule used to be a bare `#[0-9a-fA-F]{3,8}` over the whole file, which
 * flagged two things that are not colours at all: any string that happens to
 * look like hex (an order id `"#1024"` is a valid #RGBA literal), and the
 * `fill` / `stroke` of an inline `<svg>`, where a raw value is the only thing
 * that works — which is why 2.0 types those props `ColorValue` rather than
 * `Colors`. So it looks at where the value sits, not only at its shape.
 */
function hasLiteralColor(source) {
  const LITERAL = /#[0-9a-fA-F]{3,8}\b|rgba?\s*\(/;
  const SVG_PAINT =
    /^(?:fill|stroke|stopColor|stop-color|floodColor|flood-color|lightingColor|lighting-color)$/;

  // The style value up to its own closing brace. A non-greedy `\}\}` ran on
  // past `style={{ "--i": i } as CSSProperties}` to the next `}}` in the
  // file, usually a StyleScope `config={{ brandSeed: "#…" }}`, and flagged
  // the seed, which has to be a hex.
  for (const m of source.matchAll(/style=\{/g)) {
    if (LITERAL.test(balancedBlock(source, m.index + m[0].length - 1))) return true;
  }

  // A seed is a colour the theme derives every shade from, so a literal is
  // the only thing it takes: `brandSeed`, and a Mascot's `color`.
  for (const el of jsxElements(source)) {
    for (const [, name, value] of ownProps(el.attrs).matchAll(
      /([A-Za-z-]+)=\{?["']([^"']*)["']/g,
    )) {
      if (SVG_PAINT.test(name)) continue;
      if (/Seed$/.test(name) || (el.name === "Mascot" && name === "color")) continue;
      if (!/colou?r|background|border|shadow|gradient/i.test(name)) continue;
      if (LITERAL.test(value)) return true;
    }
  }
  return false;
}

/** `{ … }` from the brace at `at` to its match, skipping braces in strings. */
function balancedBlock(source, at) {
  let depth = 0;
  let quote = null;
  for (let i = at; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return source.slice(at, i + 1);
  }
  return source.slice(at);
}

const LITERAL_PAINT = /#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl)a?\s*\(/;
const SVG_PAINT_ATTR =
  /(?:^|\s)(fill|stroke|stopColor|stop-color|floodColor|flood-color|lightingColor|lighting-color|color)=\{?\s*(["'`])([^"'`]*)\2/g;

/**
 * A literal colour painted onto an inline SVG element: `<path fill="#15D9EF">`.
 *
 * `hasLiteralColor` leaves SVG paint alone because a raw value is the only
 * thing those attributes take — but the raw value can still be a token:
 * `currentColor`, coloured from the wrapper with `onBackground`, or
 * `var(--brand-alpha)`. A hex there never follows the theme. Only
 * lower-case (intrinsic) elements: a component's `fill` is its own prop.
 * Returns the first offender and how many there are, or null.
 */
function literalSvgPaint(source) {
  let first = null;
  let count = 0;
  for (const el of jsxElements(source)) {
    if (!/^[a-z]/.test(el.name)) continue;
    for (const [, attr, , value] of ownProps(el.attrs).matchAll(SVG_PAINT_ATTR)) {
      if (!LITERAL_PAINT.test(value)) continue;
      count++;
      first ??= { element: el.name, attr, value };
    }
  }
  return first && { ...first, count };
}

/**
 * Is `index` inside the braces of a `<prop>={ ... }` value?
 *
 * Counts braces forward from each occurrence of the prop, which is enough for
 * JSX: a `{` inside a string would have to be unbalanced to fool it, and the
 * answer is only used to suppress a warning.
 */
function insidePropValue(source, index, prop) {
  for (const m of source.matchAll(new RegExp(`\\b${prop}=\\{`, "g"))) {
    if (m.index > index) return false;
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < source.length && depth > 0; i++) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") depth--;
    }
    if (index > m.index && index < i) return true;
  }
  return false;
}

/**
 * The index of the `>` that ends an opening tag whose attributes start at
 * `from` — brace- and quote-aware, so a `>` inside an arrow function or an
 * object literal in a prop value does not end the tag early.
 */
function tagEnd(source, from) {
  let depth = 0;
  let quote = null;
  let i = from;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (ch === ">" && depth === 0) break;
  }
  return i;
}

/**
 * Every opening JSX tag with its attribute text.
 *
 * Brace- and quote-aware, so a `>` inside an arrow function or an object
 * literal in a prop value does not end the tag early — which is what a plain
 * `<Tag[^>]*>` does on `onClick={() => x > 1}`. Scanning resumes right after
 * the tag name, so a tag nested in a prop value (`trigger={<Card …>}`) is
 * found on its own as well.
 */
function openingTags(source) {
  const tags = [];
  for (const m of source.matchAll(/<([A-Z][A-Za-z0-9.]*)\b/g)) {
    const start = m.index + m[0].length;
    const end = tagEnd(source, start);
    tags.push({ name: m[1], attrs: source.slice(start, end), start, end });
  }
  return tags;
}

/**
 * Every JSX element, lower-case ones included, with its parent and the group
 * of siblings it belongs to.
 *
 * Built from opening and closing tags alone, which is enough to tell which
 * elements share a parent: `group` is the same for siblings, and an element
 * passed in a prop value (`trigger={<Card />}`) is grouped with the other
 * elements in that value, not with its owner's children. Each top-level
 * expression is a tree of its own — two components in one file are not
 * siblings. A fragment is transparent, as it is in the DOM. A `<` straight
 * after an identifier is a type argument (`useState<Item>`), not a tag.
 */
function jsxElements(source) {
  const elements = [];
  const stack = [];

  const groupOf = (at) => {
    const top = stack[stack.length - 1];
    if (!top) return `root:${at}`;
    if (top.kind === "fragment") return top.group;
    return `${top.kind}:${top.index}`;
  };
  const parentOf = () => {
    for (let k = stack.length - 1; k >= 0; k--) {
      if (stack[k].kind !== "fragment") return stack[k].index;
    }
    return -1;
  };

  // An opening tag's attributes end at its `>`; whatever was left open inside
  // them (an unbalanced tag in a prop value) ends there too.
  const settle = (at) => {
    for (;;) {
      let k = stack.length - 1;
      while (k >= 0 && stack[k].kind !== "attrs") k--;
      if (k < 0 || elements[stack[k].index].end > at) return;
      const { index } = stack[k];
      stack.length = k;
      if (!elements[index].selfClosing) stack.push({ kind: "children", index });
    }
  };

  // Pop to the matching open element, never out of an attribute value.
  const close = (matches) => {
    for (let k = stack.length - 1; k >= 0; k--) {
      if (stack[k].kind === "attrs") return;
      if (matches(stack[k])) {
        stack.length = k;
        return;
      }
    }
  };

  const TAG = /<\/([A-Za-z][\w.:-]*)?\s*>|<>|<([A-Za-z][\w.:-]*)/g;
  for (const m of source.matchAll(TAG)) {
    settle(m.index);
    if (m[0] === "<>") {
      stack.push({ kind: "fragment", group: groupOf(m.index) });
    } else if (m[0].startsWith("</")) {
      const name = m[1];
      close((entry) =>
        name
          ? entry.kind === "children" && elements[entry.index].name === name
          : entry.kind === "fragment",
      );
    } else {
      if (m.index > 0 && /[\w$.)\]]/.test(source[m.index - 1])) continue;
      const start = m.index + m[0].length;
      const end = tagEnd(source, start);
      const attrs = source.slice(start, end);
      elements.push({
        name: m[2],
        attrs,
        start,
        end,
        selfClosing: /\/\s*$/.test(attrs),
        group: groupOf(m.index),
        parent: parentOf(),
      });
      stack.push({ kind: "attrs", index: elements.length - 1 });
    }
  }
  return elements;
}

/**
 * The element's own props, with every `{ … }` value that holds JSX blanked to
 * spaces of the same length — so a check reads `fillWidth` and `maxWidth` on
 * the element itself and not on a tag nested inside one of its values
 * (`dropdown={<Column maxWidth={20} />}`), and an index into the masked text
 * is still an index into the original.
 */
function ownProps(attrs) {
  let out = "";
  let depth = 0;
  let quote = null;
  let from = 0;
  for (let i = 0; i < attrs.length; i++) {
    const ch = attrs[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{") {
      if (depth === 0) {
        out += attrs.slice(from, i);
        from = i;
      }
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        const block = attrs.slice(from, i + 1);
        out += /<[A-Z]/.test(block) ? `{${" ".repeat(block.length - 2)}}` : block;
        from = i + 1;
      }
    }
  }
  return out + attrs.slice(from);
}

/**
 * The raw value of one of the element's own props: `"x"`, `'x'` or a whole
 * `{ … }` block, or `null` when the prop is absent or bare.
 */
function propValue(attrs, prop) {
  const own = ownProps(attrs);
  const m = new RegExp(`(?:^|\\s)${prop}=`).exec(own);
  if (!m) return null;
  const at = m.index + m[0].length;
  const open = own[at];
  if (open === '"' || open === "'") {
    const close = own.indexOf(open, at + 1);
    return close < 0 ? null : own.slice(at, close + 1);
  }
  if (open !== "{") return null;
  let depth = 0;
  let quote = null;
  for (let i = at; i < own.length; i++) {
    const ch = own[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return own.slice(at, i + 1);
  }
  return null;
}

/** A prop value that is a plain string — `"x"`, `{"x"}`, `{`x`}` — as the string. */
function stringValue(value) {
  if (!value) return null;
  const m = /^\{?\s*(["'`])([^"'`]*)\1\s*\}?$/.exec(value);
  if (!m || (m[1] === "`" && m[2].includes("${"))) return null;
  return m[2];
}

/** Apply a replacement to the element's own props only, never inside nested JSX. */
function replaceOwnProps(attrs, pattern, replacement) {
  const masked = ownProps(attrs);
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const re = new RegExp(pattern.source, flags);
  let out = "";
  let last = 0;
  for (const m of masked.matchAll(re)) {
    out += attrs.slice(last, m.index) + m[0].replace(pattern, replacement);
    last = m.index + m[0].length;
    if (!pattern.flags.includes("g")) break;
  }
  return out + attrs.slice(last);
}

/**
 * Collapse two props on one element into a shorthand: the earlier of the two
 * becomes the shorthand, the later is removed, and nothing else moves.
 */
function collapsePair(attrs, first, second, shorthand) {
  const own = ownProps(attrs);
  const a = own.search(first);
  const b = own.search(second);
  if (a < 0 || b < 0) return attrs;
  const [lead, trail] = a < b ? [first, second] : [second, first];
  const asShorthand = new RegExp(`(\\s)${lead.source.replace(/^\(\?:\^\|\\s\)/, "")}`);
  const removed = new RegExp(`\\s+${trail.source.replace(/^\(\?:\^\|\\s\)/, "")}`);
  return replaceOwnProps(replaceOwnProps(attrs, removed, ""), asShorthand, `$1${shorthand}`);
}

const FILL_WIDTH = /(?:^|\s)fillWidth(?=[\s/]|$)/;
const FILL_HEIGHT = /(?:^|\s)fillHeight(?=[\s/]|$)/;

/** Both centring props on one element, whatever sits between them. */
function isCentered(attrs) {
  const own = ownProps(attrs);
  return HORIZONTAL_CENTER.test(own) && VERTICAL_CENTER.test(own);
}

/** Does the element carry `prop`, bare or with a value? */
function hasProp(attrs, prop) {
  return new RegExp(`(?:^|\\s)${prop}(?=[\\s=/]|$)`).test(ownProps(attrs));
}

/** Does the element spread props it cannot see (`{...props}`)? */
function hasSpread(attrs) {
  return /\{\s*\.\.\./.test(ownProps(attrs));
}

const HORIZONTAL_CENTER = /(?:^|\s)horizontal=["']center["']/;
const VERTICAL_CENTER = /(?:^|\s)vertical=["']center["']/;
const LITERAL_MAX_WIDTH =
  /(?:^|\s)maxWidth=(?:"[^"]*"|\{\s*(?:\d+(?:\.\d+)?|"[^"]*"|'[^']*')\s*\})(?=[\s/]|$)/;
const MIN_WIDTH_ZERO = /(?:^|\s)minWidth=(?:\{\s*0\s*\}|\{?["']0["']\}?)(?=[\s/]|$)/;
// A bare `border` draws `--default-border`, which is `--neutral-alpha-weak`
// unless the app sets it in its custom CSS: naming that colour pins it and
// stops the border following the app's default.
const DEFAULT_BORDER = /(?:^|\s)(border(?:Top|Right|Bottom|Left|X|Y)?)=["']neutral-alpha-weak["']/;
const BREAKPOINTS = ["xl", "l", "m", "s", "xs"];

/** The layout primitives whose `position` defaults to `relative`. */
const RELATIVE_BY_DEFAULT = new Set(["Flex", "Row", "Column", "Grid"]);

/**
 * What a `<Flex>` is when its direction never changes, from its own props:
 * `{ to: "Row" | "Column", direction }`, or null when it is a real Flex — a
 * breakpoint sets a direction, the direction is computed or reversed — or
 * when there is no telling. `direction` is the literal it sets, or null when
 * it sets none (Flex defaults to row, and `Row` is a Flex with nothing added).
 * `exact` says the props show everything that decides it: no spread, and
 * every breakpoint value an object literal this can read.
 */
function staticFlex(attrs) {
  const breakpoints = BREAKPOINTS.map((bp) => propValue(attrs, bp)).filter(Boolean);
  if (breakpoints.some((value) => /\bdirection\s*:/.test(value))) return null;
  const readable = breakpoints.every(
    (value) => /^\{\s*\{[\s\S]*\}\s*\}$/.test(value) && !value.includes("..."),
  );
  const exact = readable && !hasSpread(attrs);
  if (!hasProp(attrs, "direction")) {
    // A spread or an opaque breakpoint object may carry the direction.
    return exact ? { to: "Row", direction: null, exact } : null;
  }
  const direction = stringValue(propValue(attrs, "direction"));
  if (direction === "row") return { to: "Row", direction, exact };
  if (direction === "column") return { to: "Column", direction, exact };
  return null;
}

/**
 * The typed theme props and the attribute each one writes, as
 * `themeAttributes` in src/utils/layoutClasses.ts maps them.
 */
const THEME_ATTRIBUTES = {
  "data-theme": "theme",
  "data-border": "themeBorder",
  "data-solid": "themeSolid",
  "data-surface": "themeSurface",
};

/**
 * Every prop `name` accepts per the spec — its own, its mixins' and those of
 * what it extends — with each prop's type.
 */
function acceptedProps(spec, name, seen = new Set()) {
  const entry = spec.components?.[name];
  if (!entry || seen.has(name)) return {};
  seen.add(name);
  const props = {};
  for (const base of entry.extends || []) Object.assign(props, acceptedProps(spec, base, seen));
  for (const mixin of entry.mixins || []) Object.assign(props, spec.mixins?.[mixin]);
  return Object.assign(props, entry.props);
}

/**
 * The values a prop type allows when it is a union of string literals —
 * written out (`"light" | "dark"`) or named in `spec.types` (`BorderStyle`) —
 * or null when it is anything else.
 */
function literalValues(spec, type) {
  const text = String(type ?? "")
    .replace(/\s*=.*$/, "")
    .trim();
  const named = spec.types?.[text];
  if (Array.isArray(named)) return named.map(String);
  if (/^"[^"]*"(?:\s*\|\s*"[^"]*")*$/.test(text)) {
    return [...text.matchAll(/"([^"]*)"/g)].map((m) => m[1]);
  }
  return null;
}

/**
 * Raw `data-theme` / `data-border` / `data-solid` / `data-surface` on a
 * component that takes the typed prop for it, per the spec, with a value that
 * prop accepts. `Button` and `IconButton` take none of them, so their
 * `data-border="rounded"` is the only way to round them and is left alone.
 */
function rawThemeAttributes(spec, tags) {
  const typed = spec.mixins?.StyleProps ?? {};
  const found = [];
  for (const tag of tags) {
    const own = ownProps(tag.attrs);
    if (!/(?:^|\s)data-(?:theme|border|solid|surface)=/.test(own)) continue;
    const accepted = acceptedProps(spec, tag.name);
    for (const [attribute, prop] of Object.entries(THEME_ATTRIBUTES)) {
      // The StyleProps prop itself, not a component's own prop of the same
      // name: ThemeProvider's `theme` sets the app's theme, not a subtree's.
      if (!(prop in typed) || accepted[prop] !== typed[prop]) continue;
      const raw = propValue(tag.attrs, attribute);
      if (!raw) continue;
      const value = stringValue(raw);
      const allowed = literalValues(spec, accepted[prop]);
      if (value !== null && allowed && !allowed.includes(value)) continue;
      found.push({ tag, attribute, prop, raw, value });
    }
  }
  return found;
}

/**
 * Timing props measured in milliseconds, per component: in 3.0 every
 * duration, delay and interval is. `speed` is always a multiplier (`1` the
 * default, `0.5` half) or `"slow"`/`"medium"`/`"fast"`, so it is never here.
 * A component that extends one of these in the spec (`HoverCard` extends
 * `Animation`) inherits its props.
 */
const MILLISECOND_PROPS = {
  RevealFx: ["delay", "duration"],
  ShineFx: ["duration"],
  CountFx: ["duration"],
  TypeFx: ["delay", "charDuration", "hold"],
  CelebrationFx: ["duration"],
  WeatherFx: ["duration"],
  FlipFx: ["timing", "autoFlipInterval"],
  Animation: ["delay", "duration"],
  HoverCard: ["hideDelay"],
  Skeleton: ["delay"],
};

function millisecondProps(spec, name) {
  const props = new Set(MILLISECOND_PROPS[name] || []);
  for (const base of spec.components?.[name]?.extends || []) {
    for (const prop of MILLISECOND_PROPS[base] || []) props.add(prop);
  }
  return props;
}

/** Lengths of time where a small whole number can only be seconds. */
const WHOLE_SECONDS_PROPS = new Set(["duration", "timing", "autoFlipInterval"]);

/**
 * A timing value written in seconds: a fraction on its own (`{0.3}`), or a
 * fraction it is multiplied by (`{index * 0.1}`) with nothing in the
 * expression big enough to be milliseconds already (`{index * 0.1 * 1000}`).
 */
function looksLikeSeconds(value, prop) {
  if (!value?.startsWith("{")) return false;
  const expr = value.slice(1, -1).trim();
  // `duration={5}`: a whole number of seconds, as CelebrationFx and WeatherFx took in 2.x.
  if (
    WHOLE_SECONDS_PROPS.has(prop) &&
    /^\d+$/.test(expr) &&
    Number(expr) >= 1 &&
    Number(expr) <= 20
  )
    return true;
  const numbers = (expr.match(/\d*\.?\d+/g) || []).map(Number);
  if (numbers.some((n) => n >= 10)) return false;
  return /^\d*\.\d+$/.test(expr) || /\*\s*\d*\.\d+|\d*\.\d+\s*\*/.test(expr);
}

const BOX_SIZE = /\b(width|height|minWidth|minHeight)=\{\s*(\d*\.?\d+)\s*\}/g;
/** Below this many px, a box around an icon or a label cannot hold it. */
const REM_HABIT_BELOW = 10;

/**
 * A box sized as if numbers were still rem (2.x): two of `width`, `height`,
 * `minWidth`, `minHeight` set to the same small number (`width={2}
 * height={2}`) on an element that holds only an icon, avatar or a line of
 * text. A number is on the token scale in 3.0 (`2` is `"2"`, 0.125rem), so
 * that box is 2 px at the default root size. Boxes holding layout are
 * left alone. Returns the number, or 0.
 */
function pixelBoxSize(source, tag) {
  if (!RELATIVE_BY_DEFAULT.has(tag.name) || tag.attrs.trimEnd().endsWith("/")) return 0;
  const values = [...tag.attrs.matchAll(BOX_SIZE)].map((m) => Number(m[2]));
  const size = values.find((v, i) => v > 0 && v < REM_HABIT_BELOW && values.indexOf(v) !== i);
  if (!size) return 0;
  const close = source.indexOf(`</${tag.name}>`, tag.end);
  if (close < 0) return 0;
  const body = source.slice(tag.end + 1, close);
  if (body.length > 400 || /<(Row|Column|Flex|Grid|Media|Background)\b/.test(body)) return 0;
  return /<(Icon|Avatar|Text|Heading|Tag)\b|\{[^}]*\}/.test(body) ? size : 0;
}

/**
 * A layout box sized with a 2.x rem number: `<Column maxWidth={90}>` was
 * 90rem in 2.x and is 90 px in 3.0, which collapses a page to a sliver (the
 * 3.2.0 bench's t10 search page). A layout width or height between 10 and
 * 120 px is almost never meant: a max is flagged on any layout primitive,
 * and a width, height or min only when the box holds layout (rows, headings,
 * fields, `{children}`), so an icon or avatar box (`width={32} height={32}`
 * around a letter) and a bar with one thin side (`width={96} height={8}`)
 * stay alone. Returns `[[prop, n]…]`.
 */
const REM_LAYOUT = new Set(["Flex", "Row", "Column", "Grid", "Card"]);
const REM_LAYOUT_SIZE =
  /(?:^|\s)(maxWidth|maxHeight|minWidth|minHeight|width|height)=\{\s*(\d*\.?\d+)\s*\}/g;
const REM_LAYOUT_BELOW = 120;
const HOLDS_LAYOUT =
  /<(Row|Column|Flex|Grid|Card|Heading|Table|Input|Textarea|Select|Form|Button|Media|Feedback|Accordion|Tabs)\b|\{\s*(?:props\.)?children\s*\}/;

function elementBody(source, tag) {
  if (tag.attrs.trimEnd().endsWith("/")) return "";
  const name = tag.name.replace(/\./g, "\\.");
  const re = new RegExp(`<${name}\\b|</${name}\\s*>`, "g");
  re.lastIndex = tag.end + 1;
  let depth = 1;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    if (m[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) return source.slice(tag.end + 1, m.index);
    } else if (
      !source
        .slice(m.index, tagEnd(source, m.index + m[0].length))
        .trimEnd()
        .endsWith("/")
    ) {
      depth += 1;
    }
  }
  return source.slice(tag.end + 1);
}

function remLayoutSizes(source, tag) {
  if (!REM_LAYOUT.has(tag.name)) return [];
  const found = [...ownProps(tag.attrs).matchAll(REM_LAYOUT_SIZE)]
    .map((m) => [m[1], Number(m[2])])
    .filter(([, n]) => n >= REM_HABIT_BELOW && n < REM_LAYOUT_BELOW);
  if (!found.length) return [];
  // A bar or a rule: one side a few px (`width={96} height={8}`) is drawn in px.
  const thin = [...ownProps(tag.attrs).matchAll(REM_LAYOUT_SIZE)].some(
    ([, prop, n]) => !prop.startsWith("max") && Number(n) > 0 && Number(n) < REM_HABIT_BELOW,
  );
  let holds;
  return found.filter(([prop]) => {
    if (prop.startsWith("max")) return true;
    if (thin) return false;
    if (holds === undefined) {
      const body = elementBody(source, tag);
      holds = body.length > 400 || HOLDS_LAYOUT.test(body);
    }
    return holds;
  });
}

const POSITIONED = /(?:^|\s)position=\{?\s*["'](?:absolute|fixed|sticky)["']\s*\}?/;

/**
 * `LayoutProvider` named in an import or re-export from the package root (or
 * `/contexts`), as a value rather than a type.
 */
const CORE_ROOT_SPECIFIERS =
  /\b(import|export)\s+(type\s+)?\{([^}]*)\}\s*from\s*(["'])@once-ui-system\/core(?:\/contexts)?\4;?/g;

function namesLayoutProvider(specifiers) {
  return specifiers
    .split(",")
    .map((s) => s.trim())
    .some((s) => /^LayoutProvider(?:\s+as\s+[\w$]+)?$/.test(s));
}

function rootLayoutProviderImport(source) {
  for (const m of source.matchAll(CORE_ROOT_SPECIFIERS)) {
    if (!m[2] && namesLayoutProvider(m[3])) return m;
  }
  return null;
}

/**
 * Names imported from the package root that live in a package of their own
 * (3.0, F8 and F10): `RevealFx` from "@once-ui-system/core" does not resolve,
 * it is on "@once-ui-system/fx". The spec's `importFrom` says where each lives.
 */
function packageImportsFromRoot(source, spec) {
  const found = new Map();
  for (const m of source.matchAll(CORE_ROOT_SPECIFIERS)) {
    for (const part of m[3].split(",")) {
      const name = part
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/)[0];
      const from = spec?.components?.[name]?.importFrom ?? spec?.functions?.[name]?.importFrom;
      if (from && !from.startsWith("@once-ui-system/core")) found.set(name, from);
    }
  }
  return found;
}

/**
 * 1.x prop names that 2.x no longer accepts at all, from the 2.0 codemod
 * (`scripts/codemod-2.0.mjs` at the repo root). Names that 2.x reuses with a
 * new meaning are left out, because they are valid now: `fill` on Media,
 * Carousel and Swiper, `icon` on Feedback, `radius` on ToggleButton.
 *
 * An agent writing from memory reaches for these. TypeScript reports one as a
 * missing required prop or, for `onToggle`, as a mismatch with the DOM's
 * `ToggleEvent`, which never mentions the rename, so this says it.
 */
const FIELD = { hasPrefix: "prefix", hasSuffix: "suffix", height: "size", radius: "corners" };
const PRE_2_PROPS = {
  ProgressBar: { label: "showLabel" },
  Toast: { icon: "showIcon" },
  DataTooltip: { colors: "showSwatches" },
  RevealFx: { trigger: "revealed" },
  SegmentedControl: {
    selected: "value",
    onToggle: "onValueChange",
    defaultSelected: "defaultValue",
  },
  NavIcon: { isActive: "active" },
  Checkbox: { isChecked: "checked", isIndeterminate: "indeterminate" },
  RadioButton: { isChecked: "checked" },
  Switch: { isChecked: "checked" },
  Dialog: { isOpen: "open" },
  DatePicker: { isOpen: "open", isNested: "nested" },
  Dropdown: { isOpen: "open", isNested: "nested" },
  EmojiPicker: { isOpen: "open" },
  Input: FIELD,
  Textarea: FIELD,
  Option: { hasPrefix: "prefix", hasSuffix: "suffix" },
  Select: FIELD,
  NumberInput: FIELD,
  TagInput: FIELD,
  ColorInput: FIELD,
  DateInput: FIELD,
  Button: { radius: "corners" },
  IconButton: { radius: "corners" },
};

/**
 * 2.x names 3.0 renamed (MIGRATING.md § 2.x → 3.0), listed only where the old
 * name is no longer accepted at all: `onChange` stays valid as the native
 * event on NumberInput, ColorInput, TagInput, DateInput and Slider, so it is
 * not flagged there.
 */
const PRE_3_PROPS = {
  Dialog: { hideClose: "showClose" },
  IconButton: { ariaLabel: "aria-label" },
  Spinner: { ariaLabel: "aria-label" },
  StatusIndicator: { ariaLabel: "aria-label", color: "scheme" },
  Switch: { ariaLabel: "aria-label", onToggle: "onCheckedChange" },
  Checkbox: { onToggle: "onCheckedChange" },
  RadioButton: { onToggle: "onCheckedChange" },
  DatePicker: { onChange: "onValueChange", defaultDate: "defaultValue" },
  RadioGroup: { onChange: "onValueChange" },
  SegmentedControl: { onChange: "onValueChange" },
  Tabs: { onChange: "onValueChange" },
  ThemeSwitcher: { onChange: "onValueChange" },
  Pagination: { onChange: "onPageChange" },
  Scrubber: { ariaLabel: "aria-label", onChange: "onValueChange", onSelect: "onSelectedChange" },
  Accordion: { onToggle: "onOpenChange" },
  NavGroup: { onToggle: "onOpenChange" },
  RevealFx: { revealedByDefault: "defaultRevealed", speed: "duration" },
  Carousel: { revealedByDefault: "defaultRevealed" },
  Kbar: { inputSize: "size" },
  // Freeze sweep (3.0.0-beta.2).
  Table: { onSelectionChange: "onSelectedChange" },
  CodeBlock: { isCollapsible: "collapsible" },
  MediaUpload: { initialPreviewImage: "defaultPreviewImage" },
  LogoLoader: { ariaLabel: "aria-label", color: "tone" },
  MapPin: { color: "tone" },
  MapCircle: { color: "tone" },
  // D5: a `speed` that was a length of time.
  ShineFx: { speed: "duration", variant: "textVariant" },
  CountFx: { speed: "duration", variant: "textVariant" },
  TypeFx: { speed: "charDuration" },
  // E1/E2: `tone` is the palette, `variant` the look, `scheme` a palette hue;
  // Text and Heading take `textVariant`, as Flex does.
  Text: { variant: "textVariant" },
  Heading: { variant: "textVariant" },
  ListItem: { variant: "textVariant" },
  Feedback: { variant: "tone" },
  Toast: { variant: "tone" },
  Tag: { scheme: "tone" },
  LinearGauge: { hue: "tone" },
  RadialGauge: { hue: "tone" },
};

// G5: one name per prop. `dark`/`light` are `showIn`; the pieces of a text
// preset are `textVariant` (Text and Heading keep `weight` and `family`).
for (const name of ["Flex", "Row", "Column", "Grid", "Logo"]) {
  PRE_3_PROPS[name] = { ...PRE_3_PROPS[name], dark: "showIn", light: "showIn" };
}
for (const name of ["Flex", "Row", "Column", "Grid"]) {
  Object.assign(PRE_3_PROPS[name], {
    textSize: "textVariant",
    textWeight: "textVariant",
    textType: "textVariant",
  });
}
for (const name of ["Text", "Heading"])
  PRE_3_PROPS[name] = { ...PRE_3_PROPS[name], size: "textVariant" };

/**
 * 2.x components that folded into another in 3.0 (F6), with what to write.
 * The earlier merges (Modal, Swiper, DropdownWrapper…) are not in the spec
 * either; these are the ones an agent trained on 2.x docs reaches for most.
 */
const PRE_3_COMPONENTS = {
  DataTable: "Table (DataTable's API under the short name)",
  DateRangePicker: "DatePicker range (dual is months={2})",
  DateRangeInput: "DateInput range",
  RangeSlider: "Slider range",
  PasswordInput: 'Input type="password" (it has the show/hide toggle)',
  KeyTip: 'Kbd keys="mod+k" label="…"',
  MasonryGrid: "Grid masonry",
  Pulse: "StatusIndicator pulse tone=…",
  FadingLettersFx: 'TypeFx mode="fade"',
  SettingAxes: "Setting axes={…}",
  SettingGroup: "Setting control={…} open={…}",
  MobileMegaMenu: 'MegaMenu collapseBelow="always" (or a breakpoint)',
};

/**
 * G2: the leaf components, which take `LeafProps` (margins, `flex`,
 * `fillWidth`, `position` and the offsets, `className`, `style`) and their
 * own props, not the layout set. A layout prop on one is a type error in 3.0;
 * it goes on the wrapper named here. Text and Heading take a Column, so the
 * block keeps its line; the rest a Row (an Icon's box: `<Row fit …>`).
 */
const LEAF_COMPONENTS = [
  "Button",
  "IconButton",
  "ToggleButton",
  "Input",
  "Textarea",
  "NumberInput",
  "ColorInput",
  "DateInput",
  "TagInput",
  "OTPInput",
  "Select",
  "Combobox",
  "Slider",
  "Switch",
  "Checkbox",
  "RadioButton",
  "Text",
  "Heading",
  "Icon",
  "Avatar",
  "Spinner",
  "StatusIndicator",
  "Kbd",
  "InlineCode",
  "ProgressBar",
  "Logo",
  "SmartLink",
  "NavIcon",
];
const LEAF_PROPS = new Set([
  "margin",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "marginX",
  "marginY",
  "flex",
  "fillWidth",
  "position",
  "top",
  "right",
  "bottom",
  "left",
  "className",
  "style",
]);
const LAYOUT_MIXINS = [
  "FlexProps",
  "GridProps",
  "SpacingProps",
  "SizeProps",
  "StyleProps",
  "DisplayProps",
];

/**
 * The layout props on a leaf that it does not take, each with the wrapper
 * to put it on. Read from the spec: a prop a leaf declares itself (Text's
 * `opacity`, Kbd's `onBackground`) is its own and not reported.
 */
function droppedLeafProps(spec, tag) {
  if (!LEAF_COMPONENTS.includes(tag.name) || !spec.components?.[tag.name]) return [];
  const accepted = acceptedProps(spec, tag.name);
  const layout = new Set([...BREAKPOINTS, "onBackground", "onSolid", "align"]);
  for (const mixin of LAYOUT_MIXINS)
    for (const p of Object.keys(spec.mixins?.[mixin] ?? {})) layout.add(p);
  // Attribute names only: values (strings, `{ … }` blocks) blanked out.
  let names = "";
  let depth = 0;
  let quote = null;
  for (const ch of tag.attrs) {
    if (quote) {
      if (ch === quote && depth === 0) quote = null;
      names += " ";
      continue;
    }
    if (depth === 0 && (ch === '"' || ch === "'")) quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (depth === 0) {
      names += ch;
      continue;
    }
    names += " ";
  }
  const found = [];
  for (const m of names.matchAll(/(?:^|\s)([A-Za-z]\w*)(?=\s*=|\s|\/?$)/g)) {
    const name = m[1];
    if (LEAF_PROPS.has(name) || !layout.has(name)) continue;
    if (name in accepted && !BREAKPOINTS.includes(name)) continue;
    // Text and Heading take a breakpoint object that holds only `hide`.
    if (name in accepted && BREAKPOINTS.includes(name)) {
      const value = propValue(tag.attrs, name) ?? "";
      const keys = objectLiteralKeys(`const x = ${value.slice(1, -1)}`, "x");
      if (keys?.length && keys.every((key) => key === "hide")) continue;
    }
    if (!found.includes(name)) found.push(name);
  }
  return found;
}

/**
 * E2: Button and IconButton `variant` values that are a tone (or a twin) in
 * 3.0, with what to write instead.
 */
const PRE_3_BUTTON_VARIANTS = {
  danger: 'tone="danger"',
  success: 'tone="success"',
  warning: 'tone="warning"',
  quaternary: 'variant="ghost"',
};

/**
 * CSS's own spellings of the alignment values, which `horizontal` and
 * `vertical` take by their short names. Written from memory (5 of 60 rc.0
 * runs without the harness), each one is a strict-tsc error.
 */
const CSS_ALIGN = {
  "space-between": "between",
  "space-around": "around",
  "space-evenly": "even",
  "flex-start": "start",
  "flex-end": "end",
};
const CSS_ALIGN_VALUE = new RegExp(
  `((?:^|[\\s{,])(?:horizontal|vertical)\\s*(?:=\\s*\\{?\\s*|:\\s*)(["'\`]))(${Object.keys(CSS_ALIGN).join("|")})(\\2)`,
  "g",
);
// `vertical="baseline"` is a value (`align-items: baseline`); `horizontal` has none.
const BASELINE_VALUE = /(?:^|[\s{,])horizontal\s*(?:=\s*\{?\s*|:\s*)["'`]baseline["'`]/;

/**
 * `between`, `around` and `even` written bare, the way `center` is. They are
 * values of `horizontal` / `vertical`, not props: the main axis is
 * `horizontal` on a Row and `vertical` on a Column.
 */
const BARE_ALIGN = ["between", "around", "even"];
const MAIN_AXIS = { Row: "horizontal", Column: "vertical" };
const bareAlign = (attrs, value) =>
  new RegExp(`(?:^|\\s)${value}(?=[\\s/]|$)`).test(ownProps(attrs));

/** The layout primitives, which render a `div` unless `as` says otherwise. */
const LAYOUT = new Set(["Flex", "Row", "Column", "Grid"]);

/**
 * Responsive props written the way other libraries name them. Each is a
 * breakpoint object on Flex, Row, Column and Grid.
 */
const NAMED_BREAKPOINT_PROPS = {
  mobileDirection: ["s", "direction"],
  tabletDirection: ["m", "direction"],
  mobileColumns: ["s", "columns"],
  tabletColumns: ["m", "columns"],
};

/**
 * Flex's alignment props, which Grid does not take: a grid lays out cells,
 * and each cell stretches to its row. `<Grid columns="2" vertical="center">`
 * was the commonest first-attempt type error of the December 2026 benchmark
 * runs (8 of 59 runs); tsc reports it inside an overload error, beside the
 * breakpoint object it prints, so agents fixed `s={{ columns: 1 }}` first.
 */
const GRID_FLEX_PROPS = ["vertical", "horizontal", "center", "direction", "wrap"];

/**
 * The lengths a Skeleton's `width` and `height` take: a static spacing token,
 * a number on the token scale or a CSS length. Not the t-shirt steps (a
 * line's height is `size`) and not a bare rem count from 2.x (`"3"`).
 */
const SKELETON_LENGTH_PROPS = ["width", "height", "minHeight", "maxHeight"];
const T_SHIRT = new Set(["xs", "s", "m", "l", "xl"]);

/**
 * Icon names written from other icon sets, with the built-in name for the
 * same picture. tsc's own suggestion for `"clock"` is `"lock"`.
 */
const ICON_ALIASES = {
  sun: "light",
  moon: "dark",
  clock: "time",
  gear: "settings",
  cog: "settings",
  user: "person",
  users: "people",
  x: "close",
  pencil: "edit",
};

/**
 * The props that name each control, the visible one first. A control with
 * none of them (and no <label htmlFor>) has no accessible name.
 */
const CONTROL_NAME_PROPS = {
  Input: ["label", "aria-label", "aria-labelledby", "placeholder"],
  Textarea: ["label", "aria-label", "aria-labelledby", "placeholder"],
  NumberInput: ["label", "aria-label", "aria-labelledby", "placeholder"],
  PasswordInput: ["label", "aria-label", "aria-labelledby", "placeholder"],
  ColorInput: ["label", "aria-label", "aria-labelledby"],
  DateInput: ["label", "aria-label", "aria-labelledby", "placeholder"],
  TagInput: ["label", "aria-label", "aria-labelledby", "placeholder"],
  Combobox: ["label", "aria-label", "aria-labelledby", "placeholder"],
  Switch: ["label", "aria-label", "aria-labelledby"],
  Checkbox: ["label", "aria-label", "aria-labelledby"],
  RadioButton: ["label", "aria-label", "aria-labelledby"],
  Slider: ["label", "aria-label", "aria-labelledby"],
  SegmentedControl: ["aria-label", "aria-labelledby"],
  TabList: ["aria-label", "aria-labelledby"],
  IconButton: ["aria-label", "tooltip", "aria-labelledby"],
};

function validate(source, spec, iconNames, options = {}) {
  const issues = [];

  const add = (rule, message, fix) => issues.push({ rule, message, fix });

  // Per element: `fillWidth` on a parent and `fillHeight` on its child is not
  // a shorthand missed, and neither is `horizontal="center"` on a header row
  // beside `vertical="center"` on the row inside it.
  const tags = openingTags(source);

  const renamed = new Set();
  for (const t of tags) {
    if (PRE_3_COMPONENTS[t.name] && !renamed.has(t.name)) {
      renamed.add(t.name);
      add("api.renamed", `${t.name} is ${PRE_3_COMPONENTS[t.name]} in 3.0`);
    }
    // 3.0, F11: no dotted parts (`Sortable.Item`); each is a plain named export.
    const dotted = /^([A-Z]\w*)\.([A-Z]\w*)$/.exec(t.name);
    if (dotted && spec.components?.[dotted[1] + dotted[2]] && !renamed.has(t.name)) {
      renamed.add(t.name);
      add(
        "api.renamed",
        `${t.name} is ${dotted[1] + dotted[2]} in 3.0: a part is a plain named export, never a dotted name`,
      );
    }
    if (t.name === "Table" && hasProp(t.attrs, "data") && !renamed.has("Table.data")) {
      renamed.add("Table.data");
      add(
        "api.renamed",
        "Table takes columns and rows in 3.0; data={{ headers, rows }} is the 2.x shape (a header's content is a column's header, array rows read by position)",
      );
    }
    for (const [old, now] of Object.entries(PRE_2_PROPS[t.name] ?? {})) {
      if (!hasProp(t.attrs, old) || renamed.has(`${t.name}.${old}`)) continue;
      renamed.add(`${t.name}.${old}`);
      add("api.renamed", `${t.name} takes ${now}; ${old} is the 1.x name`);
    }
    for (const [old, now] of Object.entries(PRE_3_PROPS[t.name] ?? {})) {
      if (!hasProp(t.attrs, old) || renamed.has(`${t.name}.${old}`)) continue;
      renamed.add(`${t.name}.${old}`);
      add("api.renamed", `${t.name} takes ${now} in 3.0; ${old} is the 2.x name`);
    }
    if (t.name === "Button" || t.name === "IconButton") {
      const v = stringValue(propValue(t.attrs, "variant"));
      const now = v && PRE_3_BUTTON_VARIANTS[v];
      if (now && !renamed.has(`${t.name}.variant.${v}`)) {
        renamed.add(`${t.name}.variant.${v}`);
        add("api.renamed", `${t.name} takes ${now} in 3.0; variant="${v}" is the 2.x spelling`);
      }
      if (hasProp(t.attrs, "color") && !renamed.has(`${t.name}.color`)) {
        renamed.add(`${t.name}.color`);
        add(
          "api.renamed",
          `${t.name} takes tone in 3.0 (it colours the label and icons); color is the 2.x name`,
        );
      }
    }
  }

  const leafSeen = new Set();
  for (const t of tags) {
    const dropped = droppedLeafProps(spec, t).filter((p) => !leafSeen.has(`${t.name}.${p}`));
    if (!dropped.length) continue;
    for (const p of dropped) leafSeen.add(`${t.name}.${p}`);
    const text = t.name === "Text" || t.name === "Heading";
    // Text and Heading do hide at a breakpoint, in the breakpoint object.
    const hide = text && dropped.includes("hide");
    const rest = dropped.filter((p) => !hide || p !== "hide");
    if (hide) {
      add(
        "layout.leafProps",
        `${t.name} takes no hide prop: hide it below a breakpoint with s={{ hide: true }} (or m, l), and leave out what is never shown`,
      );
    }
    if (!rest.length) continue;
    const wrapper = text ? "Column" : t.name === "Icon" ? "Row fit" : "Row";
    const list = rest.join(", ");
    const example =
      text && rest.some((p) => p.startsWith("padding"))
        ? ` (<${wrapper} paddingX="8"><${t.name}>…</${t.name}></${wrapper}>)`
        : "";
    add(
      "layout.leafProps",
      `${t.name} is a leaf in 3.0 and does not take ${list}: put ${rest.length > 1 ? "them" : "it"} on a <${wrapper}> around it${example} (a leaf keeps margins, flex, fillWidth, position and the offsets, className and style)`,
    );
  }

  // Grid takes no flex alignment, on the element or at a breakpoint.
  for (const t of tags) {
    if (t.name !== "Grid") continue;
    const own = ownProps(t.attrs);
    const found = GRID_FLEX_PROPS.filter(
      (p) =>
        hasProp(t.attrs, p) ||
        BREAKPOINTS.some((bp) =>
          new RegExp(`(?:^|[\\s{,])${p}\\s*:`).test(propValue(t.attrs, bp) ?? ""),
        ),
    );
    if (/(?:^|\s)(?:columnGap|rowGap)=/.test(own)) found.push("columnGap/rowGap");
    if (!found.length) continue;
    add(
      "layout.gridAlign",
      `Grid takes no ${found.join(", ")}: its cells stretch to the row's height, so centre a cell's content with <Column vertical="center"> as the cell (gap sets both gaps; for a single line of items use a Row)`,
    );
  }
  for (const t of tags) {
    if (t.name === "Grid" || !LAYOUT.has(t.name)) continue;
    const gaps = ["columnGap", "rowGap"].filter((p) => hasProp(t.attrs, p));
    if (gaps.length) {
      add(
        "layout.gap",
        `${t.name} takes no ${gaps.join(" or ")}: gap sets the space between children in both directions`,
      );
    }
  }

  // A Skeleton's width and height are lengths: tokens, numbers or CSS lengths.
  const staticTokens = spec.types?.StaticSpacingToken;
  const SPACING_TOKENS = new Set(Array.isArray(staticTokens) ? staticTokens : []);
  for (const t of tags) {
    if (t.name !== "Skeleton") continue;
    for (const prop of SKELETON_LENGTH_PROPS) {
      const value = stringValue(propValue(t.attrs, prop));
      if (!value) continue;
      if (T_SHIRT.has(value)) {
        add(
          "Skeleton.length",
          prop === "height" || prop === "minHeight" || prop === "maxHeight"
            ? `Skeleton ${prop}="${value}" is not a length: a line's height is size="${value}" (xs to xl); ${prop} takes a spacing token ("16", "24") or a CSS length`
            : `Skeleton ${prop}="${value}" is not a length: write a CSS length (${prop}="12rem", "60%") or a spacing token ("160")`,
        );
      } else if (SPACING_TOKENS.size && /^\d+$/.test(value) && !SPACING_TOKENS.has(value)) {
        const n = Number(value);
        const token = SPACING_TOKENS.has(String(n * 16)) ? `"${n * 16}" or ` : "";
        add(
          "Skeleton.length",
          `Skeleton ${prop}="${value}" is not a spacing token (${[...SPACING_TOKENS].join(", ")}): for ${n}rem write ${prop}=${token}"${n}rem"`,
        );
      }
    }
  }

  // Each of these is a strict-tsc error an agent made on a first attempt in
  // the benchmark runs. tsc names the prop it rejects; these name the fix.
  const cssAlign = new Set();
  for (const t of tags) {
    for (const m of ownProps(t.attrs).matchAll(CSS_ALIGN_VALUE)) cssAlign.add(m[3]);
  }
  for (const value of cssAlign) {
    add(
      "layout.alignValues",
      `"${value}" is CSS's name — horizontal and vertical take "${CSS_ALIGN[value]}"`,
      "align-values",
    );
  }
  if (tags.some((t) => BASELINE_VALUE.test(ownProps(t.attrs)))) {
    add(
      "layout.alignValues",
      'horizontal has no "baseline" — text lined up on its baseline is vertical="baseline" (on a Row)',
    );
  }

  const bare = new Set();
  for (const t of tags) {
    if (!LAYOUT.has(t.name) || t.name === "Grid") continue;
    for (const value of BARE_ALIGN) {
      if (bareAlign(t.attrs, value)) bare.add(`${t.name}.${value}`);
    }
  }
  for (const key of bare) {
    const [name, value] = key.split(".");
    const axis = MAIN_AXIS[name];
    add(
      "layout.alignValues",
      axis
        ? `${value} on ${name} is not a prop — write ${axis}="${value}"`
        : `${value} on ${name} is not a prop — write horizontal="${value}" (or vertical, for a column)`,
      axis ? "align-values" : undefined,
    );
  }

  // A layout primitive renders a div and types its props for one, whatever
  // `as` says: it has no href, type or span, and its onSubmit is a div's.
  // Only what fails to type-check is reported: `as="form"` with an inferred
  // handler compiles, so it needs noValidate or an HTMLFormElement handler.
  const interactive = new Map();
  for (const t of tags) {
    if (!LAYOUT.has(t.name)) continue;
    const as = stringValue(propValue(t.attrs, "as"));
    if (hasProp(t.attrs, "href")) {
      interactive.set(
        "link",
        `<${t.name}${as === "a" ? ' as="a"' : ""} href> — a layout primitive has no href, and as="a" skips the app's link adapter (no client-side navigation). Use <Card href> for a clickable row or panel, or SmartLink for a text link`,
      );
    }
    if (hasProp(t.attrs, "type")) {
      interactive.set(
        "button",
        `<${t.name}${as === "button" ? ' as="button"' : ""} type> — a layout primitive has no type. Use <Card onClick> (it renders a button; selected sets aria-pressed), Button or ToggleButton`,
      );
    }
    const formTyped =
      hasProp(t.attrs, "noValidate") ||
      (hasProp(t.attrs, "onSubmit") && /\bHTMLFormElement\b/.test(source));
    if (as === "form" && formTyped) {
      interactive.set(
        "form",
        `<${t.name} as="form"> keeps a div's event types, so an onSubmit taking FormEvent<HTMLFormElement>, and noValidate, are type errors — wrap the ${t.name} in a native <form onSubmit={…}>`,
      );
    }
    if (hasProp(t.attrs, "span")) {
      interactive.set(
        "span",
        `span on <${t.name}> is not a prop — a Grid child spanning columns writes style={{ gridColumn: "span 2" }}`,
      );
    }
  }
  for (const message of interactive.values()) add("layout.primitiveProps", message);

  const breakpointNames = new Set();
  for (const t of tags) {
    for (const [prop, [bp, key]] of Object.entries(NAMED_BREAKPOINT_PROPS)) {
      if (hasProp(t.attrs, prop)) {
        breakpointNames.add(`${prop} is not a prop — write ${bp}={{ ${key}: … }}`);
      }
    }
  }
  for (const message of breakpointNames) add("responsive.props", message);

  // A breakpoint object on a component that takes none, per the spec: Button
  // s={{ fillWidth: true }} was 5 of 60 rc.0 first attempts with the harness.
  const unsupported = new Set();
  for (const t of tags) {
    if (!spec.components?.[t.name]) continue;
    const accepted = acceptedProps(spec, t.name);
    for (const bp of BREAKPOINTS) {
      const value = propValue(t.attrs, bp);
      if (value && /^\{\s*\{/.test(value) && !(bp in accepted)) unsupported.add(`${t.name}|${bp}`);
    }
  }
  for (const key of unsupported) {
    const [name, bp] = key.split("|");
    add(
      "responsive.props",
      `<${name}> takes no ${bp}={{…}}: breakpoint objects are on Flex, Row, Column, Grid and the components built on them, and Text and Heading take only { hide }. Put the change on a Row or Column around it`,
    );
  }

  if (tags.some((t) => hasProp(t.attrs, "fillWidth") && hasProp(t.attrs, "fillHeight"))) {
    add("layout.shorthands", "Use fill instead of fillWidth + fillHeight", "fill");
  }

  // `Flex` is the right component exactly when the direction changes at a
  // breakpoint, so a Flex that sets one at `m` or `s` is not a Row or a
  // Column written the long way. One that sets none is a Row: Flex defaults
  // to row, and Row is a Flex with nothing added.
  const flexes = tags.filter((t) => t.name === "Flex").map((t) => staticFlex(t.attrs));
  if (flexes.some((f) => f?.direction === "column")) {
    add("layout.shorthands", 'Use Column instead of Flex direction="column"', "Column");
  }
  if (flexes.some((f) => f?.direction === "row")) {
    add("layout.shorthands", 'Use Row instead of Flex direction="row"', "Row");
  }
  if (flexes.some((f) => f && f.direction === null)) {
    add(
      "layout.shorthands",
      "Use Row instead of a Flex with no direction — Flex defaults to row; it is for a direction that changes at a breakpoint",
      "Row",
    );
  }

  // One issue per component, naming the prop for each attribute it carries.
  const themed = new Map();
  for (const t of rawThemeAttributes(spec, tags)) {
    if (!themed.has(t.tag.name)) themed.set(t.tag.name, new Set());
    themed.get(t.tag.name).add(`${t.prop}=${t.raw} for ${t.attribute}=${t.raw}`);
  }
  for (const [name, pairs] of themed) {
    add(
      "theme.typedProps",
      `<${name}> takes the typed theme props — write ${[...pairs].join(", ")}`,
      "typed-theme-props",
    );
  }
  // Not on a Grid, which has no `center` either (layout.gridAlign says what it takes).
  if (tags.some((t) => t.name !== "Grid" && isCentered(t.attrs))) {
    add(
      "layout.shorthands",
      'Use center instead of horizontal="center" vertical="center"',
      "center",
    );
  }

  // Only where it is the default. On a component positioned some other way
  // by default, `relative` is an override and means something.
  if (
    tags.some(
      (t) =>
        RELATIVE_BY_DEFAULT.has(t.name) &&
        stringValue(propValue(t.attrs, "position")) === "relative",
    )
  ) {
    add("layout.defaults", 'position="relative" is the default — omit it');
  }

  // Props another prop on the same element already implies. Checked per tag,
  // because `fillWidth` and `maxWidth` on two different elements is fine, and
  // only for a literal `maxWidth`: a computed one may resolve to `undefined`,
  // and then `fillWidth` is the only thing filling the width.
  if (
    tags.some((t) => hasProp(t.attrs, "fillWidth") && LITERAL_MAX_WIDTH.test(ownProps(t.attrs)))
  ) {
    add(
      "layout.defaults",
      "fillWidth beside maxWidth — maxWidth already fills the width, omit fillWidth",
      "drop-fillWidth",
    );
  }
  if (tags.some((t) => hasProp(t.attrs, "fillWidth") && MIN_WIDTH_ZERO.test(ownProps(t.attrs)))) {
    add(
      "layout.defaults",
      "minWidth={0} beside fillWidth — fillWidth already sets min-width: 0, omit minWidth",
      "drop-minWidth-0",
    );
  }
  const named = tags.map((t) => ownProps(t.attrs).match(DEFAULT_BORDER)).find(Boolean);
  if (named) {
    add(
      "border.default",
      `${named[1]}="neutral-alpha-weak" restates the default border — write bare ${named[1]}, and name a colour only to deviate`,
      "default-border",
    );
  }

  // A logo that changes with the theme is one Logo with a source per theme.
  // Two Logos, one `dark` and one `light`, double the elements, leave two
  // places to keep in sync, and put a hidden link in every focus order.
  const logos = tags.filter((t) => t.name === "Logo");
  // `showIn="dark"` in 3.0; the 2.x `dark`/`light` booleans count too.
  const logoIn = (theme) =>
    logos.some(
      (t) =>
        (hasProp(t.attrs, theme) || stringValue(propValue(t.attrs, "showIn")) === theme) &&
        /(?:^|\s)(icon|wordmark)=/.test(ownProps(t.attrs)),
    );
  if (logoIn("dark") && logoIn("light")) {
    add(
      "Logo.themes",
      'a Logo drawn twice, once with showIn="dark" and once with showIn="light" — draw it once with a source per theme: <Logo wordmark={{ light: "/logo-light.svg", dark: "/logo-dark.svg" }} /> (icon takes the same pair)',
    );
  }

  // A zIndex only means something against something positioned in the same
  // stacking group: the element itself (a sticky header), or a sibling of it
  // or of one of its ancestors (the absolute layer it sits over — layout
  // primitives are `relative` without a z-index, so they do not isolate
  // what is inside them). Something positioned in another component in the
  // same file does not make a group. Spread props may carry the position.
  const elements = jsxElements(source);
  const isPositioned = (el) =>
    POSITIONED.test(ownProps(el.attrs)) ||
    /\bposition\s*:(?!\s*["'](?:relative|static)["'])/.test(propValue(el.attrs, "style") || "");
  const inStackingGroup = (el) => {
    if (isPositioned(el) || hasSpread(el.attrs)) return true;
    for (let node = el; node; node = elements[node.parent]) {
      if (elements.some((o) => o !== node && o.group === node.group && isPositioned(o))) {
        return true;
      }
    }
    return false;
  };
  const lone = elements.find((el) => hasProp(el.attrs, "zIndex") && !inStackingGroup(el));
  if (lone) {
    add(
      "zIndex.scope",
      `zIndex on <${lone.name}> with nothing beside it positioned absolute, fixed or sticky — zIndex belongs to an isolated stacking group, not a lone element`,
    );
  }

  if (
    tags.some(
      (t) => t.name === "Button" && stringValue(propValue(t.attrs, "variant")) === "primary",
    )
  ) {
    add("layout.defaults", 'variant="primary" is the Button default — omit it');
  }

  // Scoped to the tag: `lines` is a different prop on Background and CodeBlock.
  if (
    tags.some((t) => t.name === "Textarea" && stringValue(propValue(t.attrs, "lines")) === "auto")
  ) {
    add("layout.defaults", 'lines="auto" is the Textarea default — omit it');
  }

  if (hasLiteralColor(source)) {
    add("color.tokens", "Use semantic color tokens, not hex/rgb");
  }

  const paint = literalSvgPaint(source);
  if (paint) {
    const more = paint.count > 1 ? ` (and ${paint.count - 1} more)` : "";
    add(
      "color.svgPaint",
      `Literal colour in inline SVG: <${paint.element} ${paint.attr}="${paint.value}">${more} — paint with currentColor (set the colour with onBackground on the wrapper) or a tone token, var(--brand-alpha) (solid tokens turn white or black under solid: "contrast")`,
    );
  }

  if (/<img[\s>/]|<a[\s>/]|<button[\s>/]/.test(source)) {
    add(
      "components.primitives",
      "Use Once UI components (Media, SmartLink, Button) instead of raw HTML",
    );
  }

  for (const tag of tags) {
    if (tag.name !== "Card") continue;
    if (hasProp(tag.attrs, "href") || hasProp(tag.attrs, "onClick")) continue;
    // Spread props may well carry the handler; there is no telling from here.
    if (hasSpread(tag.attrs)) continue;
    // A card handed to a `trigger` prop is operated by whatever owns it
    // (Dropdown, Dialog), so it carries no handler of its own and is
    // not the static-panel misuse this rule is looking for.
    if (insidePropValue(source, tag.start, "trigger")) continue;
    add(
      "Card.interactive",
      "Card without href/onClick — use Column + surface recipe for static panels",
    );
    break;
  }

  // A cast is how an unregistered name gets past the type check that 2.0's
  // IconName union exists for (rules.md 14b) — and it also hides the name
  // from the check below whenever the value is not a plain literal.
  const casts = stripComments(source).match(/\bas\s+IconName\b/g);
  if (casts) {
    add(
      "Icon.cast",
      `${casts.length} \`as IconName\` cast${casts.length > 1 ? "s" : ""} — never cast an icon name: use a registered one from iconNames (type the field as IconName, or write the literal \`as const\`), or register the icon by augmenting IconLibraryOverrides`,
    );
  }

  // The project's own registrations (`options.icons`, which the CLI reads
  // from the project) and the file's are names too. When either registers
  // icons in a way that cannot be read, a name missing from the list proves
  // nothing, so the check stands down rather than guess.
  const local = registeredIconNames(source);
  const project = options.icons || { names: new Set(), unresolved: false };
  if (iconNames.size && !local.unresolved && !project.unresolved) {
    const known = new Set([...iconNames, ...local.names, ...project.names]);
    const unknown = new Set();
    const iconProps = iconPropsByComponent(spec);
    for (const tag of tags) {
      for (const prop of iconProps.get(tag.name) || []) {
        const value = propValue(tag.attrs, prop);
        const name = stringValue(value);
        if (name && !known.has(name)) unknown.add(`${tag.name} ${prop}="${name}"`);
        // Each branch of a condition, `icon={dark ? "sun" : "moon"}` or
        // `{done && "check"}`; not what the condition compares, and not a
        // call's arguments, which may be anything.
        if (!name && value?.startsWith("{") && !value.includes("(")) {
          const BRANCH = /(?:\?|:|&&|\|\||\?\?)\s*["'`]([A-Za-z][A-Za-z0-9]*)["'`](?!\s*[?=!])/g;
          for (const [, branch] of value.matchAll(BRANCH)) {
            if (!known.has(branch)) unknown.add(`${tag.name} ${prop}="${branch}"`);
          }
        }
      }
    }
    // Data for MegaMenu, Kbar, CodeBlock. Only identifier-shaped values: an
    // `icon: "/favicon.svg"` in some config object is a path, not a name.
    const fields = [...iconFields(spec)];
    if (fields.length) {
      const FIELD = new RegExp(
        `\\b(${fields.join("|")})\\s*:\\s*["']([A-Za-z][A-Za-z0-9]*)["']`,
        "g",
      );
      for (const [, field, name] of source.matchAll(FIELD)) {
        if (!known.has(name)) unknown.add(`${field}: "${name}"`);
      }
    }
    for (const where of unknown) {
      const name = /"(\w+)"$/.exec(where)?.[1];
      const alias = ICON_ALIASES[name];
      add(
        "Icon.names",
        alias && known.has(alias)
          ? `Unknown icon name in ${where} — the built-in icon for it is "${alias}"`
          : `Unknown icon name in ${where} — use a name from the IconName type in your bundle, or register it by augmenting IconLibraryOverrides`,
      );
    }
  }

  const seconds = tags
    .flatMap((t) => [...millisecondProps(spec, t.name)].map((prop) => [t.name, prop, t.attrs]))
    .find(([, prop, attrs]) => looksLikeSeconds(propValue(attrs, prop), prop));
  if (seconds) {
    add(
      "RevealFx.delay",
      `${seconds[0]} ${seconds[1]} is in milliseconds — use index * 100, not index * 0.1`,
    );
  }

  const pixelBox = tags.map((t) => [t, pixelBoxSize(source, t)]).find(([, size]) => size);
  if (pixelBox) {
    const [tag, size] = pixelBox;
    add(
      "size.rem",
      `${tag.name} sized ${size} around an icon or label is ${size} px — a number is on the token scale in 3.0 (${size} is "${size}", ${size / 16}rem; it was rem in 2.x). For ${size}rem write width="${size}rem", or the number it was: width={${size * 16}}`,
    );
  }

  const remSeen = new Set();
  for (const tag of tags) {
    for (const [prop, n] of remLayoutSizes(source, tag)) {
      const key = `${tag.name}.${prop}.${n}`;
      if (remSeen.has(key)) continue;
      remSeen.add(key);
      add(
        "size.rem",
        `<${tag.name} ${prop}={${n}}> is ${n} px in 3.0 — a bare number is on the token scale (in 2.x it was ${n}rem, ${n * 16} px). For ${n}rem write ${prop}="${n}rem"${prop === "maxWidth" ? ' (or a size token, maxWidth="m")' : ""}; for ${n} px write the string ${prop}="${n}"`,
      );
    }
  }

  // Without the Next adapters, SmartLink, Button href, Media and the rest
  // render a plain <a> and <img>: no client navigation, no image
  // optimisation, and nothing fails to tell you so. An app that composes the
  // adapters itself has already done what the /next export does.
  const nextApp = options.next ?? importsNext(source);
  if (
    nextApp &&
    rootLayoutProviderImport(source) &&
    !/\b(?:NextAdapterProvider|nextAdapters|AdapterProvider)\b/.test(source)
  ) {
    add(
      "LayoutProvider.next",
      'In a Next.js app, import LayoutProvider from "@once-ui-system/core/next" — the root export renders links and images as plain <a> and <img>',
      "next-layout-provider",
    );
  }

  // Meta.generate gives every page a canonical URL since 3.0. Next passes a
  // layout's `alternates` down to each page without its own metadata, so in a
  // layout it would make all of them canonicalise to the layout's URL.
  const isLayout =
    /(^|[\\/])layout\.[jt]sx?$/.test(options.file ?? "") ||
    /export\s+default\s+(?:async\s+)?function\s+\w*Layout\b/.test(source);
  if (
    isLayout &&
    /\b(?:Meta\.generate|createMetadata)\s*\(/.test(source) &&
    !/\bcanonical\s*:\s*false\b/.test(source)
  ) {
    add(
      "Meta.layout",
      "Meta.generate in a layout: its canonical URL passes down to every page without metadata of its own, so they all name the layout's URL as canonical. Use Meta.layout(...) here (no canonical, no og:url) and Meta.generate in each page",
    );
  }

  for (const [name, from] of packageImportsFromRoot(source, spec)) {
    add(
      "imports.package",
      `${name} is in ${from} since 3.0, a package of its own: import it from "${from}" (and add ${from} to the app's dependencies)`,
    );
  }

  // Select is a form value: it has a label and is submitted. One with no
  // label is almost always a toolbar sort or filter, which reads as a text
  // field there; a chevron passed by hand doubles the one Select draws.
  let selectUnlabelled = false;
  let selectChevron = false;
  for (const t of tags) {
    if (t.name !== "Select") continue;
    const named = hasProp(t.attrs, "label") || hasProp(t.attrs, "aria-label");
    if (!named && !hasSpread(t.attrs)) selectUnlabelled = true;
    if (/\bsuffix=\{[^}]*chevronDown/.test(t.attrs)) selectChevron = true;
  }
  if (selectUnlabelled) {
    add(
      "Select.toolbar",
      'Select without a label: Select is a form value with a label. For a toolbar sort, filter or action picker use a Dropdown of Options with trigger={<Button variant="secondary" suffixIcon="chevronDown">Role: Admin</Button>}; for a form field, give the Select its label',
    );
  }
  if (selectChevron) {
    add("Select.chevron", "Select draws its own chevron since 3.0: drop the chevronDown suffix");
  }

  // A control with no name: a screen reader reads "edit text" or "switch",
  // and an agent operating the page (`@once-ui-system/core/agent`) cannot
  // find it, since a step names its control by label. Select has its own
  // rule above. A spread may carry the name, and so may a <label htmlFor>.
  const unnamed = new Map();
  for (const t of tags) {
    const props = CONTROL_NAME_PROPS[t.name];
    if (!props || hasSpread(t.attrs)) continue;
    // An IconButton with children shows text, which names it.
    if (t.name === "IconButton" && !/\/\s*$/.test(t.attrs)) continue;
    const own = ownProps(t.attrs);
    if (props.some((prop) => hasProp(own, prop))) continue;
    const id = stringValue(propValue(own, "id") ?? "");
    if (
      id &&
      new RegExp(`htmlFor=["'{\`]*${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'}\`]`).test(source)
    ) {
      continue;
    }
    unnamed.set(t.name, (unnamed.get(t.name) ?? 0) + 1);
  }
  for (const [name, count] of unnamed) {
    const props = CONTROL_NAME_PROPS[name];
    const one = /^[AEIOU]/.test(name) ? `An ${name}` : `A ${name}`;
    const many = `${count} ${name}${/(x|s)$/.test(name) ? "es" : "s"}`;
    add(
      "a11y.name",
      `${count === 1 ? `${one} has` : `${many} have`} no name: give ${count === 1 ? "it" : "each"} ${props[0]}${props[0] === "aria-label" ? "" : " (or aria-label when no visible label fits)"}. Screen readers announce it by that name, and an agent operating the page finds it by it`,
    );
  }

  if (/<Fade[^>]*>[\s\S]*<(Column|Row)[^>]*overflowY/.test(source)) {
    add("Fade.edge", "Fade wrapping scroll content — use as absolute edge strip instead");
  }

  if (/style=\{\{[^}]*(gap|padding|margin|color|background):/.test(source)) {
    add("spacing.tokens", "Use token props (gap, padding, background) instead of style={{}}");
  }

  for (const issue of shippedComponentIssues(source)) add(issue.rule, issue.message);
  for (const issue of stateIssues(source)) add(issue.rule, issue.message);
  for (const issue of nestedBorderIssues(source)) add(issue.rule, issue.message);

  return issues;
}

/**
 * A bordered box inside another bordered box. Blind raters read a card in a
 * panel in a card as a template (the 18 Dec 2026 full-app bench: "bordered
 * card inside bordered panel, three deep"); the strong builds draw one surface
 * and split it with Line or spacing. Card draws a border unless told not to;
 * Column, Row and Grid only with `border`. Reported once per file.
 */
const BOXES = new Set(["Card", "Column", "Row", "Grid", "Flex"]);
function nestedBorderIssues(source) {
  const elements = jsxElements(source);
  const bordered = elements.map((el) => {
    if (!BOXES.has(el.name)) return false;
    const value = propValue(el.attrs, "border");
    const off =
      value != null &&
      /^\{?\s*(false|null|undefined)\s*\}?$|^["'`]transparent["'`]$/.test(value.trim());
    if (off) return false;
    // A fixed-size tile (an icon chip) is a mark, not a box; a floating layer
    // (a popover, a map card) sits over the page, not inside its panel.
    if (hasProp(el.attrs, "width") && hasProp(el.attrs, "height")) return false;
    if (/position=["'](absolute|fixed)["']/.test(ownProps(el.attrs))) return false;
    return el.name === "Card" || hasProp(el.attrs, "border");
  });
  const depth = (i) => {
    let d = 0;
    for (let k = i; k >= 0; k = elements[k].parent) if (bordered[k]) d++;
    return d;
  };
  let deepest = 0;
  let where = "";
  elements.forEach((el, i) => {
    if (!bordered[i]) return;
    const d = depth(i);
    if (d > deepest) {
      deepest = d;
      where = el.name;
    }
  });
  if (deepest < 2) return [];
  return [
    {
      rule: "layout.nestedBorders",
      message: `A bordered ${where} sits inside ${deepest - 1 === 1 ? "another bordered box" : `${deepest - 1} bordered boxes`}: keep one surface (the outer panel) and split it with Line, spacing or a heading; drop the inner border, or give the inner one background only`,
    },
  ];
}

/**
 * What an agent drew or wired by hand that the package already ships. A
 * benchmark app drew its assistant as a hundred-line CSS-animated SVG, used
 * that drawing as its logo and built its own file picker, beside a Mascot, a
 * Logo and a MediaUpload it never opened. These point at the shipped piece.
 */
function shippedComponentIssues(source) {
  const found = [];
  const uses = (name) => new RegExp(`<${name}[\\s>/]`).test(source);
  const shapes = (source.match(/<(path|circle|ellipse|rect|polygon|polyline)[\s/>]/g) || []).length;
  const character = /\b(mascot|character|buddy|sprite|creature|robot|critter|pet|face|eyes?)\b/i;
  const declared = [...source.matchAll(/(?:function|const)\s+([A-Z][A-Za-z0-9]*)/g)].map(
    (m) => m[1],
  );
  if (/<svg[\s>]/.test(source) && shapes >= 6 && !uses("Mascot")) {
    if (
      character.test(source) ||
      declared.some((name) => character.test(name.replace(/([a-z])([A-Z])/g, "$1 $2")))
    ) {
      found.push({
        rule: "components.mascot",
        message:
          'A hand-drawn character: use Mascot from "@once-ui-system/core" (mood, expression, accessories, colours, poke) — it already listens, thinks and reacts, follows the theme and respects reduced motion',
      });
    }
  }
  const brandMark = declared.find((name) => /(Logo|Brand|BrandMark|Wordmark|Monogram)$/.test(name));
  if (brandMark && !uses("Logo")) {
    found.push({
      rule: "components.logo",
      message: `<${brandMark}> builds a brand mark by hand: use <Logo text="Name" monogram /> (or icon / wordmark sources), which sizes, links and themes it`,
    });
  }
  if (/<Logo\b[^>]*\bmonogram(?=[\s/>])/.test(source) && !/<Logo\b[^>]*\bicon=/.test(source)) {
    found.push({
      rule: "components.logo",
      message:
        'A bare `monogram` draws a placeholder shape: give the brand its initial, <Logo text="Name" monogram="N" />, or an icon',
    });
  }
  // An app config that sets a few colours by hand and nothing else reads as the
  // stock theme in blind ratings; a preset sets every axis of a look at once.
  if (
    ((/\bdefineConfig\(/.test(source) && /\bstyle\s*:/.test(source)) ||
      /<ThemeProvider\b[^>]*\b(brand|neutral|solid|border)=/.test(source)) &&
    !/\bthemePreset\(|\bthemePresets\b|\bpageBackground\b|\bbrandScale\b/.test(source)
  ) {
    found.push({
      rule: "theme.preset",
      message:
        'Sets the theme by hand from the defaults: start from the preset for the app\'s domain, themePreset("ops" | "care" | "creative" | "commerce") from "@once-ui-system/core/config", and change only the product\'s own (brandSeed)',
    });
  }
  if (
    /\.setStyle\(|new\s+maplibre(gl)?\.Map\(|fetch\([^)]*style(\.json)?/i.test(source) &&
    /@once-ui-system\/core\/map/.test(source)
  ) {
    found.push({
      rule: "map.raw",
      message:
        "Replaces or fetches the map style by hand, which blanks the basemap: keep <Map> in charge of the style; add your own layers with useMap() (addSource/addLayer in an effect keyed on styleVersion, removed on cleanup)",
    });
  }
  if (/maplibre-gl\/dist\/maplibre-gl\.css/.test(source)) {
    found.push({
      rule: "map.css",
      message:
        "Imports maplibre-gl.css, which is unlayered and overrides Map's own styles (controls, popups, the canvas): remove it, <Map> brings what it needs",
    });
  }
  // A fixed row count switches growing off and adds a drag handle; agents set
  // one only to make an empty field taller. `resize=` says the fixed size and
  // its handle are meant.
  for (const tag of source.match(/<Textarea\b[^>]*?\blines=\{\s*\d+\s*\}[^>]*>/g) || []) {
    if (/\bresize=/.test(tag)) continue;
    found.push({
      rule: "components.textarea",
      message:
        'A fixed `lines={n}` on Textarea turns growing off and adds a drag handle: use lines={{ min: n }} to start taller and still grow with the text (add `max` to cap it); keep a number only for a fixed box, and say so with resize="vertical"',
    });
    break;
  }
  if (/<input[^>]*type=["']file["']/.test(source) && !uses("MediaUpload")) {
    found.push({
      rule: "components.upload",
      message:
        'A hand-built file input: use MediaUpload from "@once-ui-system/core/media" (drop, paste, preview, compression, loading and error states)',
    });
  }
  return found;
}

/**
 * An app that only shows the happy path is a mock-up. A screen that loads,
 * lists or saves data handles waiting, nothing, failure and the filled
 * result, and reads its data through functions a backend can replace.
 */
function stateIssues(source) {
  const found = [];
  if (!/return\s*\(?\s*</.test(source)) return found; // not a component file
  const has = (re) => re.test(source);
  // Next's request APIs (`await cookies()`, `await params`) read the request,
  // not data: a layout restoring the sidebar from its cookie has no states.
  // Neither does a page that only waits for its language and its words.
  const awaitsData =
    /\bawait\s+(?!(?:cookies|headers|draftMode|connection|getLocale|requestLocale)\(\)|(?:getTranslations|getMessages)\(|(?:props\.)?(?:params|searchParams)\b)/.test(
      source,
    );
  const asyncData =
    awaitsData || has(/\bfetch\(|\.then\(|\buse(Query|SWR|Mutation)\b|\bset[A-Z]\w*Loading\b/);
  if (asyncData) {
    if (
      !has(
        /<(Skeleton|Spinner|WorkingIndicator|TypingIndicator|LogoLoader|LogoSpinner)[\s>/]|\bloading=\{|\bloading\b\s*[?&]/,
      )
    ) {
      found.push({
        rule: "states.loading",
        message:
          "Loads data with no loading state: show Skeleton shaped like the content (or Spinner on a control, loading on a Button) while it waits",
      });
    }
    // Rendered, not just caught: a catch that only logs, or a toast for a
    // failed read, leaves a blank screen. A file with no effect only writes,
    // and a toast with a rollback is its error state.
    const rendered = has(
      /<Feedback[\s>]|<ChartStatus|\{\s*!?\s*\w*(error|Error|failed|Failed)\w*\s*(&&|\?)|===\s*["'`](error|failed)["'`]/,
    );
    const writesOnly = !has(/\buseEffect\(|\buse(Query|SWR)\b/) && has(/addToast\(/);
    if (!rendered && !writesOnly) {
      found.push({
        rule: "states.error",
        message: has(/\bcatch\b/)
          ? 'Catches a failed load but never shows it: keep the error in state (setError in catch) and render <Feedback tone="danger"> with a Retry button in place of the content'
          : 'Loads data with no error state: keep the error in state and render <Feedback tone="danger"> with a Retry button (a failed write: addToast with tone="danger" and roll the change back)',
      });
    }
  }
  // Only a list that can change: state, a hook's result or loaded data. A
  // fixed array of nav links or pricing tiers is never empty.
  const liveList =
    asyncData ||
    has(
      /useState<[^>]*\[\]\s*>\(|useState\(\s*\[|useState\(\s*\w*(initial|seed|sample|mock|default)\w*\s*\)|\buse[A-Z]\w*(List|Items|Records)\(/i,
    );
  const lists = liveList && has(/\.map\(\s*\(?[\w{},\s]*\)?\s*=>\s*\(?\s*</);
  const emptyHandled = has(
    /<EmptyState[\s>]|\.length\s*(===|==|<|>|!==)\s*0|!\s*\w+(\?\.|\.)length|\.length\s*\?|\.length\s*&&|emptyState=|\bempty\b/i,
  );
  if (lists && !emptyHandled) {
    found.push({
      rule: "states.empty",
      message:
        "Renders a list with no empty state: when it has nothing, show EmptyState (or a short Column with a title, a line of help and the action that fills it), not a blank area",
    });
  }
  const records = (source.match(/\{\s*id:\s*["'`\d]/g) || []).length;
  if (records >= 6 && !asyncData) {
    found.push({
      rule: "data.layer",
      message:
        "Sample records inline in a component: move them behind a typed data layer (lib/data.ts: async getX/createX/updateX returning typed records, mock data with a short delay), so a backend replaces the functions and no screen changes",
    });
  }
  return found;
}

/**
 * Rewrite the attribute text of opening tags, one at a time from a fresh scan,
 * since a tag nested in a prop value overlaps its parent's attribute text.
 */
function rewriteTags(source, edit) {
  let out = source;
  for (;;) {
    const tag = openingTags(out).find((t) => edit(t.attrs, t.name) !== t.attrs);
    if (!tag) return out;
    out = out.slice(0, tag.start) + edit(tag.attrs, tag.name) + out.slice(tag.end);
  }
}

const NEXT_IMPORT = /\bimport\s+\{([^}]*)\}\s*from\s*(["'])@once-ui-system\/core\/next\2/;

/**
 * Move `LayoutProvider` from the root import to `@once-ui-system/core/next`,
 * keeping any alias, and leave every other specifier where it was.
 */
function moveLayoutProviderToNext(source) {
  const m = rootLayoutProviderImport(source);
  if (m?.[1] !== "import") return source;
  const specifiers = m[3]
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const moved = specifiers.find((s) => /^LayoutProvider\b/.test(s));
  const kept = specifiers.filter((s) => s !== moved);
  const quote = m[4];
  const semi = m[0].endsWith(";") ? ";" : "";
  const from = m[0].match(/@once-ui-system\/core(?:\/contexts)?/)[0];
  const rootImport = `import { ${kept.join(", ")} } from ${quote}${from}${quote}${semi}`;

  // An existing `/next` import takes the specifier; otherwise a new one goes
  // where the root import was.
  if (NEXT_IMPORT.test(source)) {
    const without = kept.length
      ? source.slice(0, m.index) + rootImport + source.slice(m.index + m[0].length)
      : source.slice(0, m.index) + source.slice(m.index + m[0].length).replace(/^\r?\n/, "");
    return without.replace(NEXT_IMPORT, (whole, list) => {
      const names = list
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      return whole.replace(`{${list}}`, `{ ${[...names, moved].join(", ")} }`);
    });
  }
  const nextImport = `import { ${moved} } from ${quote}@once-ui-system/core/next${quote}${semi}`;
  const replacement = kept.length ? `${rootImport}\n${nextImport}` : nextImport;
  return source.slice(0, m.index) + replacement + source.slice(m.index + m[0].length);
}

const CORE_IMPORT = /\bimport\s*\{([^}]*)\}\s*from\s*(["'])@once-ui-system\/core\2;?/;

/** Where `Flex` comes from: "core" (the package root), "elsewhere", or null when it is not imported. */
function flexImport(source) {
  let where = null;
  for (const m of source.matchAll(/\bimport\s+(type\s+)?([^;]*?)\s*from\s*(["'])([^"']+)\3/g)) {
    const [, typeOnly, clause, , from] = m;
    const named = /\{([^}]*)\}/.exec(clause)?.[1] ?? "";
    const local = named
      .split(",")
      .map((s) => s.trim().replace(/^type\s+/, ""))
      .filter((s) => /(?:^|\sas\s+)Flex$/.test(s));
    const isDefault = /^Flex\b/.test(clause.trim());
    if (!local.length && !isDefault) continue;
    if (!typeOnly && from === "@once-ui-system/core" && local.every((s) => s === "Flex")) {
      where ??= "core";
    } else {
      return "elsewhere";
    }
  }
  return where;
}

/**
 * Add `names` to the package-root import and drop `Flex` from it once nothing
 * else uses it, keeping the import's own layout (one line or one per line).
 */
function updateCoreImport(source, add) {
  const m = CORE_IMPORT.exec(source);
  if (!m) return source;
  const rest = source.slice(0, m.index) + source.slice(m.index + m[0].length);
  const specifiers = m[1]
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const name = (s) => s.replace(/^type\s+/, "").split(/\s+as\s+/)[0];
  let next = specifiers.filter((s) => s !== "Flex" || /\bFlex\b/.test(rest));
  const sorted = next.every((s, i) => i === 0 || name(next[i - 1]) <= name(s));
  for (const extra of add) {
    if (next.some((s) => name(s) === extra)) continue;
    next = sorted
      ? [...next, extra].sort((a, b) => (name(a) < name(b) ? -1 : 1))
      : [...next, extra];
  }
  const semi = m[0].endsWith(";") ? ";" : "";
  const quote = m[2];
  const list = m[1].includes("\n")
    ? `{\n${next.map((s) => `  ${s},\n`).join("")}}`
    : `{ ${next.join(", ")} }`;
  const statement = `import ${list} from ${quote}@once-ui-system/core${quote}${semi}`;
  return source.slice(0, m.index) + statement + source.slice(m.index + m[0].length);
}

/**
 * The index just past the `</Flex>` that closes the element whose opening
 * tag ends at `from`, counting the Flex elements nested inside it.
 */
function closingFlex(source, from) {
  let depth = 1;
  for (const m of source.slice(from).matchAll(/<\/Flex\s*>|<Flex\b/g)) {
    const at = from + m.index;
    if (m[0].startsWith("</")) {
      if (--depth === 0) return { start: at, end: at + m[0].length };
    } else if (!/[\w$.)\]]/.test(source[at - 1])) {
      const end = tagEnd(source, at + m[0].length);
      if (!/\/\s*$/.test(source.slice(at + m[0].length, end))) depth++;
    }
  }
  return null;
}

/**
 * Rename every `<Flex>` whose direction never changes to the `Row` or
 * `Column` it is, closing tag included, dropping the literal direction that
 * is now the component's own, and fix the import. Only where the rewrite is
 * exact: the tag's props show everything (no spread, readable breakpoints)
 * and `Flex` is the package's, not a local component or an alias.
 */
function flexToRowColumn(source) {
  if (flexImport(source) === "elsewhere") return source;
  let out = source;
  const added = new Set();
  for (;;) {
    const tag = openingTags(out).find((t) => t.name === "Flex" && staticFlex(t.attrs)?.exact);
    if (!tag) break;
    const { to } = staticFlex(tag.attrs);
    const attrs = replaceOwnProps(
      tag.attrs,
      /\s+direction=(?:"(?:row|column)"|'(?:row|column)'|\{\s*["'`](?:row|column)["'`]\s*\})(?=[\s/]|$)/,
      "",
    );
    const open = tag.start - "Flex".length;
    const selfClosing = /\/\s*$/.test(tag.attrs);
    const close = selfClosing ? null : closingFlex(out, tag.end + 1);
    if (!selfClosing && !close) break;
    let next = out;
    if (close) next = `${next.slice(0, close.start)}</${to}>${next.slice(close.end)}`;
    next = next.slice(0, open) + to + attrs + next.slice(tag.end);
    out = next;
    added.add(to);
  }
  return added.size && flexImport(source) === "core" ? updateCoreImport(out, [...added]) : out;
}

/**
 * Typed theme props for the raw attributes `rawThemeAttributes` finds — the
 * same attribute in the DOM, written through the prop the component types.
 */
function typedThemeProps(source, spec) {
  return rewriteTags(source, (attrs, name) => {
    let out = attrs;
    for (const { attribute, prop } of rawThemeAttributes(spec, [{ name, attrs }])) {
      out = replaceOwnProps(out, new RegExp(`(^|\\s)${attribute}=`), `$1${prop}=`);
    }
    return out;
  });
}

/**
 * CSS alignment names to the short ones, and a bare `between` / `around` /
 * `even` on a Row or Column to its main axis — unless the element already sets
 * that axis, where there is no telling which one was meant.
 */
function alignValues(source) {
  return rewriteTags(source, (attrs, name) => {
    let out = replaceOwnProps(
      attrs,
      CSS_ALIGN_VALUE,
      (_m, lead, _q, value, close) => `${lead}${CSS_ALIGN[value]}${close}`,
    );
    const axis = MAIN_AXIS[name];
    if (!axis || hasProp(out, axis)) return out;
    const value = BARE_ALIGN.find((v) => bareAlign(out, v));
    if (value && BARE_ALIGN.filter((v) => bareAlign(out, v)).length === 1) {
      out = replaceOwnProps(out, new RegExp(`(^|\\s)${value}(?=[\\s/]|$)`), `$1${axis}="${value}"`);
    }
    return out;
  });
}

function applyFixes(source, issues, spec = loadSpec()) {
  let out = source;
  for (const issue of issues) {
    if (issue.fix === "Row" || issue.fix === "Column") {
      out = flexToRowColumn(out);
    }
    if (issue.fix === "typed-theme-props") {
      out = typedThemeProps(out, spec);
    }
    if (issue.fix === "fill") {
      out = rewriteTags(out, (attrs) => collapsePair(attrs, FILL_WIDTH, FILL_HEIGHT, "fill"));
    }
    if (issue.fix === "center") {
      out = rewriteTags(out, (attrs, name) =>
        name === "Grid" ? attrs : collapsePair(attrs, HORIZONTAL_CENTER, VERTICAL_CENTER, "center"),
      );
    }
    if (issue.fix === "drop-fillWidth") {
      out = rewriteTags(out, (attrs) =>
        hasProp(attrs, "fillWidth") && LITERAL_MAX_WIDTH.test(ownProps(attrs))
          ? replaceOwnProps(attrs, /\s+fillWidth(?=[\s/]|$)/, "")
          : attrs,
      );
    }
    if (issue.fix === "drop-minWidth-0") {
      out = rewriteTags(out, (attrs) =>
        hasProp(attrs, "fillWidth") && MIN_WIDTH_ZERO.test(ownProps(attrs))
          ? replaceOwnProps(attrs, /\s+minWidth=(?:\{\s*0\s*\}|\{?["']0["']\}?)(?=[\s/]|$)/, "")
          : attrs,
      );
    }
    if (issue.fix === "default-border") {
      out = rewriteTags(out, (attrs) =>
        replaceOwnProps(
          attrs,
          /(border(?:Top|Right|Bottom|Left|X|Y)?)=["']neutral-alpha-weak["']/g,
          "$1",
        ),
      );
    }
    if (issue.fix === "align-values") {
      out = alignValues(out);
    }
    if (issue.fix === "next-layout-provider") {
      out = moveLayoutProviderToNext(out);
    }
  }
  return out;
}

function main() {
  const spec = loadSpec();
  const iconNames = parseIconNames(spec);
  const flags = parseFlags(process.argv.slice(2));

  let failed = false;
  for (const { source, file } of readInputs(flags)) {
    const dir = flags.stdin ? process.cwd() : path.dirname(path.resolve(file));
    const next = flags.next ?? (importsNext(source) || isNextProject(dir));
    const icons = projectIconNames(projectRoot(dir));

    const issues = validate(source, spec, iconNames, { next, icons, file });

    if (issues.length === 0) {
      console.log(`✓ ${file}: no mechanical issues`);
      continue;
    }

    failed = true;
    console.log(`✗ ${file}: ${issues.length} issue(s)`);
    for (const issue of issues) {
      console.log(`  [${issue.rule}] ${issue.message}`);
    }

    if (flags.fix) {
      const fixed = applyFixes(source, issues, spec);
      if (fixed !== source && !flags.stdin) {
        fs.writeFileSync(file, fixed);
        console.log(`Applied auto-fixes to ${file}`);
      }
    }
  }

  process.exit(failed ? 1 : 0);
}

// Importable for tests; the CLI runs only when this file is invoked directly.
if (require.main === module) main();

module.exports = {
  validate,
  applyFixes,
  PRE_2_PROPS,
  PRE_3_PROPS,
  loadSpec,
  parseIconNames,
  iconPropsByComponent,
  registeredIconNames,
  projectIconNames,
  projectRoot,
  isNextProject,
  hasLiteralColor,
  literalSvgPaint,
  rawThemeAttributes,
  insidePropValue,
  openingTags,
  jsxElements,
  ownProps,
};

#!/usr/bin/env node
/**
 * Renders the Components overview's tile thumbnails.
 *
 * For every page in `src/resources/catalog.ts` it opens the running docs,
 * once in dark and once in light, takes the page's first live example (or the
 * picture its recipe in `catalog-recipes.mjs` names) and sets it on a 16:10
 * frame of the example's own background:
 *
 *   public/images/docs/catalog/<slug with dashes>-{dark,light}.jpg
 *
 * Run it against a docs server you started yourself:
 *
 *   pnpm dev                                   # or build + start
 *   node scripts/render-catalog.mjs            # http://localhost:3000
 *   node scripts/render-catalog.mjs --base http://localhost:3123 --only apps/appShell,components/card
 *   node scripts/render-catalog.mjs --missing  # only pages with no thumbnail yet
 *   node scripts/render-catalog.mjs --check    # fail on missing or nearly empty tiles
 *   node scripts/render-catalog.mjs --discord --out <dir> [--wait load]
 *                                              # the Discord bot's answer cards: dark only,
 *                                              # twice as sharp, an opened panel on its own
 *
 * Recipes that shoot the dev sandbox (`dev:/…`) need it running too
 * (`pnpm dev:dev`, http://localhost:3001; `--dev <url>` for another port).
 *
 * Needs Playwright (`require("playwright")`), which the repo does not install;
 * any global copy will do.
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { recipes } from "./catalog-recipes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const arg = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};
/**
 * The pictures under the Discord bot's answers: read at full width in chat,
 * so drawn at twice the pixels, and what a recipe opens (a dialog, a menu)
 * framed on its own instead of beside the example that opened it.
 */
const discord = args.includes("--discord");
const THEMES = discord ? ["dark"] : ["dark", "light"];
const OUT = arg("--out") ?? join(root, "public", "images", "docs", "catalog");
const WIDTH = 640;
const HEIGHT = 400;
/** Spanning less than this share of the tile, a tile counts as nearly empty. */
const MIN_FILL = 0.4;

const base = arg("--base") ?? "http://localhost:3000";
const devBase = arg("--dev") ?? "http://localhost:3001";
const only = arg("--only")?.split(",");
const missingOnly = args.includes("--missing");
const checkOnly = args.includes("--check");
const concurrency = Number(arg("--jobs") ?? 2);

// The catalog is TypeScript; its slugs are plain string literals in i("…").
const source = readFileSync(join(root, "src", "resources", "catalog.ts"), "utf8");
const slugs = [...new Set([...source.matchAll(/\bi\("([^"]+)"/g)].map((m) => m[1]))].filter(
  (slug) => !only || only.includes(slug),
);
const stem = (slug) => slug.replace(/\//g, "-");

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = createRequire(join(process.cwd(), "x.js"))("playwright");
}

mkdirSync(OUT, { recursive: true });
const browser = await playwright.chromium.launch();

/** Hides what a dev server draws over every page (Next's issue badge). */
const QUIET = "nextjs-portal{display:none!important}";

/**
 * The picture to take: where to clip, whether it is a screenshot, and the
 * colour behind it. For a live example the clip is its content plus a little
 * air, not its bordered box.
 */
async function findSubject(page, recipe) {
  return page.evaluate((recipe) => {
    const article =
      document.querySelector("#main-content article") ??
      document.querySelector("#main-content") ??
      document.body;
    const shown = (el) => (el.checkVisibility ? el.checkVisibility() : el.offsetParent !== null);
    let el;
    if (recipe.subject && recipe.subject !== "viewport") {
      const all = [...document.querySelectorAll(recipe.subject)].filter(shown);
      el = all[0];
      if (el && recipe.union) {
        // Everything the selector names, as one box: a trigger and the
        // panel it opened, which a portal puts elsewhere in the page.
        const rects = all.map((node) => node.getBoundingClientRect());
        const pad = recipe.pad ?? 16;
        const left = Math.min(...rects.map((r) => r.left)) - pad;
        const top = Math.min(...rects.map((r) => r.top)) - pad;
        const right = Math.max(...rects.map((r) => r.right)) + pad;
        const bottom = Math.max(...rects.map((r) => r.bottom)) + pad;
        const clear = (c) => !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c);
        let ground = getComputedStyle(document.body).backgroundColor;
        if (clear(ground)) ground = getComputedStyle(document.documentElement).backgroundColor;
        return {
          image: false,
          x: left + window.scrollX,
          y: top + window.scrollY,
          width: right - left,
          height: bottom - top,
          ground,
        };
      }
    } else if (recipe.image !== undefined) {
      el = [...article.querySelectorAll("img")].filter((img) => {
        const box = img.getBoundingClientRect();
        return shown(img) && box.width >= 360 && box.height >= 160;
      })[recipe.image];
    } else {
      const candidates = [
        ...article.querySelectorAll("[data-exclude-nav] > div, img, [data-viz-style]"),
      ].filter((el) => {
        if (el.closest("header, nav, aside, footer") || !shown(el)) return false;
        const box = el.getBoundingClientRect();
        if (el.tagName === "IMG") return box.width >= 360 && box.height >= 160;
        return box.width >= 200 && box.height >= 60;
      });
      // Pages whose demo sits straight in the article (Map, Calendar, Canvas):
      // the first block after the intro that is not prose or code.
      const paragraphs = [...article.children].filter((child) => child.tagName === "P");
      const loose = paragraphs.length
        ? [...article.children].find(
            (child) =>
              paragraphs[0].compareDocumentPosition(child) & Node.DOCUMENT_POSITION_FOLLOWING &&
              !/^(P|H[1-6]|UL|OL|HR|TABLE|BLOCKQUOTE)$/.test(child.tagName) &&
              !child.querySelector("pre, code") &&
              // Not the props table at the foot of the page.
              !/\bType\b[\s\S]*\bDefault\b/.test(child.textContent ?? "") &&
              child.getBoundingClientRect().height >= 120,
          )
        : undefined;
      el = recipe.example ? candidates[recipe.example] : (candidates[0] ?? loose);
    }
    if (!el) return null;
    if (!recipe.keepScroll) el.scrollIntoView({ block: "center" });
    if (recipe.popover) {
      // What opens can hang over the page below; keep only the example in sight.
      // Its code, the next example: every sibling on the way up to the article.
      for (let node = el; node && node !== article; node = node.parentElement)
        for (const sibling of node.parentElement?.children ?? [])
          if (sibling !== node) sibling.style.visibility = "hidden";
    }
    // What the steps opened (a menu, a tooltip, a dialog in a portal): every
    // new element smaller than the window, so a full-screen backdrop is not.
    const opened = recipe.popover
      ? [...document.querySelectorAll("body *:not([data-catalog-was])")]
          .filter((node) => shown(node))
          .map((node) => node.getBoundingClientRect())
          .filter(
            (r) =>
              r.width * r.height > 300 &&
              r.width * r.height < window.innerWidth * window.innerHeight * 0.7,
          )
      : [];
    if (recipe.alone && recipe.popover) {
      // The opened panel on its own: the page under it hidden, a backdrop
      // made clear, and only the panel framed (not a scroll lock or a portal
      // wrapper that also came new).
      const fresh = [...document.querySelectorAll("body *:not([data-catalog-was])")].filter(shown);
      const panels = fresh.filter((node) =>
        node.matches('[role="dialog"], [role="menu"], [role="listbox"], [role="tooltip"], [popover]'),
      );
      const panel = panels
        .map((node) => ({ node, r: node.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 40 && r.height > 24)
        .sort((x, y) => y.r.width * y.r.height - x.r.width * x.r.height)[0];
      if (panel) {
        const area = window.innerWidth * window.innerHeight;
        for (const node of fresh) {
          const r = node.getBoundingClientRect();
          if (r.width * r.height >= area * 0.7) {
            node.style.background = "transparent";
            node.style.backdropFilter = "none";
          }
        }
        const main = document.querySelector("#main-content");
        if (main && !main.contains(panel.node)) main.style.visibility = "hidden";
        let ground = getComputedStyle(document.body).backgroundColor;
        if (/rgba\(0, 0, 0, 0\)|transparent/.test(ground))
          ground = getComputedStyle(document.documentElement).backgroundColor;
        const pad = recipe.pad ?? 24;
        const r = panel.node.getBoundingClientRect();
        return {
          image: false,
          x: r.left - pad + window.scrollX,
          y: r.top - pad + window.scrollY,
          width: r.width + pad * 2,
          height: r.height + pad * 2,
          ground,
          alone: true,
        };
      }
    }
    const clear = (c) => !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c);
    let ground = getComputedStyle(el).backgroundColor;
    for (let node = el.parentElement; node && clear(ground); node = node.parentElement) {
      ground = getComputedStyle(node).backgroundColor;
    }
    if (clear(ground)) ground = getComputedStyle(document.body).backgroundColor;
    const outer = el.getBoundingClientRect();
    let box = outer;
    const pad = recipe.pad ?? 16;
    if (el.matches("[data-exclude-nav] > div")) {
      // The union of what the example draws, inside its padded frame.
      // What paints: leaves (text, icons, images, fields) and boxes with a
      // fill or a border. A full-width wrapper that only lays things out
      // would make every example as wide as the frame, so it is skipped.
      const frameWidth = outer.width;
      const paints = (node) => {
        if (node.closest("svg") && node.tagName.toLowerCase() !== "svg") return false;
        if (/^(svg|img|canvas|video|input|textarea|select)$/i.test(node.tagName)) return true;
        if (!node.childElementCount)
          return (
            node.textContent.trim().length > 0 ||
            node.getBoundingClientRect().width < frameWidth * 0.9
          );
        const style = getComputedStyle(node);
        const filled =
          !/rgba\(0, 0, 0, 0\)|transparent/.test(style.backgroundColor) ||
          style.backgroundImage !== "none";
        const bordered =
          Number.parseFloat(style.borderTopWidth) > 0 ||
          Number.parseFloat(style.borderLeftWidth) > 0;
        return (filled || bordered) && node.getBoundingClientRect().width < frameWidth * 0.96;
      };
      // Text is measured by its glyphs, not its block: a heading is as wide as
      // its words, not as the column.
      const measure = (node) => {
        if (node.childElementCount || !node.textContent.trim()) return node.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect();
      };
      const rects = [...el.querySelectorAll("*")]
        .filter((child) => shown(child) && paints(child))
        .map(measure)
        .filter((r) => r.width > 0 && r.height > 0);
      if (rects.length) {
        const left = Math.max(outer.left + 1, Math.min(...rects.map((r) => r.left)) - pad);
        const top = Math.max(outer.top + 1, Math.min(...rects.map((r) => r.top)) - pad);
        const right = Math.min(outer.right - 1, Math.max(...rects.map((r) => r.right)) + pad);
        const bottom = Math.min(outer.bottom - 1, Math.max(...rects.map((r) => r.bottom)) + pad);
        box = { left, top, width: right - left, height: bottom - top };
      }
      if (opened.length) {
        const all = [
          ...(recipe.alone ? [] : [box]),
          ...opened.map((r) => ({
            left: r.left - pad,
            top: r.top - pad,
            width: r.width + pad * 2,
            height: r.height + pad * 2,
          })),
        ];
        const left = Math.min(...all.map((r) => r.left));
        const top = Math.min(...all.map((r) => r.top));
        const right = Math.max(...all.map((r) => r.left + r.width));
        const bottom = Math.max(...all.map((r) => r.top + r.height));
        box = { left, top, width: right - left, height: bottom - top };
      }
    } else if (recipe.subject) {
      box = {
        left: outer.left - pad,
        top: outer.top - pad,
        width: outer.width + pad * 2,
        height: outer.height + pad * 2,
      };
    }
    return {
      image: el.tagName === "IMG",
      x: box.left + window.scrollX,
      y: box.top + window.scrollY,
      width: box.width,
      height: box.height,
      ground,
    };
  }, recipe);
}

/** Marks what is on the page now, so `popover` can find what the steps opened. */
async function markPage(page) {
  await page.evaluate(() => {
    for (const node of document.querySelectorAll("body *"))
      node.setAttribute("data-catalog-was", "");
  });
}

async function act(page, steps = []) {
  for (const [kind, value] of steps) {
    if (kind === "wait") await page.waitForTimeout(value);
    else if (kind === "press") await page.keyboard.press(value);
    else if (kind === "eval") await page.evaluate(value);
    else {
      const target = page.locator(value).filter({ visible: true }).first();
      await target.scrollIntoViewIfNeeded();
      if (kind === "click") await target.click();
      if (kind === "hover") await target.hover();
      if (kind === "scroll") await target.evaluate((el) => el.scrollIntoView({ block: "center" }));
    }
  }
}

/**
 * How far what is drawn spans the frame, across or down, whichever is more:
 * a row of buttons across the tile reads fine, a dot in its middle doesn't.
 * Read on a canvas, against the frame's corner colour.
 */
async function fillOf(page, file) {
  const data = readFileSync(file).toString("base64");
  return page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    const w = 160;
    const h = Math.round((img.height / img.width) * w);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    const [r0, g0, b0] = data;
    let left = w;
    let right = -1;
    let top = h;
    let bottom = -1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (Math.abs(data[i] - r0) + Math.abs(data[i + 1] - g0) + Math.abs(data[i + 2] - b0) > 36) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
    return right < 0 ? 0 : Math.max((right - left) / w, (bottom - top) / h);
  }, `data:image/jpeg;base64,${data}`);
}

async function render(slug, theme) {
  const file = join(OUT, `${stem(slug)}-${theme}.jpg`);
  const recipe = recipes[slug] ?? {};
  if (missingOnly && existsSync(file)) return "kept";
  const viewport =
    recipe.subject === "viewport"
      ? (recipe.viewport ?? { width: 1280, height: 800 })
      : { width: 1440, height: 1000 };
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: discord ? 2 : 1,
    colorScheme: theme,
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  try {
    const path = (recipe.url ?? `/${slug}`).replace("{theme}", theme);
    const url = path.startsWith("dev:") ? `${devBase}${path.slice(4)}` : `${base}${path}`;
    await page.goto(url, {
      waitUntil: recipe.waitUntil ?? arg("--wait") ?? "networkidle",
      timeout: 240_000,
    });
    await page.addStyleTag({ content: QUIET });
    // On a live site "networkidle" may never come; fonts are what a shot needs.
    await page.evaluate(() => document.fonts.ready).catch(() => undefined);
    if (recipe.narrow)
      await page.addStyleTag({
        content: `[data-exclude-nav] > div > *{max-width:${recipe.narrow}px;margin-inline:auto}`,
      });
    await page.waitForTimeout(recipe.settle ?? Number(arg("--settle") ?? 1200));
    let box;
    if (recipe.subject === "viewport") {
      await act(page, recipe.steps);
      await page.waitForTimeout(600);
      const ground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      box = {
        image: true,
        x: 0,
        y: 0,
        width: viewport.width,
        height: viewport.height,
        ground,
        view: true,
      };
    } else {
      const subject = await findSubject(page, { ...recipe, popover: false, alone: false });
      if (!subject && !recipe.steps) return "no example";
      if (recipe.popover) await markPage(page);
      await act(page, recipe.steps);
      await page.waitForTimeout(900);
      // Re-measure after acting and scrolling: lazy content can shift the layout.
      box =
        (await findSubject(page, {
          ...recipe,
          keepScroll: Boolean(recipe.steps),
          alone: discord,
        })) ?? subject;
      // On a slow site the panel can still be opening: look again before
      // settling for the example that opened it.
      for (let tries = 0; discord && recipe.popover && !box.alone && tries < 4; tries++) {
        await page.waitForTimeout(800);
        box =
          (await findSubject(page, { ...recipe, keepScroll: true, alone: true })) ?? box;
      }
      if (!box) return "no example";
    }
    // The docs header is sticky: in a full-page clip it lands on whatever
    // the clip covers at the top of the window.
    if (!box.view)
      await page.evaluate(() => {
        const main = document.querySelector("#main-content");
        for (const node of document.querySelectorAll("body *")) {
          if (main?.contains(node) || node.closest("[data-catalog-hidden]")) continue;
          // What the recipe's steps opened is new on the page: keep it.
          if (
            document.querySelector("[data-catalog-was]") &&
            !node.hasAttribute("data-catalog-was")
          )
            continue;
          if (
            /sticky|fixed/.test(getComputedStyle(node).position) &&
            !node.querySelector("#main-content")
          )
            node.setAttribute("data-catalog-hidden", "");
        }
        for (const node of document.querySelectorAll("[data-catalog-hidden]"))
          node.style.visibility = "hidden";
      });
    const shot = await page.screenshot({
      type: "png",
      fullPage: !box.view,
      ...(box.view ? {} : { clip: { x: box.x, y: box.y, width: box.width, height: box.height } }),
    });

    // Lay it on the frame: an example keeps its own ground and some air; a
    // screenshot fills the frame, cropped from the top.
    const frame = await context.newPage();
    const size = discord ? 2 : (recipe.size ?? 1);
    await frame.setViewportSize({ width: WIDTH, height: HEIGHT });
    const src = `data:image/png;base64,${shot.toString("base64")}`;
    // A panel shot on its own: the frame takes the colour at the shot's
    // corner, so a tinted layer left under the panel doesn't show as a box.
    if (discord)
      box.ground = await frame.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = 4;
        canvas.height = 4;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, 4, 4, 0, 0, 4, 4);
        const [r, g, b] = ctx.getImageData(1, 1, 1, 1).data;
        return `rgb(${r}, ${g}, ${b})`;
      }, src);
    // Small examples grow so a button row or a field reads at tile size.
    const scale = Math.min(
      (WIDTH * 0.86) / box.width,
      (HEIGHT * 0.8) / box.height,
      recipe.zoom ?? 2.2,
    );
    const fit =
      box.image || recipe.cover
        ? "width:100%;height:100%;object-fit:cover;object-position:top center;"
        : `width:${Math.round(box.width * scale)}px;height:${Math.round(box.height * scale)}px;`;
    await frame.setContent(
      `<html><body style="margin:0;width:${WIDTH}px;height:${HEIGHT}px;display:flex;align-items:center;justify-content:center;background:${box.ground};overflow:hidden">` +
        `<img src="${src}" style="${fit}"></body></html>`,
    );
    if (size !== 1) {
      const big = await browser.newContext({
        viewport: { width: WIDTH, height: HEIGHT },
        deviceScaleFactor: size,
      });
      const sharp = await big.newPage();
      await sharp.setContent(await frame.content());
      await sharp.waitForTimeout(200);
      await sharp.screenshot({ path: file, type: "jpeg", quality: 78 });
      await big.close();
    } else {
      await frame.screenshot({ path: file, type: "jpeg", quality: 74 });
    }
    return "ok";
  } catch (error) {
    return `failed: ${error.message.split("\n")[0]}`;
  } finally {
    await context.close();
  }
}

if (checkOnly) {
  const page = await browser.newPage();
  const problems = [];
  for (const slug of slugs)
    for (const theme of THEMES) {
      const file = join(OUT, `${stem(slug)}-${theme}.jpg`);
      if (!existsSync(file)) {
        problems.push(`${slug} (${theme}): missing`);
        continue;
      }
      const fill = await fillOf(page, file);
      if (fill < (recipes[slug]?.minFill ?? MIN_FILL))
        problems.push(`${slug} (${theme}): nearly empty, spans ${Math.round(fill * 100)}%`);
    }
  await browser.close();
  console.log(problems.length ? problems.join("\n") : `All ${slugs.length} tiles look drawn.`);
  process.exit(problems.length ? 1 : 0);
}

const queue = slugs.flatMap((slug) => THEMES.map((theme) => [slug, theme]));
let done = 0;
await Promise.all(
  Array.from({ length: concurrency }, async () => {
    while (queue.length) {
      const [slug, theme] = queue.shift();
      let result = await render(slug, theme);
      // A live site has slow moments: one more try before calling it failed.
      if (result.startsWith("failed")) result = await render(slug, theme);
      done += 1;
      console.log(`${String(done).padStart(3)} ${slug} (${theme}): ${result}`);
    }
  }),
);
await browser.close();

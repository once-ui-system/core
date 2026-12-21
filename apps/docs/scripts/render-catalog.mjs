#!/usr/bin/env node
/**
 * Renders the Components overview's tile thumbnails.
 *
 * For every page in `src/resources/catalog.ts` it opens the running docs,
 * once in dark and once in light, takes the page's first live example (or its
 * first screenshot, when that comes first, as on the App shell page) and sets
 * it on a 16:10 frame of the example's own background:
 *
 *   public/images/docs/catalog/<slug with dashes>-{dark,light}.jpg
 *
 * Run it against a docs server you started yourself:
 *
 *   pnpm dev                                   # or build + start
 *   node scripts/render-catalog.mjs            # http://localhost:3000
 *   node scripts/render-catalog.mjs --base http://localhost:3123 --only apps/appShell,components/card
 *   node scripts/render-catalog.mjs --missing  # only pages with no thumbnail yet
 *
 * Needs Playwright (`require("playwright")`), which the repo does not install;
 * any global copy will do.
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "public", "images", "docs", "catalog");
const WIDTH = 640;
const HEIGHT = 400;

const args = process.argv.slice(2);
const arg = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};
const base = arg("--base") ?? "http://localhost:3000";
const only = arg("--only")?.split(",");
const missingOnly = args.includes("--missing");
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

/**
 * The first example or screenshot in the article: where to clip, whether it is
 * a screenshot, and the colour behind it. For a live example the clip is its
 * content plus a little air, not its bordered box.
 */
async function findSubject(page) {
  return page.evaluate(() => {
    const article =
      document.querySelector("#main-content article") ??
      document.querySelector("#main-content") ??
      document.body;
    const candidates = [
      ...article.querySelectorAll("[data-exclude-nav] > div, img, [data-viz-style]"),
    ].filter((el) => {
      if (el.closest("header, nav, aside, footer")) return false;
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
    const el = candidates[0] ?? loose;
    if (!el) return null;
    el.scrollIntoView({ block: "center" });
    const clear = (c) => !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c);
    let ground = getComputedStyle(el).backgroundColor;
    for (let node = el.parentElement; node && clear(ground); node = node.parentElement) {
      ground = getComputedStyle(node).backgroundColor;
    }
    if (clear(ground)) ground = getComputedStyle(document.body).backgroundColor;
    const outer = el.getBoundingClientRect();
    let box = outer;
    if (el.matches("[data-exclude-nav] > div")) {
      // The union of what the example draws, inside its padded frame.
      const rects = [...el.querySelectorAll("*")]
        .map((child) => child.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0);
      if (rects.length) {
        const pad = 16;
        const left = Math.max(outer.left + 1, Math.min(...rects.map((r) => r.left)) - pad);
        const top = Math.max(outer.top + 1, Math.min(...rects.map((r) => r.top)) - pad);
        const right = Math.min(outer.right - 1, Math.max(...rects.map((r) => r.right)) + pad);
        const bottom = Math.min(outer.bottom - 1, Math.max(...rects.map((r) => r.bottom)) + pad);
        box = { left, top, width: right - left, height: bottom - top };
      }
    }
    return {
      image: el.tagName === "IMG",
      x: box.left + window.scrollX,
      y: box.top + window.scrollY,
      width: box.width,
      height: box.height,
      ground,
    };
  });
}

async function render(slug, theme) {
  const file = join(OUT, `${stem(slug)}-${theme}.jpg`);
  if (missingOnly && existsSync(file)) return "kept";
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    colorScheme: theme,
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${slug}`, { waitUntil: "networkidle", timeout: 240_000 });
    await page.waitForTimeout(1200);
    const subject = await findSubject(page);
    if (!subject) return "no example";
    await page.waitForTimeout(900);
    // Re-measure after scrolling: lazy content can shift the layout.
    const box = (await findSubject(page)) ?? subject;
    const shot = await page.screenshot({
      type: "png",
      fullPage: true,
      clip: { x: box.x, y: box.y, width: box.width, height: box.height },
    });

    // Lay it on the frame: an example keeps its own ground and some air; a
    // screenshot fills the frame, cropped from the top.
    const frame = await context.newPage();
    await frame.setViewportSize({ width: WIDTH, height: HEIGHT });
    const src = `data:image/png;base64,${shot.toString("base64")}`;
    // Small examples grow a little so a button row reads at tile size.
    const scale = Math.min((WIDTH * 0.88) / box.width, (HEIGHT * 0.84) / box.height, 1.5);
    const fit = box.image
      ? "width:100%;height:100%;object-fit:cover;object-position:top center;"
      : `width:${Math.round(box.width * scale)}px;height:${Math.round(box.height * scale)}px;`;
    await frame.setContent(
      `<html><body style="margin:0;width:${WIDTH}px;height:${HEIGHT}px;display:flex;align-items:center;justify-content:center;background:${box.ground};overflow:hidden">` +
        `<img src="${src}" style="${fit}"></body></html>`,
    );
    await frame.screenshot({ path: file, type: "jpeg", quality: 74 });
    return "ok";
  } catch (error) {
    return `failed: ${error.message.split("\n")[0]}`;
  } finally {
    await context.close();
  }
}

const queue = slugs.flatMap((slug) => [
  [slug, "dark"],
  [slug, "light"],
]);
let done = 0;
await Promise.all(
  Array.from({ length: concurrency }, async () => {
    while (queue.length) {
      const [slug, theme] = queue.shift();
      const result = await render(slug, theme);
      done += 1;
      console.log(`${String(done).padStart(3)} ${slug} (${theme}): ${result}`);
    }
  }),
);
await browser.close();

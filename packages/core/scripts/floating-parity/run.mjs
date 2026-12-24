// Bundles harness.ts and runs it in Chromium at a desktop and a phone size,
// in LTR and RTL, at the top of the page and scrolled. Exits 1 on any miss.
// Usage: node scripts/floating-parity/run.mjs  (from packages/core)

import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

// The visual check's Playwright when installed; else one on the machine's path.
const { chromium } = await import("playwright").catch(() =>
  createRequire(import.meta.url)("playwright"),
);

const here = fileURLToPath(new URL(".", import.meta.url));
const { outputFiles } = await build({
  entryPoints: [`${here}harness.ts`],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
});
const code = outputFiles[0].text;

const browser = await chromium.launch();
let failed = 0;
let total = 0;
for (const viewport of [
  { width: 800, height: 600 },
  { width: 390, height: 844 },
]) {
  const page = await browser.newPage({ viewport });
  await page.setContent(`<!doctype html><html><body style="margin:0;height:3000px"></body></html>`);
  await page.addScriptTag({ content: code });
  for (const rtl of [false, true]) {
    for (const scroll of [0, 400]) {
      const { runs, misses } = await page.evaluate((o) => window.runParity(o), { rtl, scroll });
      total += runs;
      failed += misses.length;
      const label = `${viewport.width}x${viewport.height} ${rtl ? "rtl" : "ltr"} scroll ${scroll}`;
      console.log(`${label}: ${runs - misses.length}/${runs} match`);
      for (const miss of misses.slice(0, 8)) console.log(`  ${miss}`);
    }
  }
  await page.close();
}
await browser.close();
console.log(`${total - failed}/${total} placements match Floating UI`);
process.exit(failed ? 1 : 0);

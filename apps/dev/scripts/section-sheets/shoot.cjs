// Shoots every layout of one page section from the dev app's /section-sheets
// page: dark and light, desktop (1440) and phone (390), one PNG per layout.
//   pnpm dev  (port 3001), then: node shoot.cjs hero ./out
// compose.py lays them out as sheets; scenery.py drew the stand-in photos.
const { chromium } = require('playwright');
const fs = require('fs');
const [,, type, out] = process.argv;
(async () => {
  const browser = await chromium.launch();
  for (const scheme of ['dark', 'light']) {
    for (const [vp, w, h] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.goto(`http://localhost:3001/section-sheets/${type}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
      // load lazy images
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); });
      await page.waitForTimeout(1200);
      const els = await page.$$('[data-sheet-layout]');
      for (const el of els) {
        const name = await el.getAttribute('data-sheet-layout');
        const dir = `${out}/${type}/${scheme}-${vp}`; fs.mkdirSync(dir, { recursive: true });
        await el.screenshot({ path: `${dir}/${name}.png` });
      }
      await ctx.close();
    }
  }
  await browser.close();
})();

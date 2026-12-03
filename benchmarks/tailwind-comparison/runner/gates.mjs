#!/usr/bin/env node
// Acceptance gates for one generated page or app (METHODOLOGY.md §3.3):
//   extract → typecheck (tsc --noEmit) → build (next build) → render (Chromium at 3 widths,
//   every route of a multi-file task)
// Recorded, not gated: axe-core violations, screenshots, Once UI validate-ai-code (A/B).
//
// Library:  runGates(armLetter, code | {path: source}, outDir, task) → gates result object
//           (also written to outDir/gates.json)
// CLI:      node runner/gates.mjs --arm A --page path/to/page.tsx --out dir

import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { brandCheck, pageWeight, styleDiscipline } from "./design-metrics.mjs";
import { LAYOUT_VIEWPORTS, frameGateOn, layoutCheck, layoutGateOn } from "./layout-check.mjs";
import { ROOT, WORK, armByLetter, config, editableFiles, interactions, replacesAnything, routeSlug, routesOf, shotName, taskById, views } from "./lib.mjs";

// The pre-installed Chromium's folder carries its build number; take whichever is there.
const CHROMIUM =
  process.env.CHROMIUM_PATH ??
  (fs.existsSync("/opt/pw-browsers")
    ? fs
        .readdirSync("/opt/pw-browsers")
        .filter((d) => /^chromium-\d+$/.test(d))
        .flatMap((d) => ["chrome-linux64", "chrome-linux"].map((s) => `/opt/pw-browsers/${d}/${s}/chrome`))
        .find((p) => fs.existsSync(p))
    : undefined);
const PORTS = { A: 3101, B: 3102, C: 3103, D: 3104, M: 3105, K: 3106, T: 3107, S: 3108 };
const AXE = fs.readFileSync(path.join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");
const INTERACTION_VIEWPORTS = ["phone", "desktop"];

// The task's scripted interaction (the task set's interactions), on the page as
// it is. Recorded for the rater, never gated. A spec is one action on one target
// (v1), or `steps`: click / hover on a target, `press` a key (on a target, or
// the page), `type` text (into a target, or whatever has focus). `route` and
// `viewports` say where it runs (default "/" at phone and desktop).
export const interactionViewports = (spec) => spec?.viewports ?? INTERACTION_VIEWPORTS;
async function interact(page, spec, outDir, vp, ignored, shot = `screenshot-${vp.name}-interaction.jpg`) {
  if (!spec || spec.action === "none") return { action: "none" };
  const steps = spec.steps ?? [{ action: spec.action, target: spec.target, fallback: spec.fallback }];
  const locate = (t) =>
    t.selector
      ? page.locator(t.selector).first()
      : page.getByRole(t.role, t.name ? { name: new RegExp(t.name, "i") } : {}).first();
  const visible = async (l) => (await l.count()) > 0 && (await l.isVisible().catch(() => false));
  const out = { action: steps.map((s) => s.action).join(" > "), found: true, steps: 0, errors: [] };
  const onErr = (m) => {
    if (m.type() !== "error" || ignored.has(m.location()?.url ?? "")) return;
    out.errors.push(`console.error: ${m.text()}`);
  };
  const onPageErr = (e) => out.errors.push(`uncaught: ${e.message}`);
  page.on("console", onErr);
  page.on("pageerror", onPageErr);
  try {
    for (const step of steps) {
      let target = null;
      if (step.target) {
        target = locate(step.target);
        if (!(await visible(target)) && step.fallback) target = locate(step.fallback);
        if (!(await visible(target))) {
          out.found = false;
          break;
        }
        await target.scrollIntoViewIfNeeded({ timeout: 5000 });
      }
      if (step.action === "hover") await target.hover({ timeout: 5000 });
      else if (step.action === "click") await target.click({ timeout: 5000 });
      else if (step.action === "press") await (target ? target.press(step.key) : page.keyboard.press(step.key));
      else if (step.action === "type") await (target ? target.fill(step.text) : page.keyboard.type(step.text));
      out.steps++;
      await page.waitForTimeout(step.wait_ms ?? 400);
    }
    if (out.found) {
      await page.waitForTimeout(400);
      await page.screenshot({
        path: path.join(outDir, shot),
        type: config.screenshot.type,
        quality: config.screenshot.quality,
      });
    }
  } catch (e) {
    out.errors.push(`interaction failed: ${e.message.split("\n")[0]}`);
  } finally {
    page.off("console", onErr);
    page.off("pageerror", onPageErr);
  }
  return out;
}
// Wait for the page to settle before a screenshot: at least settle_min_ms, then
// until no finite CSS animation or transition (RevealFx's blur, fades) has been
// running for two checks in a row, at most settle_max_ms. Infinite ones
// (spinners, ambient effects) never settle, so they are not counted. rc.0
// waited a fixed 1.5 s and caught RevealFx pages mid-blur (METHODOLOGY.md §11).
async function settle(page) {
  const t0 = Date.now();
  await page.waitForTimeout(config.screenshot.settle_min_ms ?? 1500);
  const max = config.screenshot.settle_max_ms;
  if (!max) return { ms: Date.now() - t0, settled: null };
  let quiet = 0;
  while (Date.now() - t0 < max) {
    const running = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => a.playState === "running" && Number.isFinite(a.effect?.getComputedTiming().endTime)).length,
    );
    quiet = running ? 0 : quiet + 1;
    if (quiet >= 2) return { ms: Date.now() - t0, settled: true };
    await page.waitForTimeout(250);
  }
  return { ms: Date.now() - t0, settled: false };
}

const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "");

// Each arm gets its own working copy of its scaffold so arms can be gated in
// parallel. node_modules is hard-linked (Turbopack rejects symlinks that leave
// the project root).
function workdir(letter) {
  const arm = armByLetter(letter);
  const dir = path.join(WORK, "gate", arm.id);
  if (!fs.existsSync(path.join(dir, "node_modules"))) {
    fs.rmSync(dir, { recursive: true, force: true });
    const src = path.join(ROOT, "arms", arm.scaffold);
    fs.mkdirSync(dir, { recursive: true });
    for (const e of fs.readdirSync(src)) {
      if ([".next", "next-env.d.ts"].includes(e)) continue;
      const args = e === "node_modules" ? ["-al"] : ["-a"];
      spawnSync("cp", [...args, path.join(src, e), path.join(dir, e)], { stdio: "inherit" });
    }
  }
  return dir;
}

// Put the generated files into the arm's working copy. Files an earlier attempt
// wrote are removed first (or, where the attempt replaced a scaffold file, put
// back), and app/page.tsx goes back to the scaffold's, so each attempt builds on
// the scaffold alone. A scaffold file may be replaced only where the arm and
// task allow it (lib.mjs editableFiles / replacesAnything); any other is refused.
function writeFiles(letter, dir, files, task) {
  const scaffold = path.join(ROOT, "arms", armByLetter(letter).scaffold);
  const ledger = path.join(dir, ".bench-generated.json");
  for (const f of fs.existsSync(ledger) ? JSON.parse(fs.readFileSync(ledger, "utf8")) : []) {
    if (fs.existsSync(path.join(scaffold, f))) {
      fs.copyFileSync(path.join(scaffold, f), path.join(dir, f));
      continue;
    }
    fs.rmSync(path.join(dir, f), { force: true });
    // Folders the attempt created go too, so an empty route folder can't linger.
    for (let d = path.dirname(path.join(dir, f)); d !== dir && fs.existsSync(d) && !fs.readdirSync(d).length; d = path.dirname(d)) {
      fs.rmdirSync(d);
    }
  }
  const page = ["app/page.tsx", "src/app/page.tsx"].find((f) => fs.existsSync(path.join(scaffold, f)));
  if (page) fs.copyFileSync(path.join(scaffold, page), path.join(dir, page));
  const allowed = new Set(["app/page.tsx", ...editableFiles(letter, task)]);
  const clash = replacesAnything(letter)
    ? []
    : Object.keys(files).filter((f) => !allowed.has(f) && fs.existsSync(path.join(scaffold, f)));
  if (clash.length) return { error: `These files already exist in the project and must not be changed: ${clash.join(", ")}` };
  // A project keeps its code either under src/ (Stack) or at the root (the
  // other arms); Next.js ignores src/app when app/ exists, so the wrong side is refused.
  const srcProject = fs.existsSync(path.join(scaffold, "src/app"));
  const misplaced = Object.keys(files).filter((f) => f.startsWith("src/") !== srcProject);
  if (misplaced.length) {
    return { error: `This project keeps its code ${srcProject ? "under src/" : "at the project root (app/, components/, lib/), not under src/"}: ${misplaced.join(", ")}` };
  }
  const added = [];
  for (const [f, src] of Object.entries(files)) {
    const target = path.join(dir, f);
    if (!target.startsWith(`${dir}${path.sep}`)) return { error: `Path outside the project: ${f}` };
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, src);
    if (f !== page) added.push(f);
  }
  fs.writeFileSync(ledger, JSON.stringify(added));
  return {};
}

function run(cmd, args, cwd, timeoutMs = 300_000) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    timeout: timeoutMs,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", CI: "1", FORCE_COLOR: "0" },
  });
  return {
    ok: r.status === 0,
    code: r.status,
    ms: Date.now() - t0,
    output: stripAnsi(`${r.stdout ?? ""}${r.stderr ?? ""}`).trim(),
  };
}

async function waitForServer(url, ms = 30_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      // Any HTTP response means the server is up; a 500 from the page itself is
      // reported by the render gate, not mistaken for a server that never started.
      await fetch(url);
      return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

// One route at one viewport: load, settle, check, screenshot; axe on desktop,
// the task's scripted interaction on "/" at phone and desktop.
async function renderOne(browser, origin, route, vp, outDir, task) {
  const out = { viewport: null, errors: [], axe: null, interaction: null, settle: null, style: null, brand: null };
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  try {
    const page = await ctx.newPage();
    const errs = [];
    // Ignored: the favicon request, and Next.js router *prefetches* of in-page
    // links (next/link prefetches placeholder hrefs like /terms in production;
    // a plain <a> would not request them, so their 404s say nothing about the page).
    const ignored = new Set();
    const isPrefetch = (req) => {
      const h = req.headers();
      return "next-router-prefetch" in h || "rsc" in h || /[?&]_rsc=/.test(req.url());
    };
    page.on("request", (req) => {
      if (isPrefetch(req) || new URL(req.url()).pathname === "/favicon.ico") ignored.add(req.url());
    });
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const url = m.location()?.url ?? "";
      if (ignored.has(url) || /\/favicon\.ico$/.test(url)) return;
      errs.push(`console.error: ${m.text()}`);
    });
    page.on("pageerror", (e) => errs.push(`uncaught: ${e.message}`));
    page.on("response", (r) => {
      const u = new URL(r.url());
      if (u.origin === origin && r.status() >= 400 && !ignored.has(r.url())) {
        errs.push(`HTTP ${r.status()} ${u.pathname}`);
      }
    });
    // `load` + a settle, not `networkidle`: some pages (timers, streaming
    // indicators) never go network-idle. A navigation error is a render failure.
    try {
      await page.goto(`${origin}${route}`, { waitUntil: "load", timeout: 30_000 });
    } catch (e) {
      errs.push(`navigation failed: ${e.message.split("\n")[0]}`);
      out.viewport = { errors: errs };
      out.errors = errs;
      return out;
    }
    out.settle = await settle(page);
    const dims = await page.evaluate(() => ({
      text: document.body.innerText.trim().length,
      height: document.documentElement.scrollHeight,
      width: document.documentElement.scrollWidth,
    }));
    if (dims.text < 40 || dims.height < 200) errs.push(`empty page: text=${dims.text} height=${dims.height}`);
    const capH = Math.min(dims.height, config.screenshot.max_height);
    await page.screenshot({
      path: path.join(outDir, shotName(route, vp.name)),
      type: config.screenshot.type,
      quality: config.screenshot.quality,
      fullPage: true,
      clip: { x: 0, y: 0, width: vp.width, height: capH },
    });
    if (vp.name === "desktop") {
      // Before axe is injected, so its own nodes aren't counted.
      out.style = await styleDiscipline(page).catch((e) => ({ error: e.message }));
      out.weight = await pageWeight(page).catch((e) => ({ error: e.message }));
      const brand = taskById(task)?.brand_check;
      if (brand && route === "/") out.brand = await brandCheck(page, brand).catch((e) => ({ error: e.message }));
      await page.addScriptTag({ content: AXE });
      out.axe = await page.evaluate(async () => {
        // biome-ignore lint: axe is injected at runtime
        const r = await window.axe.run(document, { resultTypes: ["violations"] });
        return {
          rules: r.violations.length,
          nodes: r.violations.reduce((s, v) => s + v.nodes.length, 0),
          serious_or_critical: r.violations.filter((v) => ["serious", "critical"].includes(v.impact)).length,
          ids: r.violations.map((v) => `${v.id}:${v.impact}:${v.nodes.length}`),
        };
      });
    }
    out.viewport = { ...dims, horizontal_overflow: dims.width > vp.width, errors: [...errs] };
    out.errors = errs;
    // After the gate's own checks, so interaction-time errors never gate.
    const spec = task != null ? interactions[String(task)] : null;
    if (spec && route === (spec.route ?? "/") && interactionViewports(spec).includes(vp.name)) {
      out.interaction = await interact(page, spec, outDir, vp, ignored);
    }
    return out;
  } finally {
    await ctx.close();
  }
}

async function renderView(browser, origin, view, vp, outDir) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  try {
    const page = await ctx.newPage();
    await page.goto(`${origin}${view.route ?? "/"}`, { waitUntil: "load", timeout: 30_000 });
    await settle(page);
    const file = `view-${view.name}-${vp.name}.jpg`;
    const r = await interact(page, { steps: view.steps }, outDir, vp, new Set(), file);
    return { found: r.found, steps: r.steps, errors: r.errors, file: r.found ? file : null };
  } catch (e) {
    return { found: false, errors: [e.message.split("\n")[0]] };
  } finally {
    await ctx.close();
  }
}

// The layout check (layout-check.mjs) on one route at one width: its own
// context, so the gate's other viewports and scripted interactions stay as
// they were. A screenshot of the viewport goes with it.
async function renderLayout(browser, origin, route, vp, outDir) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  try {
    const page = await ctx.newPage();
    await page.goto(`${origin}${route}`, { waitUntil: "load", timeout: 30_000 });
    await settle(page);
    const r = await layoutCheck(page);
    const file = `layout-${routeSlug(route) ? `${routeSlug(route)}-` : ""}${vp.width}.jpg`;
    await page.screenshot({ path: path.join(outDir, file), type: "jpeg", quality: 60 }).catch(() => {});
    // Sideways overflow: the view a visitor gets after scrolling right.
    if (r.overflow_px > 0) {
      await page.evaluate((x) => window.scrollTo(x, 0), r.overflow_px);
      const scrolled = file.replace(/\.jpg$/, "-scrolled.jpg");
      await page.screenshot({ path: path.join(outDir, scrolled), type: "jpeg", quality: 60 }).catch(() => {});
      return { ...r, file, scrolled };
    }
    return { ...r, file };
  } catch (e) {
    return { error: e.message.split("\n")[0], defects: [] };
  } finally {
    await ctx.close();
  }
}

async function renderGate(letter, dir, outDir, task, { layoutOnly = false } = {}) {
  const routes = routesOf(taskById(task));
  const port = PORTS[letter];
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn("npx", ["next", "start", "-p", String(port), "-H", "127.0.0.1"], {
    cwd: dir,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  let serverLog = "";
  server.stdout.on("data", (d) => (serverLog += d));
  server.stderr.on("data", (d) => (serverLog += d));
  const result = { ok: false, viewports: {}, routes: {}, errors: [], axe: null, interaction: {}, settle: {} };
  try {
    if (!(await waitForServer(origin))) {
      result.errors.push(`server did not start:\n${stripAnsi(serverLog).slice(-2000)}`);
      return result;
    }
    // Through the environment's proxy when there is one, so the Pro listing
    // task's map tiles load; the local server stays direct (loopback bypass).
    const proxy = process.env.HTTPS_PROXY ?? process.env.https_proxy;
    // Chromium flags, not Playwright's proxy option: that one adds <-loopback>
    // and would send the local server through the proxy too.
    const browser = await chromium.launch({
      executablePath: CHROMIUM,
      args: proxy ? [`--proxy-server=${proxy}`, "--proxy-bypass-list=127.0.0.1;localhost"] : [],
    });
    try {
      for (const route of layoutOnly ? [] : routes) {
        for (const vp of config.viewports) {
          const r = await renderOne(browser, origin, route, vp, outDir, task);
          if (route === "/" || routes.length === 1) {
            result.viewports[vp.name] = r.viewport;
            if (r.axe) result.axe = r.axe;
          }
          if (r.interaction) result.interaction[vp.name] = r.interaction;
          if (routes.length > 1) {
            (result.routes[route] ??= { viewports: {} }).viewports[vp.name] = r.viewport;
            if (r.axe) result.routes[route].axe = r.axe;
          }
          if (r.settle) result.settle[`${route} ${vp.name}`] = r.settle;
          if (r.style) (result.style ??= {})[route] = r.style;
          if (r.weight) (result.weight ??= {})[route] = r.weight;
          if (r.brand) result.brand = r.brand;
          const where = routes.length > 1 ? `${route} ` : "";
          result.errors.push(...r.errors.map((e) => `[${where}${vp.width}px] ${e}`));
        }
      }
      // The task's named views (Pro set, rebrand): each at every viewport, for
      // the side-by-side gallery. After the gate's checks; never gated.
      for (const v of layoutOnly ? [] : (views[String(task)] ?? [])) {
        for (const vp of config.viewports) {
          result.views ??= {};
          result.views[`${v.name} ${vp.name}`] = await renderView(browser, origin, v, vp, outDir);
        }
      }
      // Layout defects (layout-check.mjs) at 1440 and 390 px on every route:
      // always recorded; they fail the gate only with --layout-gate.
      // Inset-pane findings (style): recorded, gating only with --frame-gate.
      result.layout = { gated: layoutGateOn(), frame_gated: frameGateOn(), checks: {}, defects: [], frame: [] };
      for (const route of routes) {
        for (const vp of LAYOUT_VIEWPORTS) {
          const r = await renderLayout(browser, origin, route, vp, outDir);
          result.layout.checks[`${route} ${vp.width}`] = r;
          const where = routes.length > 1 ? `${route} ` : "";
          for (const d of r.defects) result.layout.defects.push(`[${where}${vp.width}px] layout ${d}`);
          if (r.error) result.layout.defects.push(`[${where}${vp.width}px] layout check failed: ${r.error}`);
          for (const f of r.frame ?? []) result.layout.frame.push(`[${where}${vp.width}px] ${f}`);
        }
      }
      if (result.layout.gated) result.errors.push(...result.layout.defects);
      if (result.layout.frame_gated) result.errors.push(...result.layout.frame);
    } finally {
      await browser.close();
    }
    result.ok = result.errors.length === 0;
    return result;
  } finally {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
}

export async function runGates(letter, code, outDir, task = null) {
  fs.mkdirSync(outDir, { recursive: true });
  const dir = workdir(letter);
  const res = { arm: letter, passed: false, failed_gate: null, failure_output: null, gates: {} };
  const finish = () => {
    fs.writeFileSync(path.join(outDir, "gates.json"), JSON.stringify(res, null, 2));
    return res;
  };
  if (code == null) {
    Object.assign(res, { failed_gate: "extract", failure_output: "No fenced code block found in the reply (for a multi-file task: none that names its file path)." });
    return finish();
  }
  const files = typeof code === "string" ? { "app/page.tsx": code } : code;
  const written = writeFiles(letter, dir, files, taskById(task));
  if (written.error) {
    Object.assign(res, { failed_gate: "extract", failure_output: written.error });
    return finish();
  }
  res.files = Object.keys(files);
  fs.rmSync(path.join(dir, ".next"), { recursive: true, force: true });

  if (["A", "B", "S"].includes(letter)) {
    const sources = Object.keys(files).filter((f) => /\.tsx?$/.test(f));
    // 3.0 renamed the CommonJS bin to .cjs (the package is "type": "module").
    const validator = ["cjs", "js"]
      .map((ext) => `node_modules/@once-ui-system/core/scripts/validate-ai-code.${ext}`)
      .find((file) => fs.existsSync(path.join(dir, file)));
    const v = run("node", [validator, ...sources], dir, 60_000);
    // The validator changes between releases (rc.0 adds rules), so record which one
    // produced the count; counts are not comparable across validator versions.
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, "node_modules/@once-ui-system/core/package.json"), "utf8"));
    const script = fs.readFileSync(path.join(dir, validator));
    res.validate_ai_code = {
      exit: v.code,
      output: v.output.slice(0, 8000),
      validator: { package_version: pkg.version, script_sha256: createHash("sha256").update(script).digest("hex").slice(0, 16) },
    };
  }

  const tsc = run("npx", ["tsc", "--noEmit", "--pretty", "false"], dir);
  res.gates.typecheck = { ok: tsc.ok, ms: tsc.ms };
  if (!tsc.ok) {
    Object.assign(res, { failed_gate: "typecheck", failure_output: tsc.output });
    return finish();
  }
  const build = run("npx", ["next", "build"], dir, 600_000);
  res.gates.build = { ok: build.ok, ms: build.ms };
  if (!build.ok) {
    // Keep the part of the log that carries the error, not the banner.
    const out = build.output;
    const i = out.search(/(Failed to compile|Error:|error TS|Type error|Build error)/);
    Object.assign(res, { failed_gate: "build", failure_output: i > 0 ? out.slice(i) : out });
    return finish();
  }
  const render = await renderGate(letter, dir, outDir, task);
  res.gates.render = render;
  if (!render.ok) {
    Object.assign(res, { failed_gate: "render", failure_output: render.errors.join("\n") });
    return finish();
  }
  res.passed = true;
  return finish();
}

// The layout check alone on files that already passed the gates (calibration,
// layout-calibrate.mjs): write, build, start, check. No typecheck, axe or views.
export async function layoutOnly(letter, files, outDir, task) {
  fs.mkdirSync(outDir, { recursive: true });
  const dir = workdir(letter);
  const written = writeFiles(letter, dir, typeof files === "string" ? { "app/page.tsx": files } : files, taskById(task));
  if (written.error) return { error: written.error };
  fs.rmSync(path.join(dir, ".next"), { recursive: true, force: true });
  const build = run("npx", ["next", "build"], dir, 600_000);
  if (!build.ok) return { error: `build failed: ${build.output.slice(-1500)}` };
  const r = await renderGate(letter, dir, outDir, task, { layoutOnly: true });
  return r.layout ?? { error: r.errors.join("\n") };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (k) => process.argv[process.argv.indexOf(`--${k}`) + 1];
  const letter = arg("arm");
  const page = arg("page");
  const out = arg("out");
  const task = process.argv.includes("--task") ? Number(arg("task")) : null;
  const r = await runGates(letter, fs.readFileSync(page, "utf8"), out, task);
  console.log(
    JSON.stringify({ passed: r.passed, failed_gate: r.failed_gate, axe: r.gates.render?.axe, interaction: r.gates.render?.interaction }, null, 2),
  );
  if (!r.passed) console.log(r.failure_output?.slice(0, 3000));
}

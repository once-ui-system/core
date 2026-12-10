import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type AppKit, app, appRoutes } from "../src/commands/app.js";
import { CliError } from "../src/lib/api.js";

const tmp = () => mkdtempSync(join(tmpdir(), "once-ui-app-"));
// @ts-expect-error: plain JS re-export of blocks' source, typed by AppKit below.
const kit = (await import("./app-kit.mjs")) as AppKit;

/** An app folder with the example's pages, all but the ones named. */
function appWithPages(skip: string[] = []): string {
  const dir = tmp();
  const pages = [
    "[org]/home",
    "[org]/sites",
    "[org]/(tools)/social",
    "[org]/audience/[[...rest]]",
    "[org]/monetization",
    "[org]/chat",
    "[org]/inbox",
    "[org]/analytics",
    "[org]/brand",
    "[org]/billing/plans",
    "admin",
    "auth",
    "welcome",
    "new",
    "(legal)/terms-of-use",
    "(legal)/privacy-policy",
  ];
  for (const page of pages) {
    if (skip.includes(page)) continue;
    mkdirSync(join(dir, "src/app", page), { recursive: true });
    writeFileSync(join(dir, "src/app", page, "page.tsx"), "export default () => null;");
  }
  return dir;
}

describe("once-ui app", () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  afterEach(() => log.mockClear());
  const printed = () => log.mock.calls.map((call) => String(call[0])).join("\n");

  it("lists the App Router's pages, groups and catch-alls as written", () => {
    const routes = appRoutes(join(appWithPages(), "src/app"));
    expect(routes).toContain("/[org]/(tools)/social");
    expect(routes).toContain("/[org]/audience/[[...rest]]");
  });

  it("writes the example, then refuses to overwrite it", async () => {
    const dir = tmp();
    expect(await app(["example"], { write: true, dir, kit })).toBe(0);
    expect(JSON.parse(readFileSync(join(dir, "app.json"), "utf8")).version).toBe(1);
    await expect(app(["example"], { write: true, dir, kit })).rejects.toThrow(CliError);
  });

  it("passes the example in an app that has its pages", async () => {
    const dir = appWithPages();
    writeFileSync(join(dir, "app.json"), JSON.stringify(kit.appExampleManifest));
    expect(await app(["check"], { dir, kit })).toBe(0);
    expect(printed()).toContain("ready");
  });

  it("fails when a nav entry leads to no page", async () => {
    const dir = appWithPages(["[org]/brand"]);
    writeFileSync(join(dir, "app.json"), JSON.stringify(kit.appExampleManifest));
    expect(await app(["check"], { dir, kit })).toBe(1);
    expect(printed()).toContain("/{workspace}/brand");
  });

  it("prints the schema", async () => {
    expect(await app(["schema"], { dir: tmp(), kit })).toBe(0);
    expect(printed()).toContain("app.v1.json");
  });

  it("says what to do when there is no app.json", async () => {
    await expect(app(["check"], { dir: tmp(), kit })).rejects.toThrow(/app example --write/);
  });
});

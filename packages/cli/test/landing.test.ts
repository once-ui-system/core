import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { landing, loadLandingKit } from "../src/commands/landing.js";
import { CliError } from "../src/lib/api.js";

const tmp = () => mkdtempSync(join(tmpdir(), "once-ui-landing-"));

describe("once-ui landing", () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  afterEach(() => log.mockClear());
  const printed = () => log.mock.calls.map((call) => String(call[0])).join("\n");

  it("loads the kit from @once-ui-system/blocks", async () => {
    const kit = await loadLandingKit(tmp());
    expect(kit.LANDING_STRUCTURE_IDS).toEqual(["scene", "editorial", "document"]);
  });

  it("lists the structures, or one", async () => {
    expect(await landing(["structures"], { dir: tmp() })).toBe(0);
    expect(printed()).toContain("## Editorial");
    log.mockClear();
    await landing(["structures", "document"], { dir: tmp() });
    expect(printed()).not.toContain("## Scene");
    await expect(landing(["structures", "carousel"], { dir: tmp() })).rejects.toThrow(CliError);
  });

  it("writes a worked plan that passes, and won't overwrite one", async () => {
    const dir = tmp();
    expect(await landing(["example", "scene"], { dir, write: true })).toBe(0);
    expect(JSON.parse(readFileSync(join(dir, "landing.plan.json"), "utf8")).structure).toBe(
      "scene",
    );
    expect(await landing(["check"], { dir })).toBe(0);
    expect(printed()).toContain("Plan passes");
    await expect(landing(["example", "scene"], { dir, write: true })).rejects.toThrow(
      /already exists/,
    );
  });

  it("exits 1 on a refused plan and says why", async () => {
    const dir = tmp();
    writeFileSync(
      join(dir, "landing.plan.json"),
      JSON.stringify({ version: 1, product: "X", starter: true, structure: "scene", sections: [] }),
    );
    expect(await landing(["check"], { dir })).toBe(1);
    expect(printed()).toMatch(/starter-plan[\s\S]*Plan refused/);
  });

  it("explains a missing or broken file", async () => {
    const dir = tmp();
    await expect(landing(["check"], { dir })).rejects.toThrow(/landing example/);
    writeFileSync(join(dir, "plan.json"), "{ nope");
    await expect(landing(["check", "plan.json"], { dir })).rejects.toThrow(/not valid JSON/);
  });
});

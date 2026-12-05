import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type LandingKit, landing, loadLandingKit } from "../src/commands/landing.js";
import { CliError } from "../src/lib/api.js";

const tmp = () => mkdtempSync(join(tmpdir(), "once-ui-landing-"));
// @ts-expect-error: plain JS re-export of blocks' source, typed by LandingKit below.
const kit = (await import("./landing-kit.mjs")) as LandingKit;

/** A project folder whose @once-ui-system/blocks ships a stub kit. */
function projectWithKit(): string {
  const dir = tmp();
  const pkg = join(dir, "node_modules/@once-ui-system/blocks");
  mkdirSync(join(pkg, "dist/landing"), { recursive: true });
  writeFileSync(join(dir, "package.json"), '{"name":"app"}');
  writeFileSync(
    join(pkg, "package.json"),
    JSON.stringify({
      name: "@once-ui-system/blocks",
      type: "module",
      exports: { "./landing": "./dist/landing/index.js" },
    }),
  );
  writeFileSync(
    join(pkg, "dist/landing/index.js"),
    'export const landingStructureIds = ["from-the-app"];',
  );
  return dir;
}

describe("once-ui landing", () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  afterEach(() => log.mockClear());
  const printed = () => log.mock.calls.map((call) => String(call[0])).join("\n");

  it("loads the kit from the app's own @once-ui-system/blocks", async () => {
    const loaded = await loadLandingKit(projectWithKit());
    expect(loaded.landingStructureIds).toEqual(["from-the-app"]);
  });

  it("ships the structures", () => {
    expect(kit.landingStructureIds).toEqual(["scene", "editorial", "document", "cinema", "tour"]);
  });

  it("drafts a plan from three words, which the check refuses until the copy is written", async () => {
    const dir = tmp();
    expect(
      await landing(["plan"], {
        dir,
        kit,
        write: true,
        preset: "interstellar,documentation,realistic",
        product: "Fjell",
      }),
    ).toBe(0);
    const plan = JSON.parse(readFileSync(join(dir, "landing.plan.json"), "utf8"));
    expect(plan.structure).toBe("editorial");
    expect(plan.motion.moment.effect).toBe("Nebula");
    expect(await landing(["check"], { dir, kit })).toBe(1);
    expect(printed()).toContain("draft-copy");
    await expect(landing(["plan"], { dir: tmp(), kit, preset: "lunar,docs,real" })).rejects.toThrow(
      /not a world/,
    );
  });

  it("lists the preset words", async () => {
    expect(await landing(["presets"], { dir: tmp(), kit })).toBe(0);
    expect(printed()).toContain("interstellar");
  });

  it("lists the structures, or one", async () => {
    expect(await landing(["structures"], { dir: tmp(), kit })).toBe(0);
    expect(printed()).toContain("## Editorial");
    log.mockClear();
    await landing(["structures", "document"], { dir: tmp(), kit });
    expect(printed()).not.toContain("## Scene");
    await expect(landing(["structures", "carousel"], { dir: tmp(), kit })).rejects.toThrow(
      CliError,
    );
  });

  it("writes a worked plan that passes, and won't overwrite one", async () => {
    const dir = tmp();
    expect(await landing(["example", "scene"], { dir, write: true, kit })).toBe(0);
    expect(JSON.parse(readFileSync(join(dir, "landing.plan.json"), "utf8")).structure).toBe(
      "scene",
    );
    expect(await landing(["check"], { dir, kit })).toBe(0);
    expect(printed()).toContain("Plan passes");
    await expect(landing(["example", "scene"], { dir, write: true, kit })).rejects.toThrow(
      /already exists/,
    );
  });

  it("exits 1 on a refused plan and says why", async () => {
    const dir = tmp();
    writeFileSync(
      join(dir, "landing.plan.json"),
      JSON.stringify({ version: 1, product: "X", starter: true, structure: "scene", sections: [] }),
    );
    expect(await landing(["check"], { dir, kit })).toBe(1);
    expect(printed()).toMatch(/starter-plan[\s\S]*Plan refused/);
  });

  it("explains a missing or broken file", async () => {
    const dir = tmp();
    await expect(landing(["check"], { dir, kit })).rejects.toThrow(/landing example/);
    writeFileSync(join(dir, "plan.json"), "{ nope");
    await expect(landing(["check", "plan.json"], { dir, kit })).rejects.toThrow(/not valid JSON/);
  });
});

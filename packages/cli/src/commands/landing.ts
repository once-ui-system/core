import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CliError } from "../lib/api.js";

// `once-ui landing …`: the landing kit's plan, the brief an agent writes
// before building a page by hand from core, read and checked with the
// project's own @once-ui-system/blocks.

const KIT = "@once-ui-system/blocks/landing";
const PLAN_FILE = "landing.plan.json";

interface LandingIssue {
  code: string;
  path: string;
  message: string;
}

/** What the CLI uses of `@once-ui-system/blocks/landing`. */
export interface LandingKit {
  landingStructureIds: readonly string[];
  checkLandingPlan(input: unknown): {
    ok: boolean;
    errors: LandingIssue[];
    warnings: LandingIssue[];
  };
  formatLandingCheck(result: ReturnType<LandingKit["checkLandingPlan"]>): string;
  landingGuide(only?: string): string;
  landingExamplePlans: Record<string, unknown>;
  /** Phase 2: the presets. Absent on an older kit. */
  landingPresetGuide?: () => string;
  parseLandingPreset?: (
    input: string,
  ) =>
    | { ok: true; words: { world: string; purpose: string; rendering: string } }
    | { ok: false; message: string };
  planFromPreset?: (
    words: { world: string; purpose: string; rendering: string },
    options?: { product?: string },
  ) => unknown;
}

/** The kit from the project in `dir`, or the one installed beside the CLI. */
export async function loadLandingKit(dir = process.cwd()): Promise<LandingKit> {
  try {
    const path = createRequire(join(resolve(dir), "package.json")).resolve(KIT);
    return (await import(pathToFileURL(path).href)) as LandingKit;
  } catch {
    try {
      return (await import(KIT)) as LandingKit;
    } catch {
      throw new CliError(
        `The landing kit comes with @once-ui-system/blocks 3.3 or later. Install it in this app:\n  npm install @once-ui-system/blocks`,
      );
    }
  }
}

const HELP = `once-ui landing — write the brief for a landing page before building it

  The plan is the brief: the world (place, the one object the hero shows, what
  the page is set like), the type, the palette and the sections. The page itself
  is built by hand from core, mostly custom sections, with the kit's parts
  (StageHeader, CountingStats, LineWave, ClosingCta, MomentBand, LandingEffectSlot)
  where they fit.

  once-ui landing structures [scene|editorial|document|cinema|tour]
                                The page structures: shape, when each suits, the
                                order of its sections and the layouts they take
  once-ui landing example <structure> [--write]
                                A worked plan for a structure; --write saves it as
                                ${PLAN_FILE} (never over an existing one)
  once-ui landing presets       The three preset axes: world (effects, palette),
                                purpose (structure), rendering (look, motion)
  once-ui landing plan --preset <world>,<purpose>,<rendering> [--product Name] [--write]
                                A first draft from three words, e.g.
                                --preset interstellar,documentation,realistic;
                                every line to write is marked ✎
  once-ui landing check [file]  Check ${PLAN_FILE} (or the file given); exits 1 on
                                errors, so an agent cannot build a refused plan`;

/** Runs `once-ui landing <sub> …`; returns the exit code. */
export async function landing(
  args: string[],
  options: {
    write?: boolean;
    dir?: string;
    kit?: LandingKit;
    preset?: string;
    product?: string;
  } = {},
): Promise<number> {
  const [sub, arg] = args;
  const dir = options.dir ?? process.cwd();
  if (!sub || sub === "help") {
    console.log(HELP);
    return 0;
  }
  const kit = options.kit ?? (await loadLandingKit(dir));
  const known = (id: string | undefined) => !!id && kit.landingStructureIds.includes(id);

  if (sub === "structures") {
    if (arg && !known(arg))
      throw new CliError(
        `No structure "${arg}". Pick one of ${kit.landingStructureIds.join(", ")}.`,
      );
    console.log(kit.landingGuide(arg));
    return 0;
  }

  if (sub === "example") {
    if (!known(arg))
      throw new CliError(
        `Name a structure: once-ui landing example <${kit.landingStructureIds.join("|")}>`,
      );
    const json = `${JSON.stringify(kit.landingExamplePlans[arg as string], null, 2)}\n`;
    if (!options.write) {
      console.log(json);
      return 0;
    }
    const target = join(dir, PLAN_FILE);
    if (existsSync(target))
      throw new CliError(`${PLAN_FILE} already exists; edit it, or delete it first.`);
    writeFileSync(target, json);
    console.log(
      `Wrote ${PLAN_FILE} (the ${arg} example). Rewrite its world, sections and copy for this product, then run \`once-ui landing check\`.`,
    );
    return 0;
  }

  if (sub === "presets" || sub === "plan") {
    if (!kit.landingPresetGuide || !kit.parseLandingPreset || !kit.planFromPreset)
      throw new CliError(
        "Presets come with @once-ui-system/blocks 3.3 or later. Update it in this app:\n  npm install @once-ui-system/blocks@latest",
      );
    if (sub === "presets") {
      console.log(kit.landingPresetGuide());
      return 0;
    }
    const words = options.preset ?? arg;
    if (!words)
      throw new CliError(
        "Name the preset: once-ui landing plan --preset <world>,<purpose>,<rendering>. `once-ui landing presets` lists the words.",
      );
    const parsed = kit.parseLandingPreset(words);
    if (!parsed.ok) throw new CliError(parsed.message);
    const json = `${JSON.stringify(kit.planFromPreset(parsed.words, { product: options.product }), null, 2)}\n`;
    if (!options.write) {
      console.log(json);
      return 0;
    }
    const target = join(dir, PLAN_FILE);
    if (existsSync(target))
      throw new CliError(`${PLAN_FILE} already exists; edit it, or delete it first.`);
    writeFileSync(target, json);
    console.log(
      `Wrote ${PLAN_FILE} from "${parsed.words.world} ${parsed.words.purpose} ${parsed.words.rendering}". Write every line marked ✎ in the product's words, then run \`once-ui landing check\`.`,
    );
    return 0;
  }

  if (sub === "check") {
    const file = resolve(dir, arg ?? PLAN_FILE);
    if (!existsSync(file))
      throw new CliError(
        `No ${arg ?? PLAN_FILE} here. Write one first: \`once-ui landing structures\` lists the shapes, \`once-ui landing example <structure>\` shows a finished plan.`,
      );
    let plan: unknown;
    try {
      plan = JSON.parse(readFileSync(file, "utf8"));
    } catch (error) {
      throw new CliError(`${arg ?? PLAN_FILE} is not valid JSON: ${(error as Error).message}`);
    }
    const result = kit.checkLandingPlan(plan);
    console.log(kit.formatLandingCheck(result));
    if (result.ok)
      console.log(
        "\nNow build the page by hand from core, section by section, as the plan's notes describe.",
      );
    return result.ok ? 0 : 1;
  }

  throw new CliError(`Unknown landing command "${sub}".\n\n${HELP}`);
}

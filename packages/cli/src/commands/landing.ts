import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CliError } from "../lib/api.js";

// `once-ui landing …`: the landing kit's plan, read and checked with the
// project's own @once-ui-system/blocks, so the check always matches the
// renderer the app draws the plan with.

const KIT = "@once-ui-system/blocks/landing";
const PLAN_FILE = "landing.plan.json";

interface LandingIssue {
  code: string;
  path: string;
  message: string;
}

/** What the CLI uses of `@once-ui-system/blocks/landing`. */
export interface LandingKit {
  LANDING_STRUCTURE_IDS: readonly string[];
  checkLandingPlan(input: unknown): {
    ok: boolean;
    errors: LandingIssue[];
    warnings: LandingIssue[];
  };
  formatLandingCheck(result: ReturnType<LandingKit["checkLandingPlan"]>): string;
  landingGuide(only?: string): string;
  landingExamplePlans: Record<string, unknown>;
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

const HELP = `once-ui landing — plan a landing page before building it

  once-ui landing structures [scene|editorial|document]
                                The page structures: shape, when each suits, the
                                order of its sections and the layouts they take
  once-ui landing example <structure> [--write]
                                A worked plan for a structure; --write saves it as
                                ${PLAN_FILE} (never over an existing one)
  once-ui landing check [file]  Check ${PLAN_FILE} (or the file given); exits 1 on
                                errors, so an agent cannot build a refused plan`;

/** Runs `once-ui landing <sub> …`; returns the exit code. */
export async function landing(
  args: string[],
  options: { write?: boolean; dir?: string; kit?: LandingKit } = {},
): Promise<number> {
  const [sub, arg] = args;
  const dir = options.dir ?? process.cwd();
  if (!sub || sub === "help") {
    console.log(HELP);
    return 0;
  }
  const kit = options.kit ?? (await loadLandingKit(dir));
  const known = (id: string | undefined) => !!id && kit.LANDING_STRUCTURE_IDS.includes(id);

  if (sub === "structures") {
    if (arg && !known(arg))
      throw new CliError(
        `No structure "${arg}". Pick one of ${kit.LANDING_STRUCTURE_IDS.join(", ")}.`,
      );
    console.log(kit.landingGuide(arg));
    return 0;
  }

  if (sub === "example") {
    if (!known(arg))
      throw new CliError(
        `Name a structure: once-ui landing example <${kit.LANDING_STRUCTURE_IDS.join("|")}>`,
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
    return result.ok ? 0 : 1;
  }

  throw new CliError(`Unknown landing command "${sub}".\n\n${HELP}`);
}

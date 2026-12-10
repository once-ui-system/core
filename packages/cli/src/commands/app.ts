import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { CliError } from "../lib/api.js";

// `once-ui app …`: the app shell's manifest (`app.json`), which AppShell from
// @once-ui-system/blocks draws the signed-in frame from. Read and checked with
// the project's own blocks, against the project's own routes and icons.

const KIT = "@once-ui-system/blocks/app";
const MANIFEST_FILE = "app.json";

interface AppIssue {
  code: string;
  path: string;
  message: string;
}

/** What the CLI uses of `@once-ui-system/blocks/app`. */
export interface AppKit {
  checkAppManifest(
    input: unknown,
    options?: { icons?: readonly string[]; routes?: readonly string[]; slots?: readonly string[] },
  ): { ok: boolean; errors: AppIssue[]; warnings: AppIssue[] };
  formatAppCheck(result: ReturnType<AppKit["checkAppManifest"]>): string;
  appExampleManifest: unknown;
  appManifestSchema: unknown;
}

/** The kit from the project in `dir`, or the one installed beside the CLI. */
export async function loadAppKit(dir = process.cwd()): Promise<AppKit> {
  try {
    const path = createRequire(join(resolve(dir), "package.json")).resolve(KIT);
    return (await import(pathToFileURL(path).href)) as AppKit;
  } catch {
    try {
      return (await import(KIT)) as AppKit;
    } catch {
      throw new CliError(
        "The app shell comes with @once-ui-system/blocks 3.6 or later. Install it in this app:\n  npm install @once-ui-system/blocks",
      );
    }
  }
}

/** Core's built-in icon names, from the project's own core; undefined when it cannot be read. */
async function coreIcons(dir: string): Promise<string[] | undefined> {
  try {
    const pkg = createRequire(join(resolve(dir), "package.json")).resolve(
      "@once-ui-system/core/package.json",
    );
    const data = join(dirname(pkg), "dist", "icons", "data.js");
    const mod = (await import(pathToFileURL(data).href)) as { iconData?: Record<string, unknown> };
    return mod.iconData ? Object.keys(mod.iconData) : undefined;
  } catch {
    return undefined;
  }
}

const PAGE = /^page\.(tsx|ts|jsx|js|mdx)$/;

/** Every page route under the App Router folder, as its folders spell it. */
export function appRoutes(appDir: string): string[] {
  const routes: string[] = [];
  const walk = (folder: string) => {
    let entries: string[];
    try {
      entries = readdirSync(folder);
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = join(folder, entry);
      if (statSync(full).isDirectory()) {
        if (entry.startsWith("_") || entry === "api" || entry === "node_modules") continue;
        walk(full);
      } else if (PAGE.test(entry)) {
        const rel = relative(appDir, folder).split(sep).join("/");
        routes.push(`/${rel}`);
      }
    }
  };
  walk(appDir);
  return routes;
}

/** The App Router folder: `src/app` or `app`. */
function findAppDir(dir: string): string | undefined {
  for (const candidate of [join(dir, "src", "app"), join(dir, "app")]) {
    if (existsSync(candidate) && statSync(candidate).isDirectory()) return candidate;
  }
  return undefined;
}

const HELP = `once-ui app — describe the signed-in shell in one ${MANIFEST_FILE}

  AppShell from @once-ui-system/blocks draws the whole frame from it: the rail
  and its sections, the workspace switcher, Help, the bell and the account at
  the foot, the phone's tab bar, ⌘K, the settings dialog and the appearance
  settings people may change. The app writes its pages and passes adapters
  (who is signed in, their workspaces, what they may see, unread counts).

  once-ui app example [--write]  A worked ${MANIFEST_FILE}; --write saves it
                                 (never over an existing one)
  once-ui app schema [--write]   The JSON Schema; --write saves app.schema.json
  once-ui app check [file]       Check ${MANIFEST_FILE} (or the file given) against
                                 this app's routes and icons; exits 1 on errors`;

/** Runs `once-ui app <sub> …`; returns the exit code. */
export async function app(
  args: string[],
  options: { write?: boolean; dir?: string; kit?: AppKit } = {},
): Promise<number> {
  const [sub, arg] = args;
  const dir = options.dir ?? process.cwd();
  if (!sub || sub === "help") {
    console.log(HELP);
    return 0;
  }
  const kit = options.kit ?? (await loadAppKit(dir));

  const save = (file: string, value: unknown, next: string) => {
    const json = `${JSON.stringify(value, null, 2)}\n`;
    if (!options.write) {
      console.log(json);
      return 0;
    }
    const target = join(dir, file);
    if (existsSync(target))
      throw new CliError(`${file} already exists; edit it, or delete it first.`);
    writeFileSync(target, json);
    console.log(`Wrote ${file}. ${next}`);
    return 0;
  };

  if (sub === "example")
    return save(
      MANIFEST_FILE,
      kit.appExampleManifest,
      "Rewrite its name, nav and settings for this app, then run `once-ui app check`.",
    );

  if (sub === "schema")
    return save(
      "app.schema.json",
      kit.appManifestSchema,
      `Point ${MANIFEST_FILE}'s "$schema" at it for checks while you type.`,
    );

  if (sub === "check") {
    const file = resolve(dir, arg ?? MANIFEST_FILE);
    if (!existsSync(file))
      throw new CliError(
        `No ${arg ?? MANIFEST_FILE} here. Start from \`once-ui app example --write\`.`,
      );
    let manifest: unknown;
    try {
      manifest = JSON.parse(readFileSync(file, "utf8"));
    } catch (error) {
      throw new CliError(`${arg ?? MANIFEST_FILE} is not valid JSON: ${(error as Error).message}`);
    }
    const appDir = findAppDir(dir);
    const routes = appDir ? appRoutes(appDir) : undefined;
    const icons = await coreIcons(dir);
    const result = kit.checkAppManifest(manifest, {
      routes: routes && routes.length > 0 ? routes : undefined,
      icons,
    });
    console.log(kit.formatAppCheck(result));
    if (!routes)
      console.log("\n(No src/app or app folder here: hrefs were checked for shape only.)");
    return result.ok ? 0 : 1;
  }

  throw new CliError(`Unknown app command "${sub}".\n\n${HELP}`);
}

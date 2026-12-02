/**
 * Syncs the AI harness from @once-ui-system/core into public/ai so the docs
 * host serves the same artifacts the npm package ships. public/ai is
 * gitignored; this script is the sync step the ignore file promises. Runs
 * before dev and build (see package.json predev/prebuild).
 *
 * The package keeps the files only tools read under ai/tooling/. They are
 * copied there and also to the root of public/ai, so the URLs published
 * before the move (/ai/catalog.json, /ai/manifest.json, /ai/tasks/...) keep
 * answering. The core generator does the same when it syncs.
 */
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "..", "..", "..", "packages", "core", "ai");
const target = join(here, "..", "public", "ai");

if (!existsSync(source)) {
  console.error(`sync-ai: source not found: ${source}`);
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
const tooling = join(source, "tooling");
if (existsSync(tooling)) {
  for (const entry of readdirSync(tooling)) {
    // tooling/README.md tells an agent it is in the wrong folder; not at /ai/.
    if (entry === "README.md") continue;
    cpSync(join(tooling, entry), join(target, entry), { recursive: true, force: false });
  }
}
console.log(`sync-ai: copied packages/core/ai -> public/ai`);

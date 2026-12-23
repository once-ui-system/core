import { existsSync } from "node:fs";
import { mkdir, readdir, rm } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { x as extract } from "tar";
import { type ApiClient, CliError, failureFrom, getCatalog } from "../lib/api.js";
import { packageNameFrom } from "../lib/paths.js";
import { ask } from "../lib/prompt.js";
import { brandForCreate, pull } from "./brand.js";

export type CreateFlags = {
  surfaces?: string;
  slices?: string;
  /** Slices a surface brings by default that this app leaves out: `newsletter`. */
  without?: string;
  name?: string;
  url?: string;
  /** Platforms beyond the web, comma-separated: `desktop`, `mobile`. */
  targets?: string;
  /** Bundle id for the desktop and mobile apps. */
  appId?: string;
  /** The app's languages, comma-separated, default first: `en,hu`. */
  locales?: string;
  /**
   * How the billing slice sells: `managed` (Stripe Managed Payments, the
   * default) or `direct` (your own Stripe account, your own tax).
   */
  payments?: string;
  /** A saved brand's id, or a description to generate one from (with Pro). */
  brand?: string;
  /** With a description: which candidate to keep, instead of asking. */
  pick?: string;
  engine?: string;
};

const split = (value: string | undefined) =>
  (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Scaffold a new app into `dir` from the surfaces asked for.
 *
 * Without `--surfaces` it lists what the account owns and asks. The server
 * assembles the app and streams it back as a tarball, which is unpacked
 * straight into the directory; nothing else is written.
 */
export async function create(client: ApiClient, dir: string | undefined, flags: CreateFlags) {
  if (!dir) throw new CliError("Usage: once-ui create <directory> [--surfaces landing,docs]");
  const target = resolve(dir);
  if (existsSync(target) && (await readdir(target)).length > 0) {
    throw new CliError(`${dir} already exists and is not empty.`);
  }

  const targets = split(flags.targets);
  if (targets.length && !flags.url) {
    throw new CliError(
      `--targets ${targets.join(",")} needs --url: the app loads your deployed site from it.`,
    );
  }

  const locales = split(flags.locales);

  const without = split(flags.without);

  const payments = flags.payments?.trim();
  if (payments && payments !== "managed" && payments !== "direct") {
    throw new CliError(`--payments is managed or direct, not "${payments}".`);
  }

  let surfaces = split(flags.surfaces);
  if (!surfaces.length) {
    const catalog = await getCatalog(client);
    const owned = catalog.surfaces.filter((s) => s.owned);
    console.log("Surfaces you can scaffold:");
    for (const s of owned) console.log(`  ${s.id.padEnd(10)} ${s.title}`);
    const others = catalog.surfaces.filter((s) => !s.owned).map((s) => s.id);
    if (others.length) console.log(`Not in your plan: ${others.join(", ")}`);
    surfaces = split(await ask("Which surfaces? (comma-separated) "));
    if (!surfaces.length) throw new CliError("No surfaces chosen.");
  }

  // Settled before the scaffold, so a brand that fails leaves no half-made app.
  const brandId = flags.brand
    ? await brandForCreate(client, flags.brand, { pick: flags.pick, engine: flags.engine })
    : null;

  const res = await client.fetch("/api/stack/scaffold", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      surfaces,
      slices: split(flags.slices),
      ...(without.length ? { without } : {}),
      name: flags.name ?? packageNameFrom(target),
      ...(flags.url ? { url: flags.url } : {}),
      ...(targets.length ? { targets } : {}),
      ...(targets.length && flags.appId ? { appId: flags.appId } : {}),
      ...(locales.length ? { locales } : {}),
      ...(payments ? { payments } : {}),
    }),
  });
  if (!res.ok) throw await failureFrom(res);
  if (!res.body) throw new CliError("The server sent an empty response.");

  const created = !existsSync(target);
  await mkdir(target, { recursive: true });
  try {
    // tar 8 reads a web stream itself, gzip included.
    await extract({ input: res.body as ReadableStream<Uint8Array>, cwd: target });
  } catch (error) {
    if (created) await rm(target, { recursive: true, force: true });
    throw error;
  }

  if (brandId) await pull(client, brandId, target);

  const shown = relative(process.cwd(), target) || ".";
  const release = res.headers.get("x-stack-release");
  console.log(
    `\nCreated ${shown} from ${surfaces.join(", ")}${release ? ` (Stack ${release.slice(0, 7)})` : ""}.`,
  );
  console.log("\nNext:");
  if (shown !== ".") console.log(`  cd ${shown}`);
  console.log("  npm install");
  console.log("  npm run dev");
  if (targets.includes("desktop"))
    console.log("  npm run desktop     (the desktop app, once the site is deployed)");
  if (targets.includes("mobile")) console.log("  npx cap add ios     (and android; see README.md)");
}

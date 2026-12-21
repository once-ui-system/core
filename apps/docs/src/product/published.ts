import path from "node:path";
import { gunzipSync } from "node:zlib";
import { type Platform, platformOfSlug } from "@/resources/platforms";
import { currentVersion } from "@/resources/versions";
import type { Availability } from "./availability";
const REGISTRY_REVALIDATE_SECONDS = 300;

/**
 * How long a server instance reuses one lookup. It only shares the read
 * across the pages of one build or render pass; kept forever, a warm instance
 * would answer with the package from before a release on every regeneration.
 */
const LOOKUP_TTL_MS = 60_000;

/**
 * Folders whose pages each document one export, named by the page title (or
 * the `export` frontmatter key when the title is not the export's name).
 * Guides such as basics or quick start are never marked.
 */
const API_SECTIONS = new Set([
  "components",
  "form-controls",
  "hooks",
  "modules",
  "data",
  "effects",
  "contexts",
  "utils",
]);

interface PublishedPackage {
  version: string;
  exports: Set<string>;
}

/** `null`: npm could not be read, so nothing is marked rather than everything. */
type Lookup = PublishedPackage | "unpublished" | null;

const lookups = new Map<string, { at: number; pending: Promise<Lookup> }>();

/** Whichever of `latest` and `next` is the newer version. */
const NEWEST = "newest";

function distTag(platform: Platform): string {
  // The web docs follow the docs version. Other platforms version on their
  // own and read the newest of `latest` and `next`: native ships its betas on
  // `next`, which `npm i <package>@next` installs today.
  return platform.id === "web" ? (currentVersion.npmTag ?? "latest") : NEWEST;
}

/** Semver order, prereleases before their release (0.2.0-beta.3 < 0.2.0). */
export function compareVersions(a: string, b: string): number {
  const split = (v: string) => {
    const [core, pre] = v.split("-", 2) as [string, string | undefined];
    return { nums: core.split(".").map(Number), pre };
  };
  const x = split(a);
  const y = split(b);
  for (let i = 0; i < 3; i++) {
    const d = (x.nums[i] ?? 0) - (y.nums[i] ?? 0);
    if (d) return d;
  }
  if (x.pre === y.pre) return 0;
  if (x.pre === undefined) return 1;
  if (y.pre === undefined) return -1;
  return x.pre.localeCompare(y.pre, "en", { numeric: true });
}

function taggedVersion(tags: Record<string, string> | undefined, tag: string): string | undefined {
  if (tag !== NEWEST) return tags?.[tag];
  const found = [tags?.latest, tags?.next].filter((v): v is string => Boolean(v));
  return found.sort(compareVersions).at(-1);
}

/**
 * The packages a platform's pages document. Web pages cover core and the
 * packages released with it: the effects live in fx, and StylePanel,
 * MascotPanel, Banner and the page sections in blocks.
 */
function packagesOf(platform: Platform): string[] {
  return platform.id === "web"
    ? [platform.packageName, "@once-ui-system/fx", "@once-ui-system/blocks"]
    : [platform.packageName];
}

function lookupPackage(name: string, tag: string): Promise<Lookup> {
  const key = `${name}@${tag}`;
  const cached = lookups.get(key);
  if (cached && Date.now() - cached.at < LOOKUP_TTL_MS) return cached.pending;
  const pending = readPublished(name, tag).catch((error) => {
    console.warn(`Could not read ${key} from npm; no page is marked unreleased.`, error);
    lookups.delete(key);
    return null;
  });
  lookups.set(key, { at: Date.now(), pending });
  return pending;
}

/**
 * Every name the platform's packages export. The platform's own package
 * decides "unpublished"; a companion package that cannot be read or is not
 * published only adds nothing.
 */
async function lookup(platform: Platform): Promise<Lookup> {
  const tag = distTag(platform);
  const [main, ...companions] = await Promise.all(
    packagesOf(platform).map((name) => lookupPackage(name, tag)),
  );
  if (main === null || main === "unpublished") return main;
  const exports = new Set(main.exports);
  for (const companion of companions) {
    if (companion === null) return null;
    if (companion === "unpublished") continue;
    for (const name of companion.exports) exports.add(name);
  }
  return { version: main.version, exports };
}

async function readPublished(name: string, tag: string): Promise<Lookup> {
  const registry = `https://registry.npmjs.org/${name.replace("/", "%2f")}`;
  const meta = await fetch(registry, {
    headers: { accept: "application/vnd.npm.install-v1+json" },
    next: { revalidate: REGISTRY_REVALIDATE_SECONDS },
  });
  if (meta.status === 404) return "unpublished";
  if (!meta.ok) throw new Error(`registry answered ${meta.status}`);

  const doc = (await meta.json()) as {
    "dist-tags"?: Record<string, string>;
    versions?: Record<string, { dist?: { tarball?: string } }>;
  };
  const version = taggedVersion(doc["dist-tags"], tag);
  if (!version) return "unpublished";
  const tarball = doc.versions?.[version]?.dist?.tarball;
  if (!tarball) throw new Error(`no tarball for ${version}`);

  // A version's tarball never changes, so it is cached for good.
  const pack = await fetch(tarball, { cache: "force-cache" });
  if (!pack.ok) throw new Error(`tarball answered ${pack.status}`);
  const files = untar(gunzipSync(Buffer.from(await pack.arrayBuffer())));

  return { version, exports: exportedNames(files) };
}

/** The files of a tarball, by path inside `package/`. */
function untar(tar: Buffer): Map<string, string> {
  const files = new Map<string, string>();
  let offset = 0;
  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512);
    if (header[0] === 0) break;
    const field = (start: number, length: number) =>
      header.toString("utf8", start, start + length).split("\0")[0];
    const name = [field(345, 155), field(0, 100)].filter(Boolean).join("/");
    const size = Number.parseInt(field(124, 12).trim() || "0", 8);
    const type = field(156, 1);
    offset += 512;
    if ((type === "0" || type === "") && /\.(d\.ts|json)$/.test(name)) {
      files.set(name.replace(/^package\//, ""), tar.toString("utf8", offset, offset + size));
    }
    offset += Math.ceil(size / 512) * 512;
  }
  return files;
}

/** Every name the package's entry points export, following `export *`. */
function exportedNames(files: Map<string, string>): Set<string> {
  const pkg = JSON.parse(files.get("package.json") ?? "{}") as {
    types?: string;
    exports?: Record<string, unknown>;
  };
  const entries = new Set<string>();
  if (pkg.types) entries.add(pkg.types);
  for (const target of Object.values(pkg.exports ?? {})) {
    const types =
      typeof target === "object" && target ? (target as { types?: unknown }).types : undefined;
    if (typeof types === "string" && !types.includes("*")) entries.add(types);
  }

  const names = new Set<string>();
  const seen = new Set<string>();
  const resolve = (from: string, spec: string) => {
    const base = path.posix.join(path.posix.dirname(from), spec.replace(/\.js$/, ""));
    return [`${base}.d.ts`, `${base}/index.d.ts`].find((file) => files.has(file));
  };
  const walk = (file: string | undefined) => {
    if (!file || seen.has(file)) return;
    seen.add(file);
    const source = files.get(file);
    if (!source) return;
    for (const m of source.matchAll(/export\s+\*\s+from\s+["']([^"']+)["']/g))
      walk(resolve(file, m[1]));
    for (const m of source.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
      for (const part of m[1].split(",")) {
        const name = part
          .trim()
          .replace(/^type\s+/, "")
          .split(/\s+as\s+/)
          .pop()
          ?.trim();
        if (name) names.add(name);
      }
    }
    for (const m of source.matchAll(
      /export\s+(?:declare\s+)?(?:function|const|class|let|var|type|interface|enum)\s+(\w+)/g,
    )) {
      names.add(m[1]);
    }
  };
  for (const entry of entries) walk(path.posix.normalize(entry));
  return names;
}

export interface ReleasablePage {
  slug: string;
  title: string;
  /** Frontmatter `export`: the name the page documents when not its title, or `false` for a guide. */
  exportName?: string | false;
}

/** Whether the page documents something a reader cannot install yet. */
export async function availabilityOf(page: ReleasablePage): Promise<Availability | undefined> {
  const platform = platformOfSlug(page.slug);
  const published = await lookup(platform);
  if (published === null) return undefined;
  // Before a package's first release, every page of its platform is ahead of it.
  if (published === "unpublished") return "unreleased";

  const segments = page.slug.split("/").slice(platform.root ? 1 : 0);
  if (segments.length < 2 || !API_SECTIONS.has(segments[0])) return undefined;

  // `export: false` opts a guide out; a title that is not an identifier
  // ("Components overview") names no export, so it is a guide too.
  if (page.exportName === false) return undefined;
  const name = page.exportName ?? page.title;
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) return undefined;
  return published.exports.has(name) ? undefined : "unreleased";
}

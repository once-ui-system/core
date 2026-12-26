import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A published file may only import packages an install brings along: the
 * package's own `dependencies` and `peerDependencies`. A devDependency resolves
 * in this repo and nowhere else, so only a clean install would notice.
 */
const packages = resolve(__dirname, "../../..");
const IMPORT =
  /^(?:import|export)\b[^;"'`]*?\bfrom\s+["']([^"']+)["']|^import\s+["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/gm;

const TEST_FOLDERS = ["__tests__", "test"];

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return TEST_FOLDERS.includes(entry.name) ? [] : sources(path);
    return /(?<!\.test)\.tsx?$/.test(entry.name) ? [path] : [];
  });

const packageOf = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

describe("source files import only declared packages", () => {
  for (const name of ["core", "blocks", "fx"]) {
    it(name, () => {
      const manifest = JSON.parse(readFileSync(join(packages, name, "package.json"), "utf8"));
      const declared = new Set([
        manifest.name,
        ...Object.keys(manifest.dependencies ?? {}),
        ...Object.keys(manifest.peerDependencies ?? {}),
      ]);
      const seen = new Set<string>();
      const undeclared: string[] = [];
      for (const file of sources(join(packages, name, "src"))) {
        const code = readFileSync(file, "utf8").replace(/^\s*\*.*$/gm, "");
        for (const match of code.matchAll(IMPORT)) {
          const specifier = match[1] ?? match[2] ?? match[3];
          if (specifier.startsWith(".") || specifier.startsWith("node:")) continue;
          const pkg = packageOf(specifier);
          seen.add(pkg);
          if (!declared.has(pkg)) undeclared.push(`${file.slice(packages.length + 1)}: ${pkg}`);
        }
      }
      expect(seen).toContain("react");
      expect(undeclared).toEqual([]);
    });
  }
});

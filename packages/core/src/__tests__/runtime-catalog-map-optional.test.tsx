import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { catalogViews } from "../modules/catalog/views.js";
import { AppProviders } from "../test/appProviders.js";

const srcDir = path.resolve(__dirname, "..");

/** Every relative module a file imports, statically or with import(), resolved to a source path. */
function imports(file: string): { local: string[]; bare: string[] } {
  const text = readFileSync(file, "utf8");
  const local: string[] = [];
  const bare: string[] = [];
  for (const m of text.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
    const spec = m[1];
    if (spec.startsWith(".")) {
      const base = path.resolve(path.dirname(file), spec.replace(/\.js$/, ""));
      for (const ext of [".tsx", ".ts", "/index.ts", "/index.tsx"]) {
        try {
          readFileSync(base + ext);
          local.push(base + ext);
          break;
        } catch {}
      }
    } else bare.push(spec);
  }
  return { local, bare };
}

function reaches(entry: string, pkg: string): string[] {
  const seen = new Set<string>();
  const hits: string[] = [];
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const { local, bare } = imports(file);
    if (bare.some((b) => b === pkg || b.startsWith(`${pkg}/`)))
      hits.push(path.relative(srcDir, file));
    local.forEach(walk);
  };
  walk(entry);
  return hits;
}

describe("runtime catalog without maplibre-gl", () => {
  it.each(["index.ts", "react.tsx", "json-render.tsx", "a2ui.tsx"])(
    "catalog/%s never imports maplibre-gl, lazily or not",
    (entry) => {
      // A bundler resolves lazy imports at build time, so an optional peer
      // reached from here breaks every app that doesn't install it.
      expect(reaches(path.join(srcDir, "modules/catalog", entry), "maplibre-gl")).toEqual([]);
    },
  );

  it("catalog/map is the entry that brings the map in", () => {
    expect(reaches(path.join(srcDir, "modules/catalog/map.tsx"), "maplibre-gl")).not.toEqual([]);
  });

  it("a Map placed before registerCatalogMap() says how to add it", () => {
    const MapEntry = catalogViews.Map;
    const { getByText } = render(
      <AppProviders>
        {MapEntry({ props: {}, children: null, emit: () => {} } as never)}
      </AppProviders>,
    );
    expect(getByText("Map is not available")).toBeTruthy();
  });
});

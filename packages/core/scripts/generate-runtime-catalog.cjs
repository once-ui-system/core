#!/usr/bin/env node
/**
 * Derives the runtime component catalog (`@once-ui-system/core/catalog`) from
 * the harness spec.
 *
 *   node scripts/generate-runtime-catalog.cjs          write the catalog
 *   node scripts/generate-runtime-catalog.cjs --check  fail when it is stale
 *
 * Reads `ai/tooling/spec.json` (prop types, enums, defaults, required flags),
 * `ai/tooling/catalog.json` (each component's purpose) and
 * `scripts/runtime-catalog.config.cjs` (which components and props, and what
 * the spec cannot say), and writes `src/modules/catalog/catalog.generated.ts`:
 * one JSON Schema per component, the shared `$defs`, the icon names and the
 * quality rules. Both protocol adapters (A2UI and json-render) are built from
 * that one description.
 *
 * Only data reaches the catalog. A prop whose spec type is a function, an
 * element, CSS or anything else that is not JSON fails the run unless the
 * config gives it a schema; inside a union such members are dropped, so
 * `Colors | ColorAlpha | (() => void)` keeps its colours.
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const SPEC = path.join(ROOT, "ai/tooling/spec.json");
const CATALOG = path.join(ROOT, "ai/tooling/catalog.json");
const OUT = path.join(ROOT, "src/modules/catalog/catalog.generated.ts");

const config = require("./runtime-catalog.config.cjs");

class Unsupported extends Error {}

/** Splits `a | b | "c|d"` at top-level separators. */
function splitTop(source, separator) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let current = "";
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      current += ch;
      if (ch === quote && source[i - 1] !== "\\") quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      current += ch;
      continue;
    }
    if ("([{<".includes(ch)) depth++;
    if (")]}>".includes(ch) && source[i - 1] !== "=") depth--;
    if (depth === 0 && source.startsWith(separator, i)) {
      parts.push(current.trim());
      current = "";
      i += separator.length - 1;
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const isWrapped = (s, open, close) => {
  if (!s.startsWith(open) || !s.endsWith(close)) return false;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === open) depth++;
    if (s[i] === close) depth--;
    if (depth === 0 && i < s.length - 1) return false;
  }
  return true;
};

/** Merges union members: string literals into one enum, the rest as anyOf. */
function union(members) {
  const literals = [];
  const numbers = [];
  const rest = [];
  for (const m of members) {
    if (m.type === "string" && m.enum && !m.pattern) literals.push(...m.enum);
    else if (m.type === "number" && m.enum) numbers.push(...m.enum);
    else rest.push(m);
  }
  const out = [];
  if (literals.length) out.push({ type: "string", enum: [...new Set(literals)] });
  if (numbers.length) out.push({ type: "number", enum: [...new Set(numbers)] });
  for (const m of rest) {
    if (!out.some((o) => JSON.stringify(o) === JSON.stringify(m))) out.push(m);
  }
  // A plain `string` absorbs the string enums beside it, as TypeScript does.
  const pruned = out.some((o) => o.type === "string" && !o.enum && !o.pattern)
    ? out.filter((o) => !(o.type === "string" && (o.enum || o.pattern)))
    : out;
  return pruned.length === 1 ? pruned[0] : { anyOf: pruned };
}

function createResolver(spec) {
  const types = spec.types;
  const overrides = config.typeOverrides(types);
  const defs = config.defs(types);
  const refs = new Set([...Object.keys(defs), "IconName"]);
  /** Spec types moved into $defs as they are met. */
  const shared = {};

  /** `{ type: "@Name" }` from the config: a shared def, or a spec type inlined. */
  function at(schema) {
    if (schema === null || typeof schema !== "object") return schema;
    if (Array.isArray(schema)) return schema.map(at);
    if (typeof schema.type === "string" && schema.type.startsWith("@")) {
      const name = schema.type.slice(1);
      const { type: _type, ...rest } = schema;
      const base = refs.has(name) ? { $ref: `#/$defs/${name}` } : resolve(name);
      return { ...base, ...at(rest) };
    }
    const out = {};
    for (const [k, v] of Object.entries(schema)) out[k] = at(v);
    return out;
  }

  function resolve(expr) {
    let s = expr.trim();
    if (s.startsWith("readonly ")) s = s.slice(9).trim();
    if (overrides[s]) return at(overrides[s]);
    if (isWrapped(s, "(", ")")) return resolve(s.slice(1, -1));
    const members = splitTop(s, "|");
    if (members.length > 1) {
      const ok = [];
      for (const m of members) {
        try {
          ok.push(resolve(m));
        } catch (error) {
          if (!(error instanceof Unsupported)) throw error;
        }
      }
      if (!ok.length) throw new Unsupported(expr);
      return union(ok);
    }
    if (s.endsWith("[]")) return { type: "array", items: resolve(s.slice(0, -2)) };
    if (/^"[^"]*"$/.test(s)) return { type: "string", enum: [s.slice(1, -1)] };
    if (/^-?\d+(\.\d+)?$/.test(s)) return { type: "number", enum: [Number(s)] };
    if (s === "string") return { type: "string" };
    if (s === "number") return { type: "number" };
    if (s === "boolean" || s === "true" || s === "false") return { type: "boolean" };
    if (isWrapped(s, "{", "}")) return shape(Object.fromEntries(fields(s.slice(1, -1))));
    if (refs.has(s)) return { $ref: `#/$defs/${s}` };
    const generic = /^([A-Za-z_][\w.]*)<.*>$/.exec(s);
    if (generic && types[generic[1]]) return resolve(generic[1]);
    if (Object.hasOwn(types, s)) {
      const t = types[s];
      // A long list of literals is shared: one entry in $defs, a $ref per use.
      if (Array.isArray(t) && t.length > SHARE_OVER && t.every((v) => /^[\w-]+$/.test(v))) {
        if (!shared[s]) shared[s] = union(t.map((v) => ({ type: "string", enum: [v] })));
        return { $ref: `#/$defs/${s}` };
      }
      if (Array.isArray(t)) {
        return union(
          t.map((v) =>
            /^[\w-]+$/.test(v) && !types[v] ? { type: "string", enum: [v] } : resolve(v),
          ),
        );
      }
      if (t && typeof t === "object") return shape(t);
      if (typeof t === "string") return resolve(t);
    }
    throw new Unsupported(expr);
  }

  /** `a?: T; b: U` → [[name, typeString], …] with `!` marking required. */
  function fields(body) {
    return splitTop(body, ";")
      .filter(Boolean)
      .map((field) => {
        const i = field.indexOf(":");
        const name = field.slice(0, i).trim();
        const type = field.slice(i + 1).trim();
        return name.endsWith("?") ? [name.slice(0, -1), type] : [name, `!${type}`];
      });
  }

  /** A spec shape: keeps its data fields, drops functions and the like. */
  function shape(obj) {
    const properties = {};
    const required = [];
    for (const [name, raw] of Object.entries(obj)) {
      if (name.startsWith("[")) continue;
      const { type, isRequired } = parseProp(raw);
      try {
        properties[name] = resolve(type);
        if (isRequired) required.push(name);
      } catch (error) {
        if (!(error instanceof Unsupported)) throw error;
        if (isRequired) throw error;
      }
    }
    const out = { type: "object", properties, additionalProperties: false };
    if (required.length) out.required = required;
    return out;
  }

  return { resolve, at, shared, defs };
}

/** Enums longer than this become a shared $def. */
const SHARE_OVER = 12;

/** `!type = default` → parts. */
function parseProp(raw) {
  let s = raw.trim();
  const isRequired = s.startsWith("!");
  if (isRequired) s = s.slice(1);
  let defaultValue;
  const parts = splitTop(s, " = ");
  if (parts.length > 1) {
    s = parts[0];
    const d = parts.slice(1).join(" = ").trim();
    if (d === "true" || d === "false") defaultValue = d === "true";
    else if (/^-?\d+(\.\d+)?$/.test(d)) defaultValue = Number(d);
    else if (/^"[^"]*"$/.test(d)) defaultValue = d.slice(1, -1);
    else if (/^[\w-]+$/.test(d)) defaultValue = d;
  }
  return { type: s, isRequired, defaultValue };
}

/** Every prop a component accepts: its own, then what it extends, then mixins. */
function propLookup(spec, name, seen = new Set()) {
  if (seen.has(name)) return {};
  seen.add(name);
  const entry = spec.components[name];
  if (!entry) throw new Error(`runtime catalog: ${name} is not in the spec`);
  const out = {};
  for (const mixin of entry.mixins ?? []) Object.assign(out, spec.mixins[mixin]);
  for (const parent of entry.extends ?? []) Object.assign(out, propLookup(spec, parent, seen));
  Object.assign(out, entry.props ?? {});
  return out;
}

/** Fits a default to its schema; one that does not fit is left out. */
function fitDefault(schema, value) {
  if (value === undefined) return undefined;
  if (schema.enum) {
    if (schema.enum.includes(value)) return value;
    if (schema.enum.includes(String(value))) return String(value);
    return undefined;
  }
  if (schema.type === "boolean" && typeof value === "boolean") return value;
  if (schema.type === "number" && typeof value === "number") return value;
  if (schema.type === "string" && typeof value === "string" && !schema.pattern) return value;
  return undefined;
}

function build() {
  const spec = JSON.parse(fs.readFileSync(SPEC, "utf8"));
  const purposes = JSON.parse(fs.readFileSync(CATALOG, "utf8")).components;
  const { resolve, at, shared, defs } = createResolver(spec);
  const problems = [];
  const components = {};

  for (const [name, def] of Object.entries(config.components)) {
    const lookup = def.virtual ? {} : propLookup(spec, name);
    const properties = {};
    const required = new Set(def.required ?? []);
    const propList = Array.isArray(def.props) ? def.props : Object.keys(def.props);
    const overrides = { ...(Array.isArray(def.props) ? {} : def.props), ...(def.propTypes ?? {}) };
    const names = [...propList, ...(def.extra ?? [])];

    const addProp = (prop) => {
      if (overrides[prop]) {
        properties[prop] = at(overrides[prop]);
        if (lookup[prop]?.startsWith("!") && !(def.optional ?? []).includes(prop))
          required.add(prop);
        return;
      }
      const raw = lookup[prop];
      if (raw === undefined) {
        problems.push(`${name}.${prop}: not in the spec; give it a schema in propTypes`);
        return;
      }
      const parsed = parseProp(raw);
      try {
        const schema = config.urlProps.includes(prop)
          ? { $ref: "#/$defs/Url" }
          : resolve(parsed.type);
        const fitted = fitDefault(schema, parsed.defaultValue);
        properties[prop] = fitted === undefined ? schema : { ...schema, default: fitted };
        if (parsed.isRequired && !(def.optional ?? []).includes(prop)) required.add(prop);
      } catch (error) {
        if (!(error instanceof Unsupported)) throw error;
        problems.push(`${name}.${prop}: "${raw}" is not data; leave it out or give it a schema`);
      }
    };

    for (const prop of names) {
      if (typeof prop === "object" && prop.breakpoint) {
        const sub = {};
        for (const key of prop.breakpoint) {
          const raw = lookup[key] ?? (key === "direction" ? '"row" | "column"' : undefined);
          if (raw === undefined) {
            problems.push(`${name} breakpoint ${key}: not in the spec`);
            continue;
          }
          try {
            sub[key] = resolve(parseProp(raw).type);
          } catch (error) {
            if (!(error instanceof Unsupported)) throw error;
            problems.push(`${name} breakpoint ${key}: "${raw}" is not data`);
          }
        }
        for (const bp of def.breakpoints ?? ["s"]) {
          properties[bp] = {
            type: "object",
            properties: sub,
            additionalProperties: false,
            description:
              bp === "s" ? "Overrides on phones" : `Overrides at breakpoint ${bp} and below`,
          };
        }
        continue;
      }
      addProp(prop);
    }
    if (def.text) {
      properties[def.text] = { type: "string", maxLength: 10000, description: "The text shown" };
      required.add(def.text);
    }
    for (const r of required) {
      if (!properties[r]) problems.push(`${name}: required prop ${r} is not in its props`);
    }

    const purpose = def.purpose ?? purposes[name]?.purpose;
    if (!purpose) problems.push(`${name}: no purpose in catalog.json and none in the config`);
    const component = {
      description: def.hint ? `${purpose}. ${def.hint}` : purpose,
      group: def.group ?? spec.components[name]?.group ?? "components",
    };
    const importFrom = def.importFrom ?? spec.components[name]?.importFrom;
    if (importFrom) component.importFrom = importFrom;
    component.props = { type: "object", properties, additionalProperties: false };
    if (required.size) component.props.required = [...required];
    if (def.text) component.text = def.text;
    component.children = def.children ?? "none";
    if (def.childTypes) component.childTypes = def.childTypes;
    if (def.parents) component.parents = def.parents;
    component.events = def.events ?? [];
    if (def.bind) component.bind = def.bind;
    component.example = def.example;
    components[name] = component;
  }

  if (problems.length) {
    throw new Error(`runtime catalog:\n  ${problems.join("\n  ")}`);
  }

  const $defs = {};
  for (const [name, schema] of Object.entries(defs)) $defs[name] = at(schema);
  for (const name of Object.keys(shared).sort()) $defs[name] = shared[name];
  $defs.IconName = {
    type: "string",
    enum: spec.iconNames,
    description: "An icon from the catalog's icon set",
  };

  return {
    name: "once-ui",
    version: spec.version,
    $defs,
    components,
    rules: config.rules,
  };
}

function render(catalog) {
  return `// Generated by scripts/generate-runtime-catalog.cjs from ai/tooling/spec.json,
// ai/tooling/catalog.json and scripts/runtime-catalog.config.cjs. Do not edit.
import type { RuntimeCatalog } from "./types.js";

export const RUNTIME_CATALOG: RuntimeCatalog = ${JSON.stringify(catalog, null, 2)};
`;
}

function main() {
  const out = render(build());
  if (process.argv.includes("--check")) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    // Formatting is Biome's; compare the data.
    const strip = (s) =>
      s
        .replace(/\s+/g, "")
        .replace(/,([}\]])/g, "$1")
        .replace(/"([\w$]+)":/g, "$1:");
    if (strip(current) !== strip(out)) {
      console.error(
        "src/modules/catalog/catalog.generated.ts is stale: run `pnpm generate-runtime-catalog`",
      );
      process.exit(1);
    }
    console.log("runtime catalog is up to date");
    return;
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, out);
  console.log(
    `runtime catalog: ${Object.keys(build().components).length} components → ${path.relative(ROOT, OUT)}`,
  );
}

if (require.main === module) main();

module.exports = { build, render, splitTop, parseProp };

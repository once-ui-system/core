import { RUNTIME_CATALOG } from "./catalog.generated.js";
import type { JsonSchema, RuntimeCatalog } from "./types.js";

/** A schema in a few words, for a prompt: `"s" | "m"`, `string`, `Row[]`. */
export function describeSchema(schema: JsonSchema, depth = 0): string {
  if (schema.$ref) return schema.$ref.replace("#/$defs/", "");
  if (schema.anyOf) return schema.anyOf.map((s) => describeSchema(s, depth)).join(" | ");
  if (schema.enum) {
    const values = schema.enum.map((v) => JSON.stringify(v));
    return values.length > 10 ? `${values.slice(0, 10).join(" | ")} | …` : values.join(" | ");
  }
  if (schema.type === "array")
    return `${schema.items ? describeSchema(schema.items, depth + 1) : "any"}[]`;
  if (schema.type === "object" && schema.properties && depth < 2) {
    const required = new Set(schema.required ?? []);
    const fields = Object.entries(schema.properties).map(
      ([key, s]) => `${key}${required.has(key) ? "" : "?"}: ${describeSchema(s, depth + 1)}`,
    );
    return `{ ${fields.join("; ")} }`;
  }
  if (schema.pattern) return "string";
  return schema.type ?? "any";
}

export interface CatalogPromptOptions {
  /** Only these components. */
  components?: readonly string[];
  /** Rules of your own, after the catalog's. */
  rules?: readonly string[];
}

/**
 * The catalog as text for a system prompt, protocol-neutral: each component
 * with its purpose, props, events and where it may sit, then the quality
 * rules. The A2UI and json-render adapters each have their own, which wrap
 * this description in their protocol's format.
 */
export function catalogPrompt(
  options: CatalogPromptOptions = {},
  catalog: RuntimeCatalog = RUNTIME_CATALOG,
): string {
  const names = options.components ?? Object.keys(catalog.components);
  const lines: string[] = [`# Once UI components (${catalog.name} ${catalog.version})`, ""];
  for (const name of names) {
    const c = catalog.components[name];
    if (!c) continue;
    const required = new Set(c.props.required ?? []);
    const props = Object.entries(c.props.properties)
      .map(([key, s]) => `${key}${required.has(key) ? "" : "?"}: ${describeSchema(s)}`)
      .join("; ");
    const extras = [
      c.children === "many" ? `children: ${c.childTypes ? c.childTypes.join(" | ") : "any"}` : "",
      c.parents ? `only inside ${c.parents.join(" or ")}` : "",
      c.events.length ? `events: ${c.events.join(", ")}` : "",
      c.bind ? `binds ${c.bind}` : "",
    ].filter(Boolean);
    lines.push(`- ${name}: ${c.description}`, `  props: ${props || "none"}`);
    if (extras.length) lines.push(`  ${extras.join(" · ")}`);
  }
  const defs = Object.entries(catalog.$defs)
    .filter(([name]) => name !== "IconName")
    .map(([name, s]) => `- ${name}: ${s.description ?? describeSchema(s)}`);
  lines.push("", "## Types", ...defs);
  lines.push("", "## Icons", (catalog.$defs.IconName?.enum ?? []).join(", "));
  lines.push("", "## Rules", ...[...catalog.rules, ...(options.rules ?? [])].map((r) => `- ${r}`));
  return lines.join("\n");
}

import { RUNTIME_CATALOG } from "./catalog.generated.js";
import type { JsonSchema, PropIssue, RuntimeCatalog } from "./types.js";

const INVALID = Symbol("invalid");
type Checked = unknown | typeof INVALID;

const patterns = new Map<string, RegExp>();
const regex = (source: string) => {
  let re = patterns.get(source);
  if (!re) {
    re = new RegExp(source);
    patterns.set(source, re);
  }
  return re;
};

const SAFE_SCHEMES = new Set(["http:", "https:", "mailto:", "tel:"]);

/**
 * Whether a URL an agent sent may become an `href` or `src`: http(s), mailto
 * and tel, a path, a query or a fragment. `javascript:`, `data:`, `vbscript:`,
 * protocol-relative `//host` and anything with control characters are refused.
 */
export function isSafeUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const url = value.trim();
  if (!url || url.length > 2048) return false;
  // biome-ignore lint/suspicious/noControlCharactersInRegex: refusing them is the point
  if (/[\u0000-\u001f\u007f]/.test(url)) return false;
  if (url.startsWith("//") || url.startsWith("\\")) return false;
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(url);
  if (!scheme) return true;
  return SAFE_SCHEMES.has(`${scheme[1].toLowerCase()}:`);
}

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

/** Keys that must never be copied from agent data onto anything. */
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Checks a value against a catalog schema and returns a clean copy: unknown
 * keys dropped, numbers that name a string enum member (`3` for `"3"`)
 * coerced, invalid list items dropped. Anything that is not JSON data (a
 * function, a class instance, a symbol) never matches.
 */
export function checkValue(
  schema: JsonSchema,
  value: unknown,
  path: string,
  issues: PropIssue[],
  catalog: RuntimeCatalog = RUNTIME_CATALOG,
): Checked {
  if (schema.$ref) {
    const name = schema.$ref.replace("#/$defs/", "");
    const target = catalog.$defs[name];
    if (!target) {
      issues.push({ path, message: `unknown schema ${schema.$ref}` });
      return INVALID;
    }
    return checkValue(target, value, path, issues, catalog);
  }
  if (schema.anyOf) {
    for (const option of schema.anyOf) {
      const result = checkValue(option, value, path, [], catalog);
      if (result !== INVALID) return result;
    }
    issues.push({ path, message: "does not match any allowed form" });
    return INVALID;
  }
  if (schema.enum) {
    if (schema.enum.includes(value as string | number)) return value;
    if (typeof value === "number" && schema.enum.includes(String(value))) return String(value);
    if (typeof value === "string" && value.trim() !== "" && schema.enum.includes(Number(value))) {
      return Number(value);
    }
    issues.push({
      path,
      message: `must be one of: ${schema.enum.slice(0, 12).join(", ")}${schema.enum.length > 12 ? "…" : ""}`,
    });
    return INVALID;
  }
  switch (schema.type) {
    case "string": {
      if (typeof value !== "string") break;
      if (schema.maxLength !== undefined && value.length > schema.maxLength) {
        issues.push({ path, message: `is longer than ${schema.maxLength} characters` });
        return INVALID;
      }
      if (schema.pattern && !regex(schema.pattern).test(value)) {
        issues.push({ path, message: `does not match ${schema.pattern}` });
        return INVALID;
      }
      if (schema.format === "uri-reference" && !isSafeUrl(value)) {
        issues.push({ path, message: "is not an allowed URL" });
        return INVALID;
      }
      return value;
    }
    case "number":
    case "integer": {
      if (typeof value !== "number" || !Number.isFinite(value)) break;
      if (schema.type === "integer" && !Number.isInteger(value)) break;
      if (schema.minimum !== undefined && value < schema.minimum) {
        issues.push({ path, message: `is below ${schema.minimum}` });
        return INVALID;
      }
      if (schema.maximum !== undefined && value > schema.maximum) {
        issues.push({ path, message: `is above ${schema.maximum}` });
        return INVALID;
      }
      return value;
    }
    case "boolean":
      if (typeof value === "boolean") return value;
      break;
    case "array": {
      if (!Array.isArray(value)) break;
      if (schema.maxItems !== undefined && value.length > schema.maxItems) {
        issues.push({ path, message: `has more than ${schema.maxItems} items` });
        return INVALID;
      }
      const out: unknown[] = [];
      value.forEach((item, index) => {
        const checked = schema.items
          ? checkValue(schema.items, item, `${path}[${index}]`, issues, catalog)
          : item;
        if (checked !== INVALID) out.push(checked);
      });
      if (schema.minItems !== undefined && out.length < schema.minItems) {
        issues.push({ path, message: `needs at least ${schema.minItems} items` });
        return INVALID;
      }
      return out;
    }
    case "object": {
      if (!isPlainObject(value)) break;
      const out: Record<string, unknown> = {};
      const properties = schema.properties ?? {};
      for (const [key, item] of Object.entries(value)) {
        if (FORBIDDEN_KEYS.has(key) || item === undefined || item === null) continue;
        const propSchema = Object.hasOwn(properties, key)
          ? properties[key]
          : typeof schema.additionalProperties === "object"
            ? schema.additionalProperties
            : undefined;
        if (!propSchema) {
          issues.push({ path: path ? `${path}.${key}` : key, message: "is not an allowed prop" });
          continue;
        }
        const checked = checkValue(
          propSchema,
          item,
          path ? `${path}.${key}` : key,
          issues,
          catalog,
        );
        if (checked !== INVALID) out[key] = checked;
      }
      for (const key of schema.required ?? []) {
        if (!Object.hasOwn(out, key)) {
          issues.push({ path: path ? `${path}.${key}` : key, message: "is required" });
          return INVALID;
        }
      }
      return out;
    }
  }
  issues.push({
    path,
    message: `must be ${schema.type === "integer" ? "a whole number" : `a ${schema.type}`}`,
  });
  return INVALID;
}

export interface SanitizedProps {
  /** The props that passed, safe to hand to the component. */
  props: Record<string, unknown>;
  /** Everything that was dropped, and why. */
  issues: PropIssue[];
  /** False when a required prop is missing or invalid: the component should not render. */
  ok: boolean;
}

/**
 * The props of one placed component, checked against its schema: unknown
 * props, functions, unsafe URLs and values outside an enum are dropped, so
 * nothing an agent sends reaches a component except data the catalog allows.
 */
export function sanitizeProps(
  type: string,
  props: unknown,
  catalog: RuntimeCatalog = RUNTIME_CATALOG,
): SanitizedProps {
  const component = Object.hasOwn(catalog.components, type) ? catalog.components[type] : undefined;
  if (!component) {
    return {
      props: {},
      issues: [{ path: type, message: "is not a component in the catalog" }],
      ok: false,
    };
  }
  const issues: PropIssue[] = [];
  const input = isPlainObject(props) ? props : {};
  const { required: _required, ...optionalShape } = component.props;
  const cleaned = checkValue(optionalShape, input, "", issues, catalog) as Record<string, unknown>;
  const missing = (component.props.required ?? []).filter((key) => !Object.hasOwn(cleaned, key));
  for (const key of missing) issues.push({ path: key, message: "is required" });
  return { props: cleaned, issues, ok: missing.length === 0 };
}

/** Whether `type` is a component in the catalog. */
export function isCatalogComponent(
  type: unknown,
  catalog: RuntimeCatalog = RUNTIME_CATALOG,
): type is string {
  return typeof type === "string" && Object.hasOwn(catalog.components, type);
}

/** Whether `child` may sit inside `parent`, by both components' rules. */
export function isAllowedChild(
  parent: string,
  child: string,
  catalog: RuntimeCatalog = RUNTIME_CATALOG,
): boolean {
  const p = catalog.components[parent];
  const c = catalog.components[child];
  if (!p || !c || p.children !== "many") return false;
  if (p.childTypes && !p.childTypes.includes(child)) return false;
  if (c.parents && !c.parents.includes(parent)) return false;
  return true;
}

"use client";

import { defineCatalog } from "@json-render/core";
import { type BaseComponentProps, defineRegistry, useBoundProp } from "@json-render/react";
import { schema } from "@json-render/react/schema";
import type { ReactNode } from "react";
import { z } from "zod";
import { RUNTIME_CATALOG } from "./catalog.generated.js";
import { CatalogElement, type CatalogIssue } from "./react.js";
import { isAllowedChild, isCatalogComponent, isSafeUrl, sanitizeProps } from "./schema.js";
import type { CatalogExample, JsonSchema, RuntimeCatalog } from "./types.js";

/**
 * `@once-ui-system/core/catalog/json-render`: Once UI for Vercel's
 * json-render (`@json-render/core` and `@json-render/react`, optional peers).
 *
 * Same shape as `@json-render/shadcn`: `onceComponentDefinitions` (Zod props,
 * descriptions, slots, events, examples) for `defineCatalog`, and
 * `onceComponents` (React renderers) for `defineRegistry`. Or take the
 * assembled `onceCatalog` and `onceRegistry`.
 */

const zodCache = new WeakMap<JsonSchema, z.ZodType>();

/** A catalog schema as Zod, for json-render's `defineCatalog`. */
export function toZod(json: JsonSchema, catalog: RuntimeCatalog = RUNTIME_CATALOG): z.ZodType {
  const cached = zodCache.get(json);
  if (cached) return cached;
  const out = buildZod(json, catalog);
  zodCache.set(json, out);
  return out;
}

function buildZod(json: JsonSchema, catalog: RuntimeCatalog): z.ZodType {
  if (json.$ref) {
    const target = catalog.$defs[json.$ref.replace("#/$defs/", "")];
    if (!target) throw new Error(`catalog: unknown schema ${json.$ref}`);
    return toZod(target, catalog);
  }
  let out: z.ZodType;
  if (json.anyOf) {
    const options = json.anyOf.map((s) => toZod(s, catalog));
    out =
      options.length === 1
        ? options[0]
        : z.union(options as [z.ZodType, z.ZodType, ...z.ZodType[]]);
  } else if (json.enum) {
    const values = json.enum;
    out = values.every((v) => typeof v === "string")
      ? z.enum(values as [string, ...string[]])
      : z.union(
          values.map((v) => z.literal(v)) as unknown as [z.ZodType, z.ZodType, ...z.ZodType[]],
        );
  } else {
    switch (json.type) {
      case "string": {
        let s = z.string();
        if (json.maxLength !== undefined) s = s.max(json.maxLength);
        if (json.pattern) s = s.regex(new RegExp(json.pattern));
        out = json.format === "uri-reference" ? s.refine(isSafeUrl, "not an allowed URL") : s;
        break;
      }
      case "number":
      case "integer": {
        let n = json.type === "integer" ? z.number().int() : z.number();
        if (json.minimum !== undefined) n = n.min(json.minimum);
        if (json.maximum !== undefined) n = n.max(json.maximum);
        out = n;
        break;
      }
      case "boolean":
        out = z.boolean();
        break;
      case "array": {
        let a = z.array(json.items ? toZod(json.items, catalog) : z.unknown());
        if (json.minItems !== undefined) a = a.min(json.minItems);
        if (json.maxItems !== undefined) a = a.max(json.maxItems);
        out = a;
        break;
      }
      case "object": {
        if (json.properties && Object.keys(json.properties).length) {
          out = objectToZod(json, catalog);
        } else if (typeof json.additionalProperties === "object") {
          out = z.record(z.string(), toZod(json.additionalProperties, catalog));
        } else {
          out = z.object({}).strict();
        }
        break;
      }
      default:
        out = z.unknown();
    }
  }
  return json.description ? out.describe(json.description) : out;
}

function objectToZod(json: JsonSchema, catalog: RuntimeCatalog) {
  const required = new Set(json.required ?? []);
  const shape: Record<string, z.ZodType> = {};
  for (const [key, prop] of Object.entries(json.properties ?? {})) {
    const t = toZod(prop, catalog);
    // Optional props may come as null, as structured outputs write them.
    shape[key] = required.has(key) ? t : t.nullish();
  }
  const object = z.object(shape);
  return json.additionalProperties === false ? object.strict() : object;
}

/** One component as json-render's catalog expects it. */
export interface OnceComponentDefinition {
  props: z.ZodType;
  description: string;
  slots?: string[];
  events?: string[];
  example?: Record<string, unknown>;
}

/**
 * Every catalog component as a json-render component definition. Pick the
 * ones you want, as with `@json-render/shadcn/catalog`.
 */
export const onceComponentDefinitions: Record<string, OnceComponentDefinition> = Object.fromEntries(
  Object.entries(RUNTIME_CATALOG.components).map(([name, c]) => {
    const def: OnceComponentDefinition = {
      props: objectToZod(c.props, RUNTIME_CATALOG),
      description: c.description,
      example: (c.example as CatalogExample).props,
    };
    if (c.children === "many") def.slots = ["default"];
    const events = [...c.events];
    if (events.length) def.events = events;
    return [name, def];
  }),
);

export interface CreateOnceComponentsOptions {
  /** What the renderers dropped from a spec. */
  onIssue?: (issue: CatalogIssue) => void;
  /** Which image and video URLs may load. Default: a path on the app's own site, without a query. */
  allowImage?: (src: string) => boolean;
}

/** The json-render React renderer for one catalog component. */
function componentFor(type: string, { onIssue, allowImage }: CreateOnceComponentsOptions) {
  const bind = RUNTIME_CATALOG.components[type]?.bind;
  function OnceJsonRenderComponent({
    props,
    children,
    emit,
    on,
    bindings,
  }: BaseComponentProps): ReactNode {
    const [value, setValue] = useBoundProp<unknown>(
      bind ? props[bind] : undefined,
      bind ? bindings?.[bind] : undefined,
    );
    const bound = Boolean(bind && bindings?.[bind]);
    return (
      <CatalogElement
        type={type}
        props={bound && bind ? { ...props, [bind]: value } : props}
        emit={emit}
        bound={(event) => on(event).bound}
        setValue={bound ? setValue : undefined}
        onIssue={onIssue}
        allowImage={allowImage}
      >
        {children}
      </CatalogElement>
    );
  }
  OnceJsonRenderComponent.displayName = `Once(${type})`;
  return OnceJsonRenderComponent;
}

export type OnceJsonRenderComponents = Record<string, (ctx: BaseComponentProps) => ReactNode>;

/**
 * The renderers, with a listener for what they drop from a spec: unknown
 * components and invalid or unsafe props (the rest of the spec renders).
 */
export function createOnceComponents(
  options: CreateOnceComponentsOptions = {},
): OnceJsonRenderComponents {
  return Object.fromEntries(
    Object.keys(RUNTIME_CATALOG.components).map((name) => [name, componentFor(name, options)]),
  );
}

/** Every catalog component's json-render renderer, as `@json-render/shadcn` exports its own. */
export const onceComponents: OnceJsonRenderComponents = createOnceComponents();

export interface CreateOnceCatalogOptions {
  /** Only these components (default: all). */
  components?: readonly string[];
  /** Your app's actions, as json-render declares them: `{ name: { params, description } }`. */
  actions?: Record<string, { params?: z.ZodType; description: string }>;
}

/** A json-render catalog of Once UI components, with your actions. */
export function createOnceCatalog(options: CreateOnceCatalogOptions = {}) {
  const names = options.components ?? Object.keys(onceComponentDefinitions);
  const components = Object.fromEntries(
    names
      .filter((n) => Object.hasOwn(onceComponentDefinitions, n))
      .map((n) => [n, onceComponentDefinitions[n]]),
  );
  return defineCatalog(schema, { components, actions: options.actions ?? {} } as Parameters<
    typeof defineCatalog
  >[1]);
}

/** Every Once UI component, no app actions (json-render's built-ins `setState` and the rest still work). */
export const onceCatalog = createOnceCatalog();

/** A registry for `<Renderer registry={…} />` from a catalog and renderers of your choosing. */
export function createOnceRegistry(
  catalog: ReturnType<typeof createOnceCatalog> = onceCatalog,
  components: OnceJsonRenderComponents = onceComponents,
) {
  const names = new Set(catalog.componentNames);
  return defineRegistry(
    catalog as Parameters<typeof defineRegistry>[0],
    {
      components: Object.fromEntries(Object.entries(components).filter(([n]) => names.has(n))),
    } as Parameters<typeof defineRegistry>[1],
  ).registry;
}

/** The registry for `<Renderer registry={onceRegistry} />`: every component. */
export const onceRegistry = createOnceRegistry();

/**
 * The system prompt for an agent writing json-render specs with Once UI:
 * json-render's own prompt for the catalog, with Once UI's quality rules.
 */
export function oncePrompt(
  catalog: ReturnType<typeof createOnceCatalog> = onceCatalog,
  options: { system?: string; customRules?: string[] } = {},
): string {
  return catalog.prompt({
    ...options,
    customRules: [...RUNTIME_CATALOG.rules, ...(options.customRules ?? [])],
  });
}

/** A json-render expression (`$state`, `$bindState`, `$cond`…): resolved at render, checked then. */
const isExpression = (value: unknown) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).some((key) => key.startsWith("$"));

/**
 * Checks a json-render spec against the Once UI catalog before it renders:
 * known component types, children each parent allows, and every literal prop
 * against its schema. json-render's own `catalog.validate` checks the spec's
 * structure but not each element's props once a catalog has more than one
 * component, so run this on what an agent sends. Props written as
 * expressions are checked when they resolve, by the renderer.
 */
export function validateOnceSpec(spec: unknown): { ok: boolean; issues: CatalogIssue[] } {
  const issues: CatalogIssue[] = [];
  const s = spec as {
    root?: unknown;
    elements?: Record<string, { type?: unknown; props?: unknown; children?: unknown }>;
  };
  if (
    !s ||
    typeof s !== "object" ||
    typeof s.root !== "string" ||
    !s.elements ||
    typeof s.elements !== "object"
  ) {
    return {
      ok: false,
      issues: [{ type: "spec", path: "spec", message: "needs a root key and an elements map" }],
    };
  }
  if (!Object.hasOwn(s.elements, s.root)) {
    issues.push({
      type: "spec",
      path: "root",
      message: `names ${s.root}, which is not an element`,
    });
  }
  for (const [id, element] of Object.entries(s.elements)) {
    const type = element?.type;
    if (!isCatalogComponent(type)) {
      issues.push({
        type: String(type),
        id,
        path: id,
        message: "is not a component in the catalog",
      });
      continue;
    }
    const props =
      element.props && typeof element.props === "object"
        ? (element.props as Record<string, unknown>)
        : {};
    const literal = Object.fromEntries(Object.entries(props).filter(([, v]) => !isExpression(v)));
    const checked = sanitizeProps(type, literal);
    const required = new Set(RUNTIME_CATALOG.components[type].props.required ?? []);
    for (const issue of checked.issues) {
      const key = issue.path.split(/[.[]/)[0];
      if (issue.message === "is required" && required.has(key) && Object.hasOwn(props, key))
        continue;
      issues.push({ ...issue, type, id });
    }
    const children = Array.isArray(element.children) ? element.children : [];
    for (const child of children) {
      const childType = s.elements[child as string]?.type;
      if (typeof child !== "string" || !Object.hasOwn(s.elements, child)) {
        issues.push({
          type,
          id,
          path: `${id}.children`,
          message: `names ${String(child)}, which is not an element`,
        });
      } else if (isCatalogComponent(childType) && !isAllowedChild(type, childType)) {
        issues.push({
          type: childType,
          id: child,
          path: child,
          message: `may not sit inside ${type}`,
        });
      }
    }
  }
  return { ok: issues.length === 0, issues };
}

export type { CatalogIssue };

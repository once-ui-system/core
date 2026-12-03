/**
 * The runtime catalog's own description: one JSON Schema per component, in the
 * subset both A2UI and json-render can carry. Protocol adapters translate it;
 * nothing here depends on either protocol.
 */

/** The JSON Schema subset the catalog uses. */
export interface JsonSchema {
  type?: "string" | "number" | "integer" | "boolean" | "array" | "object";
  enum?: readonly (string | number)[];
  pattern?: string;
  format?: "uri-reference";
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  maxLength?: number;
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: readonly string[];
  additionalProperties?: boolean | JsonSchema;
  anyOf?: readonly JsonSchema[];
  $ref?: string;
  default?: unknown;
  description?: string;
}

/** One component an agent may place. */
export interface CatalogComponent {
  /** What it is for, and the one rule that matters most. */
  description: string;
  group: string;
  /** Where the component is imported from, when not the package root. */
  importFrom?: string;
  /** The props an agent may set; every other prop is refused. */
  props: JsonSchema & { type: "object"; properties: Record<string, JsonSchema> };
  /** A string prop shown as the component's text (its React children). */
  text?: string;
  /** Whether it holds other components. */
  children: "many" | "none";
  /** The only component types allowed inside it. */
  childTypes?: readonly string[];
  /** The only component types it may sit in. */
  parents?: readonly string[];
  /** Named events it emits: `press`, `change`, `select`. */
  events: readonly string[];
  /** The prop that two-way binds to state; it emits `change` (or its event) when the person edits it. */
  bind?: string;
  /** Props (and children) that render; the tests render every example. */
  example: CatalogExample;
}

export interface CatalogExample {
  props: Record<string, unknown>;
  children?: readonly { type: string; props: Record<string, unknown> }[];
}

export interface RuntimeCatalog {
  name: string;
  /** The core version the catalog was generated from. */
  version: string;
  /** Shared schemas, referenced as `#/$defs/<Name>`. */
  $defs: Record<string, JsonSchema>;
  components: Record<string, CatalogComponent>;
  /** Quality rules, condensed from the bundles, for the agent's prompt. */
  rules: readonly string[];
}

/** A problem with a prop an agent sent. The prop is dropped; the rest renders. */
export interface PropIssue {
  path: string;
  message: string;
}

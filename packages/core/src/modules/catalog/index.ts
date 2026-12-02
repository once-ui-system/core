/**
 * `@once-ui-system/core/catalog`: Once UI as a component catalog for
 * runtime generative UI. The description here is protocol-neutral and has
 * no React in it, so a server can build a prompt or check a payload with it:
 *
 * - `RUNTIME_CATALOG`: one JSON Schema per component, generated from the
 *   harness spec, with the quality rules
 * - `sanitizeProps`, `checkValue`, `isSafeUrl`: what an agent sent, reduced
 *   to the data the catalog allows
 * - `catalogPrompt`: the catalog as text for a system prompt
 *
 * The protocols: `@once-ui-system/core/catalog/json-render` (Vercel's
 * json-render) and `@once-ui-system/core/catalog/a2ui` (Google's A2UI). The
 * views they render through: `@once-ui-system/core/catalog/react`.
 */
export { RUNTIME_CATALOG } from "./catalog.generated.js";
export type { CatalogPromptOptions } from "./prompt.js";
export { catalogPrompt, describeSchema } from "./prompt.js";
export type { SanitizedProps } from "./schema.js";
export {
  checkValue,
  isAllowedChild,
  isCatalogComponent,
  isSafeUrl,
  sanitizeProps,
} from "./schema.js";
export type {
  CatalogComponent,
  CatalogExample,
  JsonSchema,
  PropIssue,
  RuntimeCatalog,
} from "./types.js";

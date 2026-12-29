// The app shell kit's data: the manifest format, its JSON Schema, the check,
// the resolvers and a worked example. Plain TypeScript with no React or CSS,
// so the CLI and a model's tooling read it from `@once-ui-system/blocks/app`;
// the renderer, `AppShell`, comes from the package root.
export * from "./check.js";
export * from "./examples.js";
export * from "./labels.js";
export * from "./manifest.js";
export {
  type AppNavLayout,
  type AppNavRow,
  type ArrangedNav,
  appNavCookieName,
  arrangeAppNav,
  parseAppNavLayout,
  serializeAppNavLayout,
} from "./navLayout.js";
export * from "./resolve.js";
export * from "./schema.js";

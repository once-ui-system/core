import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // The landing tests read the kit from blocks' source, so the CLI's tests
    // need no build of blocks (or of core, which blocks builds against).
    alias: {
      "@once-ui-system/blocks/landing": fileURLToPath(
        new URL("../blocks/src/landing/index.ts", import.meta.url),
      ),
      "@once-ui-system/blocks/app": fileURLToPath(
        new URL("../blocks/src/app/index.ts", import.meta.url),
      ),
    },
  },
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
  },
});

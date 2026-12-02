import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@powlshaw/contracts": fileURLToPath(
        new URL("./packages/contracts/src/index.ts", import.meta.url),
      ),
      "@powlshaw/asset-pipeline": fileURLToPath(
        new URL("./tools/asset-pipeline/src/index.ts", import.meta.url),
      ),
    },
  },
  test: {
    include: ["tests/**/*.test.ts", "packages/**/*.test.ts", "tools/**/*.test.ts"],
    environment: "node",
    pool: "threads",
  },
});

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["{lib,components}/**/*.test.{ts,tsx}", "contact-api/src/**/*.test.ts"],
    environment: "node",
  },
});

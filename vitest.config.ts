import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    include: ["src/**/*.spec.ts", "src/**/*.spec.tsx", "prisma/**/*.spec.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "html"],
      include: [
        "src/core/**/*.ts",
        "src/security/**/*.ts",
        "src/modules/**/domain/**/*.ts",
        "src/modules/**/application/**/*.ts",
      ],
      exclude: [
        "**/*.spec.ts",
        "**/*.spec.tsx",
        "**/*.test.ts",
        "**/*DTO.ts",
        "**/*Interface.ts",
        "**/domain/interfaces/**",
        "**/domain/types/**",
        "src/core/application/ports/**",
        "src/core/env.ts",
        "src/security/AuthContext.ts",
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

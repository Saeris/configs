import { defineConfig } from "vite-plus";
import manifest from "./package.json" with { type: "json" };
import { fmt, lint } from "./src/index.js";

export default defineConfig({
  // ── Linting (Oxlint) ────────────────────────────────────────────────
  lint,
  // ── Formatting (Oxfmt) ──────────────────────────────────────────────
  fmt,
  // ── Builds (tsdown) ─────────────────────────────────────────────────
  pack: {
    deps: {
      // tsdown <0.23 compatibility: resolve external dependency subpaths.
      // Remove to preserve subpath imports as written (the new default).
      // https://tsdown.dev/options/dependencies#deps-resolvedepsubpath
      resolveDepSubpath: true
    },
    entry: [`./src/index.ts`, `./src/postcss.ts`],
    clean: true,
    format: [`esm`],
    dts: true,
    outDir: `./dist`
  },
  // ── Testing (Vitest) ────────────────────────────────────────────────
  test: {
    // Vitest v4 compatibility: preserve mock call history.
    // Remove after tests no longer rely on calls from setup or earlier tests.
    // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
    // https://vitest.dev/guide/migration/#clearmocks-is-enabled-by-default
    clearMocks: false,
    name: manifest.name,
    globals: true,
    include: ["**/*.{test,spec}.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/dist/**"],
    environment: "node",
    passWithNoTests: true
  }
});

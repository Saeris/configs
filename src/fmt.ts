import type { OxfmtConfig } from "vite-plus/fmt";

/**
 * Default formatting config for Oxfmt. Opinionated defaults shared across
 * projects: 80-column width, two-space indent, double quotes, semicolons,
 * no trailing commas.
 *
 * `.astro` files are not formatted by default. Oxfmt can format them, but on
 * Windows oxfmt 0.79 intermittently exits non-zero after formatting one
 * correctly, which would make `vp check` flaky for every Astro project. Opt in
 * per project with `{ ...fmt, astro: true }`; that needs `@astrojs/compiler-rs`
 * installed (Astro 7+ already depends on it).
 */
export const fmt: OxfmtConfig = {
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: false,
  trailingComma: "none",
  bracketSpacing: true,
  jsxBracketSameLine: false,
  sortPackageJson: false,
  ignorePatterns: ["CHANGELOG.md"]
};

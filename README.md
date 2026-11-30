<div align="center">

# ⚙️ @saeris/configs

[![npm version][npm_badge]][npm]
[![CI status][ci_badge]][ci]

Shared [Vite+][viteplus] configurations (Oxlint, Oxfmt, and TypeScript)

</div>

---

## 📦 Installation

```bash
vp add @saeris/configs
```

Requires Vite+ 1.7.0 or newer. Oxlint refuses to load a config that names a
rule it doesn't know (`Rule '…' not found in plugin '…'`), so upgrade Vite+
together with this package.

## 🔧 Usage

The package exposes two ready-to-use exports — `lint` and `fmt` — that drop
straight into `defineConfig`:

```ts
// vite.config.ts
import { defineConfig } from "vite-plus";
import { lint, fmt } from "@saeris/configs";

export default defineConfig({ lint, fmt });
```

- **`lint`** — the sensible default Oxlint config for a TypeScript library:
  `base` + `imports` + `promise` + `typescript` + `type-aware` + `vitest`.
- **`fmt`** — the shared Oxfmt house style (80 columns, two-space indent,
  double quotes, semicolons, no trailing commas). `.astro` files are left
  alone by default; opt in with `{ ...fmt, astro: true }`, which needs
  `@astrojs/compiler-rs` installed (Astro 7+ already depends on it).

> Oxlint has no stylistic/layout rules — formatting is owned entirely by Oxfmt.
> Everything the old ESLint "stylistic" ruleset did now lives in `fmt`.

Severities mean the same thing in every fragment. An **error** is a likely bug
or a convention that must not creep in. A **warning** does not block you while
you work, but it is meant to be fixed before the change merges.

## 🧩 Scoped configs

Each ruleset is also exported on its own so you can compose only what you need.
Every scoped export is an `OxlintConfig` _fragment_; combine them with
[`mergeLint`](#-composing-with-mergelint).

| Export       | Plugins                           | Notes                                                                     |
| ------------ | --------------------------------- | ------------------------------------------------------------------------- |
| `base`       | `oxc`, `unicorn`                  | Core, `oxc` and `unicorn` rules for JS **and** TS, `correctness` category |
| `imports`    | `import`                          | Import hygiene + default-export exceptions (config, stories, Next routes) |
| `promise`    | `promise`                         | Async / Promise correctness                                               |
| `typescript` | `typescript`                      | Syntactic TS rules (no type info) + TS settings for `base`'s core rules   |
| `typeAware`  | `typescript`                      | Typed TS rules; sets `options.typeAware`/`typeCheck`                      |
| `vitest`     | `vitest`                          | Test-file rules + type-aware relaxations, scoped to `TEST_FILES`          |
| `react`      | `react`, `react-perf`, `jsx-a11y` | React, hooks, React Compiler + a11y; **not** in the default `lint`        |
| `next`       | `nextjs`                          | Next.js plugin rules (fonts, scripts, `<Image>`, head)                    |

`react` and `next` are framework-specific, so they are deliberately left out of
the default `lint`. Opt in by composing them yourself:

```ts
import { defineConfig } from "vite-plus";
import { mergeLint, lint, react, next } from "@saeris/configs";

// A Next.js app: defaults + React + Next (order matters — see below)
export default defineConfig({ lint: mergeLint(lint, react, next) });
```

> **JavaScript and TypeScript get the same core rules.** `base` applies to every
> source extension (`SOURCE_FILES`, exported: `js`, `mjs`, `cjs`, `jsx`, `ts`,
> `mts`, `cts`, `tsx`). `typescript` then re-tunes the few core rules that need
> different options in TypeScript (`no-unused-vars`, `no-shadow`,
> `no-use-before-define`, …) and turns off two that are wrong there: `no-undef`
> (the compiler resolves identifiers) and `no-duplicate-imports` (a type import
> beside a value import is fine; `import/no-duplicates` covers the rest).
> `typeAware` swaps `no-implied-eval`, `no-throw-literal`, `require-await` and
> `prefer-promise-reject-errors` for their typed equivalents. Oxlint has no
> separate `@typescript-eslint/no-shadow`-style extension rules: the core rule
> understands TypeScript, so that is the name to override.
>
> **Test files** get relaxed type-aware rules (casts, structural `async` mocks,
> `@deprecated` usage, void-schema assertions, no explicit return types, …) plus
> relaxed test-authoring rules that fight idiomatic patterns — including
> conditionals in tests (`no-conditional-in-test`, `no-conditional-expect`),
> since property-based suites (fast-check et al.) branch on generated input
> inside the property callback. The scope is `TEST_FILES` — spec/test files,
> Vitest `*.bench.*` files, and anything under a `__tests__/` directory
> (helpers/fixtures). `TEST_FILES` is exported, so you can reuse the exact same
> set in your own overrides.
>
> **Node globals** (`process`, `__dirname`, …) and `no-console` are enabled only
> for Node-shaped files — `scripts/**`, standalone `*.{mjs,cjs}` tooling, and
> config files — not globally. This keeps `src/**` honest: an accidental
> `process` in browser/isomorphic library code is still flagged, by `no-undef`
> in JavaScript and by the type checker in TypeScript. A
> Node-targeted library opts in with its own top-level `env: { node: true }`
> (oxlint env is additive, so it coexists with the `browser` env from `react`).
>
> **Modern built-ins are expected.** `base` asks for `.at()`, `.toSorted()`,
> `.replaceAll()`, `structuredClone`, `import.meta.dirname` and numeric
> separators (`10_000`), so it assumes an ES2023 runtime and Node 20.11 or
> newer. `new URL("./file", import.meta.url)` keeps its `./` prefix
> (`unicorn/relative-url-style` is set to `"always"`).
>
> **`.yarn/` is ignored.** Yarn's vendored release bundle is not project code.

## 🪢 Composing with `mergeLint`

Because Oxlint uses a single config object (not an array like flat-config
ESLint), `mergeLint` does a field-aware merge:

- **`plugins`** are unioned and de-duplicated.
- **`overrides`** are concatenated in argument order — **later overrides win**
  for files they both match.
- **`rules`, `categories`, `env`, `settings`, `options`** are shallow-merged;
  later fragments override earlier keys.
- **`ignorePatterns`** are concatenated and de-duplicated.

### Building a config from scratch

```ts
import { defineConfig } from "vite-plus";
import { mergeLint, base, imports, typescript } from "@saeris/configs";

export default defineConfig({ lint: mergeLint(base, imports, typescript) });
```

### Overriding the default `lint`

Pass `lint` **first** and your overrides **last**, so the last-writer-wins
ordering works in your favour. Top-level `rules` apply to every file; to change
a rule for only some files, append an `overrides` entry instead:

```ts
import { defineConfig } from "vite-plus";
import { mergeLint, lint } from "@saeris/configs";

export default defineConfig({
  lint: mergeLint(lint, {
    // turn a default rule off everywhere
    rules: { "no-console": "off" },
    // ...or only for certain files (appended after the defaults, so it wins)
    overrides: [{ files: ["scripts/**"], rules: { "no-console": "off" } }]
  })
});
```

The `imports` config uses this mechanism for known file conventions: its
route-file override (`app/`, `pages/`, `middleware`, `next.config`) and its
config/stories override disable the `import/no-default-export` ban for files
that conventionally default-export — but only those files. These exceptions
live in `imports` (not the `next` scope) so they apply whether or not you pull
in the framework-specific rules.

> Import rules use Oxlint's `import/` prefix, not `import-x/`. Oxlint registers
> its native import plugin under `import/`; a rule under an unknown prefix such
> as `import-x/` is silently ignored, while an unknown rule under a known prefix
> fails the whole run. Confirm rule names with `vp lint --rules`.

## 📐 TypeScript config

A base `tsconfig` is published for `extends`:

```jsonc
// tsconfig.json
{
  "extends": "@saeris/configs/tsconfig",
  "include": ["**/*.ts"],
  "exclude": ["node_modules", "dist"],
  "compilerOptions": {
    // project-local paths live here, not in the shared base
    "outDir": "./dist",
    "rootDir": "."
  }
}
```

The base holds only portable `compilerOptions`: strict mode, `ESNext`
target/module, `bundler` resolution, declaration + source maps, the
`node`/`vitest/globals` ambient types, and a set of hygiene flags —
`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`,
`noImplicitReturns`, `noImplicitOverride`, `noErrorTruncation`, and
`verbatimModuleSyntax`. The last pairs with `isolatedModules` and matches the
lint config's `consistent-type-imports` rule (both push you toward
`import type`); it's autofixable if you adopt it on an existing project.

Set any flag to `false` in your project's `compilerOptions` to opt out. Path-
and file-selection options (`outDir`, `rootDir`, `include`, `exclude`), plus
project-shaped choices like `lib: ["DOM"]`, `customConditions`, and
`importHelpers`, are intentionally left to the consuming project — they're
either path-relative or depend on whether the project targets the browser, is
a monorepo, or ships a library.

## 🎨 PostCSS

A shared PostCSS config for modern CSS — native nesting, CSS Modules, and the
stable feature set — built on a single plugin, `postcss-preset-env`. Install
that peer dependency, then re-export the config from a one-line
`postcss.config.mjs`:

```bash
vp add -D postcss-preset-env
```

```js
// postcss.config.mjs
export { postcss as default } from "@saeris/configs/postcss";
```

It enables `stage: 3` features plus **spec** CSS Nesting (`nesting-rules`), and
autoprefixes — all driven by your project's browserslist. There's no
`postcss-nested` (preset-env does spec-compliant nesting; mixing the two risks
divergent semantics) and no separate `autoprefixer`.

PostCSS has no `extends` mechanism and the `package.json` `postcss` key can't
reference a package, so a tiny config file is the only way to consume a shared
config. Pass per-project tweaks to the function:

```js
// postcss.config.mjs
import { postcss } from "@saeris/configs/postcss";

export default postcss({
  // merges on top of the defaults — keeps nesting-rules
  features: { "relative-color-syntax": { preserve: true } }
});
```

### Browser targets

Targets are **not** baked into the config — `postcss-preset-env` reads your
[browserslist](https://github.com/browserslist/browserslist), which is the one
genuinely per-project input. For ~2-year support skewed toward older phones,
a reasonable `package.json` `browserslist`:

```json
"browserslist": ["last 2 years", "not dead", "iOS >= 15", "Android >= 10"]
```

### CSS Modules + TypeScript

If you import CSS Modules into TS/TSX (e.g. for `cva`-driven classnames), add
[`typescript-plugin-css-modules`](https://github.com/mrmckeb/typescript-plugin-css-modules)
for autocomplete and types on the imported class names — no generated `.d.ts`
clutter:

```bash
vp add -D typescript-plugin-css-modules
```

```jsonc
// tsconfig.json (extends @saeris/configs/tsconfig)
{
  "compilerOptions": {
    "plugins": [{ "name": "typescript-plugin-css-modules" }]
  }
}
```

It's a **language-service** plugin (editor-only), so VS Code must use the
workspace TypeScript version for it to load — set it once per workspace:

```jsonc
// .vscode/settings.json
{ "typescript.tsdk": "node_modules/typescript/lib" }
```

It's left out of the shared base tsconfig on purpose: not every consumer uses
CSS Modules, and the plugin requires its own dependency installed.

## 🤝 Contributing

The project uses [Vite+][viteplus] as a unified toolchain (Oxlint + Oxfmt + tsdown + Vitest) and [Bumpy][bumpy] for versioning and release.

```bash
vp install           # install dependencies
vp check --fix       # format + lint + typecheck (with autofixes)
vp test              # run Vitest
yarn bumpy add       # create a bump file for your PR
```

## 🥂 License

Released under the [MIT license][license] © [Drake Costa][personal-website].

[npm_badge]: https://img.shields.io/npm/v/@saeris/configs?style=flat
[npm]: https://www.npmjs.com/package/@saeris/configs
[ci_badge]: https://github.com/Saeris/configs/actions/workflows/ci.yml/badge.svg
[ci]: https://github.com/Saeris/configs/actions/workflows/ci.yml
[viteplus]: https://viteplus.dev/
[bumpy]: https://bumpy.varlock.dev/
[license]: ./LICENSE.md
[personal-website]: https://saeris.gg

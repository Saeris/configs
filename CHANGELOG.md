# Changelog












## 1.8.1
<sub>2026-12-21</sub>

- [#25](https://github.com/Saeris/configs/pull/25)  *(patch)* Thanks [@Saeris](https://github.com/Saeris)!
  Stop `explicit-function-return-type` from reporting methods of a returned object. Since Oxlint 1.95 (Vite+ 1.9 and later) the rule asked for a return type there even when the enclosing function already declares one. Top-level functions, class members and default exports still need theirs.

## 1.8.0
<sub>2026-12-21</sub>

- [#23](https://github.com/Saeris/configs/pull/23)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)!
  Catch up with Vite+ 1.11 (Oxlint 1.98, Oxfmt 0.83) and stop reporting patterns that projects had to silence by hand after 1.7.0. Delete the matching disable comments after upgrading.

  **Format: `.astro` files are now formatted.** Oxfmt 0.83 formats them itself and no longer exits with a false error on Windows, so the opt-in is gone. Remove `astro: true` from your config, or add `**/*.astro` to `ignorePatterns` to opt out (`astro: false` does not).

  **Lint: rules turned off.**

  - `no-await-in-loop`: nearly every hit was sequential on purpose.
  - `unicorn/no-useless-promise-resolve-reject`: its fix triggers `require-await`.
  - `unicorn/custom-error-definition`: rejects names written as template literals.
  - `unicorn/prefer-dom-node-append`: its fix breaks code that uses the returned node.
  - `vitest/prefer-import-in-mock`: its fix rejects partial stubs.
  - `default-case` and `unicorn/no-useless-switch-case`, in TypeScript only: `switch-exhaustiveness-check` covers them.

  **Lint: fewer false positives.**

  - `no-unused-vars` ignores `using` declarations.
  - `func-style` allows function expressions with a type annotation.
  - `new-cap` allows `diagnostics.CODE(…)` calls.
  - `unicorn/numeric-separators-style` leaves hexadecimal numbers alone.
  - `vitest/expect-expect` recognises `ctx.expect`.

  No new rules are enabled, so the `vite-plus` peer range is unchanged.

## 1.7.0
<sub>2026-11-30</sub>

- [#20](https://github.com/Saeris/configs/pull/20)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)!
  Add a shared PostCSS config, exported as `@saeris/configs/postcss`.

  `postcss(overrides?)` returns a `postcss-load-config`-shaped object built on a
  single plugin, `postcss-preset-env`: `stage: 3` features plus spec CSS Nesting
  (`nesting-rules`) and built-in autoprefixing, all driven by the project's
  browserslist. Consume it from a one-line `postcss.config.mjs`
  (`export { postcss as default } from "@saeris/configs/postcss"`), and pass
  `features`/options to the function to tweak per project without forking.

  Notably this drops `postcss-nested` and standalone `autoprefixer` from the
  previous hand-rolled configs: preset-env's `nesting-rules` is spec-compliant
  (mixing it with `postcss-nested`'s Sass semantics risks divergence), and
  autoprefixer is built in and browserslist-driven.

  `postcss-preset-env` is an optional peer dependency (only needed if you use the
  `./postcss` export). Browser targets and the `typescript-plugin-css-modules`
  IDE plugin stay per-project — see the README.
- [#21](https://github.com/Saeris/configs/pull/21)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)!
  Catch up with Oxlint 1.94, after a rule-by-rule review of all 323 rules that
  were new, restored, or newly reaching TypeScript.

  **Requires Vite+ 1.7.0 or newer.** Oxlint refuses to load a config that names a
  rule it does not know, so older Vite+ releases fail with
  `Rule '…' not found in plugin '…'`. The `vite-plus` peer range is now
  `>=1.7.0`; upgrade Vite+ together with this package.

  **Lint: the core rules now apply to TypeScript files.** `base` was scoped to
  JavaScript extensions only, and a leftover override in `typescript` then turned
  `no-unused-vars`, `no-shadow`, `no-use-before-define`, `no-loop-func`,
  `no-dupe-class-members`, `default-param-last` and `no-useless-constructor` off
  for `.ts`/`.tsx`. TypeScript sources therefore ran with almost none of the core
  rules (`eqeqeq`, `no-var`, `no-param-reassign`, `prefer-template`, …). `base`
  now covers every source extension (exported as `SOURCE_FILES`) and that
  override is gone. Only `no-undef` and `no-duplicate-imports` stay off for
  TypeScript. Expect new diagnostics in TypeScript code; `vp check --fix` clears
  the autofixable ones (`curly`, `prefer-template`, `arrow-body-style`, …).

  **Lint: core rules whose severity changed.**

  - Now off: `no-undefined`, `no-continue`, `no-bitwise`, `no-eq-null`,
    `no-void`, `no-redeclare`.
  - Error to warn: `no-await-in-loop`, `new-cap`, `no-use-before-define`.
  - Warn to error: `no-unused-vars` in JavaScript files (TypeScript already was).

  **Lint: restored rules from `@saeris/eslint-config` that Oxlint now
  implements.** 44 rules the original port had to skip are back at their old
  settings. The ones that can report something new:

  - `base`: `no-unreachable-loop`, `no-useless-assignment`, `no-implied-eval`,
    `logical-assignment-operators`, `object-shorthand`, `one-var`,
    `prefer-arrow-callback`, `prefer-regex-literals` (error) and
    `prefer-named-capture-group` (warn).
  - `promise`: `promise/no-callback-in-promise` (warn).
  - `react`: `react/function-component-definition` (error, arrow functions),
    `react/no-did-mount-set-state`, `react/no-did-update-set-state`,
    `react/no-will-update-set-state`, `react/no-redundant-should-component-update`,
    `react/prefer-es6-class`, `react/require-render-return` (error),
    `react/jsx-filename-extension`, `react/jsx-fragments` and
    `react/jsx-handler-names` (warn).
  - `vitest`: `vitest/valid-title` and `vitest/valid-expect-in-promise` (error),
    `vitest/prefer-snapshot-hint` (warn).

  **Lint: newly adopted rules.** 96 rules neither config had, and 25 rules that
  were only on as warnings through the `correctness` category and are now errors.

  - New errors in `base`: `preserve-caught-error`, `oxc/approx-constant`,
    `oxc/misrefactored-assign-op`, `oxc/no-accumulating-spread`,
    `oxc/no-const-enum`, `oxc/no-this-in-exported-function`,
    `unicorn/error-message`, `unicorn/no-accessor-recursion`,
    `unicorn/no-array-fill-with-reference-type`,
    `unicorn/no-confusing-array-with`, `unicorn/no-console-spaces`,
    `unicorn/no-instanceof-array`, `unicorn/no-negation-in-equality-check`,
    `unicorn/no-new-buffer`, `unicorn/no-object-as-default-parameter`,
    `unicorn/prefer-at`, `unicorn/prefer-keyboard-event-key` and
    `unicorn/prefer-response-static-json`. In `promise`: `promise/spec-only`.
  - Raised from warn to error: twelve `oxc/*` correctness rules
    (`bad-comparison-sequence`, `const-comparisons`, `missing-throw`,
    `uninvoked-array-callback`, …), `unicorn/no-await-in-promise-methods`,
    `unicorn/no-invalid-fetch-options`,
    `unicorn/no-invalid-remove-event-listener`, `unicorn/no-thenable`,
    `vitest/hoisted-apis-on-top`, `vitest/require-awaited-expect-poll`, and in
    `react` the React Compiler rules `react/error-boundaries`, `react/globals`,
    `react/immutability`, `react/purity`, `react/set-state-in-render`,
    `react/use-memo` and `react/void-use-memo`.
  - New warnings: 62 `unicorn/*` modernisation and consistency rules. The ones
    with the most to report in existing code are
    `unicorn/numeric-separators-style`, `unicorn/consistent-function-scoping`,
    `unicorn/prefer-string-replace-all`, `unicorn/switch-case-braces`,
    `unicorn/no-array-sort` and `unicorn/prefer-import-meta-properties`; most
    have autofixes. `unicorn/relative-url-style` is set to `"always"`, so
    `new URL("./file", import.meta.url)` is the accepted form. Also new as
    warnings: `@typescript-eslint/prefer-ts-expect-error`, the type-aware
    `@typescript-eslint/no-unsafe-enum-assignment` and
    `@typescript-eslint/no-generated-empty-object-type`, eight `vitest/*` rules
    (`prefer-importing-vitest-globals`, `prefer-import-in-mock`,
    `prefer-called-once`, `prefer-expect-type-of`, …) and four `react/*` rules
    (`capitalized-calls`, `no-clone-element`, `no-react-children`,
    `prefer-function-component`).
  - `react/static-components` is off.

  **Lint: `.yarn/` is ignored.** Yarn's vendored release bundle opens with a
  blanket `/* eslint-disable */`, which `unicorn/no-abusive-eslint-disable` would
  otherwise report in every project that sets `yarnPath`.

  **Format: unchanged.** `.astro` files are still not formatted by default.
  Oxfmt can format them now; opt in per project with
  `fmt: { ...fmt, astro: true }` and install `@astrojs/compiler-rs` (Astro 7+
  already depends on it). It is not the shared default because oxfmt 0.79
  intermittently exits non-zero on Windows after formatting an `.astro` file.

## 1.6.1
<sub>2026-06-10</sub>

- [#18](https://github.com/Saeris/configs/pull/18)  *(patch)* Thanks [@Saeris](https://github.com/Saeris)! - Fix consumer overrides being unable to disable or relax `vitest/*` rules.
  The `vitest` plugin was enabled only inside the test-file override, not at the
  top level like every other fragment. oxlint scopes plugin activation
  per-override, so a _consumer's_ own override (which doesn't re-declare the
  plugin) had no `vitest` plugin in scope — its rule settings were inert, and a
  later `vitest/expect-expect: off` silently failed to win over the preset. (This
  was reported as a `mergeLint`/oxlint precedence bug; the real cause is plugin
  scoping.)
  Enable the `vitest` plugin at the top level so consumer overrides work, and turn
  the two default-on vitest rules (`expect-expect`, `no-focused-tests`) off at the
  top level so enabling the plugin globally doesn't make them fire on non-test
  source. The test-file override still re-enables the full rule set. Net: vitest
  rules fire only on test files (unchanged), and consumers can now disable/relax
  any vitest rule from their own override without re-declaring `plugins`.

## 1.6.0
<sub>2026-06-10</sub>

- [#16](https://github.com/Saeris/configs/pull/16)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)! - Relax `vitest/no-conditional-in-test` and `vitest/no-conditional-expect` from
  `warn` to `off` in test files (`TEST_FILES`).
  Property-based testing (fast-check et al.) branches on generated input inside
  the property callback — the conditional that adapts to randomized data is the
  test, not noise to split into deterministic cases. The rules' premise is
  example-based only, so they fight a first-class testing pattern this config
  endorses. `vitest/no-conditional-tests` (conditional `describe`/`it`
  declarations) stays at `warn` — property-based testing doesn't require relaxing
  it.
  Source-code rules unchanged; consumers see fewer test warnings, never more.

## 1.5.0
<sub>2026-06-10</sub>

- [#14](https://github.com/Saeris/configs/pull/14)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)! - Broaden the test-file rule relaxations to cover more test-adjacent code and more
  idiomatic test patterns.
  - **Wider scope.** The test override globs are now a shared `TEST_FILES`
    constant (exported for consumers to reuse) covering spec/test files,
    Vitest `*.bench.{ts,tsx}` files, and anything under a `__tests__/` directory
    (helpers/fixtures that aren't named `.spec`/`.test`). Previously only
    `*.{spec,test}.*` matched.
  - **More relaxed rules in tests.** Added `no-confusing-void-expression`,
    `no-mixed-enums`, and `explicit-module-boundary-types` to the off list, and
    dropped `no-unnecessary-condition` from `warn` to `off`.
    `explicit-module-boundary-types` is the exported-function sibling of
    `explicit-function-return-type`; relaxing only the latter left it firing on
    `export const` test helpers.
  Source-code rule levels are unchanged — this only loosens test code, so
  consumers see fewer errors, never more.

## 1.4.0
<sub>2026-06-10</sub>

- [#12](https://github.com/Saeris/configs/pull/12)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)! - Enable the Node environment and allow `console` for Node-shaped files. Build and
  tooling scripts (`scripts/**`), standalone `*.{mjs,cjs}` files, and config files
  now get Node globals (`process`, `__dirname`, `URL`, …) so `no-undef` no longer
  fires on them, and `no-console` is off there since logging is a script's job.
  Scoped via an override rather than enabled globally: `src/**` keeps `builtin`-only
  globals and the `no-console: warn` default, so `no-undef` still catches an
  accidental `process` reference in browser/isomorphic library code. A Node-targeted
  library can opt all of its source into Node globals with its own top-level
  `env: { node: true }` (oxlint env is additive — it coexists with the `browser`
  env from the `react` scope).
  Fixes the `no-undef` cluster (`console`, `process`, `URL`) reported when linting
  committed Node CLI scripts.

## 1.3.1
<sub>2026-06-09</sub>

- [#10](https://github.com/Saeris/configs/pull/10)  *(patch)* Thanks [@Saeris](https://github.com/Saeris)! - Drop the `development` export condition from the `"."` entry so the package
  always resolves to the built `dist`, never the raw TypeScript source.
  The condition pointed `@saeris/configs` at `./src/index.ts` whenever a
  consumer's resolver ran under the `development` condition (which `vp` activates).
  The Oxc VSCode extension's standalone oxfmt loader then tried to evaluate that
  TS source — including its `.js`-specifier imports of sibling `.ts` files — which
  plain Node ESM can't resolve. Loading failed silently and on-save formatting
  fell back to oxfmt defaults, diverging from `vp check --fix` (which bundles the
  config and resolves TS correctly).
  For a lint/format config package the `development`-to-source condition buys
  nothing (there's no dev-time HMR of config), so removing it is a clean fix:
  editor formatting now matches `vp check --fix`. No public API change — the same
  symbols export, resolved from `dist`.

## 1.3.0
<sub>2026-06-06</sub>

- [#8](https://github.com/Saeris/configs/pull/8)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)! - Reset print width to 80 from 120 to better support IDE format on save behavior and remove broken vitest globals due to resolution errors.

## 1.2.0
<sub>2026-06-06</sub>

- [#6](https://github.com/Saeris/configs/pull/6)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)! - Relax a defined set of type-aware `@typescript-eslint/*` rules for test files
  in the `vitest` preset. These fire on idiomatic test patterns that aren't bugs
  in the test context, and were forcing every consumer to re-declare the same
  per-file overrides.
  Scoped to `**/*.{spec,test}.{js,jsx,ts,tsx}` (the `vitest` preset's existing
  spec override, which is composed after `typeAware` so the relaxations win):
  - **off** — `no-unsafe-type-assertion`, `require-await`, `no-deprecated`
    (casts to shape mocks/fixtures, structural `async` mocks, and deliberately
    exercising `@deprecated` APIs are all normal in tests).
  - **warn** — `no-unnecessary-condition`, `array-type`, `prefer-includes`
    (kept visible but non-blocking).
  Source-code rule levels are unchanged; this only loosens test files, so
  consumers should see _fewer_ errors, never more.

## 1.1.0
<sub>2026-06-06</sub>

- [#3](https://github.com/Saeris/configs/pull/3)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)! - Fix two latent bugs that caused configured rules to silently never apply.
  **Import rule prefixes (`import-x/` → `import/`).** Every import-plugin rule
  was configured under the `import-x/` prefix (from `eslint-plugin-import-x`),
  but Oxlint registers its native import plugin under `import/`. Oxlint silently
  ignores unknown prefixes, so all of these rules were no-ops — including the
  `no-default-export` ban and its exceptions.
  **Override file globs (extglob → brace expansion).** Override `files` patterns
  used extglob groups like `?(x)` and `?(m|c)`, which Oxlint silently drops
  ([oxc#21525](https://github.com/oxc-project/oxc/issues/21525)) — the whole
  override is ignored, so its scoped rules never apply. All globs now use brace
  expansion (`{js,jsx,ts,tsx}`), the supported equivalent.
  **Default-export exceptions moved to the `imports` scope.** The exceptions for
  files that conventionally default-export (build/tool configs, Storybook
  stories, and Next.js route files: `app/`, `pages/`, `middleware`,
  `next.config`) now live in `imports` instead of `base`/`next`. They apply
  whenever `imports` is composed, independent of the framework rule scopes.
  Also removed the dead `settings` block from `imports` (Oxlint uses its own
  module resolver and ignores `eslint-plugin-import-x` resolver settings).
  > **Behavior change:** rules that were previously no-ops now fire, so lint
  > output will change. Most commonly you'll see new `import/no-default-export`
  > warnings on barrel re-exports and source files that default-export. Next.js
  > consumers will see _fewer_ warnings on route files, which are now correctly
  > exempted (they weren't before). Config and `*.stories.*` files are exempt too.
- [#5](https://github.com/Saeris/configs/pull/5)  *(minor)* Thanks [@Saeris](https://github.com/Saeris)! - Add seven hygiene compiler flags to the shared base tsconfig
  (`@saeris/configs/tsconfig`):
  - `noUnusedLocals`, `noUnusedParameters` — flag dead locals/params.
  - `noFallthroughCasesInSwitch` — catch missing `break`/`return` in switches.
  - `noImplicitReturns` — flag functions that only return on some branches.
  - `noImplicitOverride` — require the `override` keyword on overriding methods.
  - `noErrorTruncation` — show full type signatures in errors (DX only).
  - `verbatimModuleSyntax` — require explicit `import type`; pairs with the
    already-enabled `isolatedModules` and the lint config's
    `consistent-type-imports` rule.
  > **Behavior change:** the hygiene flags surface existing dead code, missing
  > returns/overrides, and switch fall-through that previously compiled — expect
  > new errors on first build after upgrading. `verbatimModuleSyntax` requires
  > type-only imports to be marked `import type`; this is autofixable via the
  > lint config's `@typescript-eslint/consistent-type-imports`. Set any flag to
  > `false` in your project's `compilerOptions` to opt out.
  >
  > Project-shaped options stay project-side: `lib: ["DOM"]` (browser targets),
  > `customConditions` (monorepos), and `importHelpers` (libraries) are
  > intentionally not in the base.

## 1.0.1
<sub>2026-06-05</sub>

- [#1](https://github.com/Saeris/configs/pull/1)  *(patch)* Thanks [@Saeris](https://github.com/Saeris)! - Fix package resolution by flattening the export map so bundlers can resolve @saeris/configs under both import and require conditions (resolves 'ESM only but loaded by require' errors in consumer vite configs)

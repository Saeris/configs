---
"@saeris/configs": minor
---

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

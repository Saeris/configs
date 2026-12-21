---
"@saeris/configs": minor
---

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

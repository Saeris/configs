import type { OxlintConfig } from "vite-plus/lint";
import { SOURCE_FILES, TEST_FILES } from "./globs.js";

/**
 * Base config: the core ESLint-equivalent rules plus the adopted `oxc` and
 * `unicorn` plugin rules, the global `correctness` category and the built-in
 * environment.
 *
 * The bulk of the rules live in one override covering JavaScript *and*
 * TypeScript sources ({@link "./globs".SOURCE_FILES}), so both get the same
 * treatment. {@link "./typescript".typescript} then re-tunes the handful that
 * need TypeScript-specific options or make no sense once a compiler resolves
 * names, and {@link "./type-aware".typeAware} swaps a few for their typed
 * equivalents.
 *
 * Node globals (`process`, `__dirname`, etc.) and `no-console` relaxation are
 * scoped to Node-shaped files — `scripts/**`, `*.{mjs,cjs}` tooling, and config
 * files — rather than enabled globally. This keeps `src/**` honest: `no-undef`
 * still flags an accidental `process` in browser/isomorphic library code. A
 * Node-targeted library opts into `env: { node: true }` itself.
 */
export const base: OxlintConfig = {
  plugins: ["oxc", "unicorn"],
  categories: {
    correctness: "warn"
  },
  env: {
    builtin: true
  },
  // Yarn's vendored release bundle (`yarnPath`) is not project code. It opens
  // with a blanket `/* eslint-disable */`, which silences every rule except
  // the one that reports blanket disables.
  ignorePatterns: [".yarn/**"],
  overrides: [
    {
      files: SOURCE_FILES,
      rules: {
        "array-callback-return": [
          "warn",
          {
            allowImplicit: true,
            checkForEach: true
          }
        ],
        "constructor-super": "error",
        "for-direction": "error",
        "getter-return": "error",
        "no-async-promise-executor": "error",
        // Off: awaits in a loop are nearly always sequential on purpose (rate limits, retries, pagination).
        "no-await-in-loop": "off",
        "no-class-assign": "error",
        "no-compare-neg-zero": "error",
        "no-cond-assign": ["error", "always"],
        "no-const-assign": "error",
        "no-constant-binary-expression": "error",
        "no-constant-condition": "warn",
        "no-constructor-return": "error",
        "no-control-regex": "error",
        "no-debugger": "warn",
        "no-dupe-class-members": "error",
        "no-dupe-else-if": "error",
        "no-dupe-keys": "error",
        "no-duplicate-case": "error",
        "no-duplicate-imports": [
          "error",
          {
            includeExports: true
          }
        ],
        "no-empty-character-class": "error",
        "no-empty-pattern": "error",
        "no-ex-assign": "error",
        "no-fallthrough": "error",
        "no-func-assign": "error",
        "no-import-assign": "error",
        "no-inner-declarations": "error",
        "no-invalid-regexp": "error",
        "no-irregular-whitespace": "error",
        "no-loss-of-precision": "error",
        "no-misleading-character-class": "error",
        "no-new-native-nonconstructor": "warn",
        "no-obj-calls": "error",
        "no-promise-executor-return": "error",
        "no-prototype-builtins": "error",
        "no-self-assign": "error",
        "no-self-compare": "error",
        "no-setter-return": "error",
        "no-sparse-arrays": "error",
        "no-template-curly-in-string": "error",
        "no-this-before-super": "error",
        "no-unassigned-vars": "error",
        "no-undef": "error",
        "no-unexpected-multiline": "off",
        "no-unmodified-loop-condition": "warn",
        "no-unreachable": "error",
        "no-unreachable-loop": "error",
        "no-unsafe-finally": "error",
        "no-unsafe-negation": "error",
        "no-unsafe-optional-chaining": "error",
        "no-unused-private-class-members": "warn",
        "no-unused-vars": [
          "error",
          {
            // `using _lock = acquire()` is used by being disposed.
            ignoreUsingDeclarations: true
          }
        ],
        "no-use-before-define": [
          "warn",
          {
            functions: false
          }
        ],
        "no-useless-assignment": "error",
        "no-useless-backreference": "error",
        "use-isnan": "error",
        "valid-typeof": "error",
        "accessor-pairs": "error",
        "arrow-body-style": ["error", "as-needed"],
        "block-scoped-var": "error",
        "capitalized-comments": "off",
        "class-methods-use-this": "off",
        complexity: "off",
        "@typescript-eslint/consistent-return": "off",
        curly: ["error", "multi-line"],
        "default-case": "error",
        "default-case-last": "error",
        "default-param-last": "error",
        "@typescript-eslint/dot-notation": [
          "error",
          {
            allowKeywords: true
          }
        ],
        eqeqeq: ["error", "smart"],
        "func-name-matching": "off",
        "func-names": "off",
        "func-style": [
          "error",
          "declaration",
          {
            allowArrowFunctions: true,
            // `const plugin: Plugin = function () { this.… }`: a declaration can carry neither the type nor the typed `this`.
            allowTypeAnnotation: true
          }
        ],
        "grouped-accessor-pairs": "error",
        "guard-for-in": "error",
        "id-denylist": "off",
        "id-match": "off",
        "id-length": "off",
        "init-declarations": "off",
        "logical-assignment-operators": [
          "error",
          "always",
          {
            enforceForIfStatements: true
          }
        ],
        "max-classes-per-file": "off",
        "max-depth": "off",
        "max-lines": "off",
        "max-lines-per-function": "off",
        "max-nested-callbacks": "off",
        "max-params": "off",
        "max-statements": "off",
        "new-cap": [
          "warn",
          {
            newIsCap: true,
            // Diagnostic catalogues are called by their code: `diagnostics.E1001(…)`.
            capIsNewExceptionPattern: "^diagnostics\\."
          }
        ],
        "no-alert": "error",
        "no-array-constructor": "off",
        "no-bitwise": "off",
        "no-caller": "error",
        "no-case-declarations": "error",
        "no-console": "warn",
        "no-continue": "off",
        "no-delete-var": "error",
        "no-div-regex": "error",
        "no-else-return": "error",
        "no-empty": "error",
        "no-empty-function": [
          "error",
          {
            allow: ["arrowFunctions", "constructors"]
          }
        ],
        "no-empty-static-block": "error",
        "no-eq-null": "off",
        "no-eval": "error",
        "no-extend-native": "error",
        "no-extra-bind": "error",
        "no-extra-boolean-cast": "error",
        "no-extra-label": "error",
        "no-global-assign": "error",
        "no-implicit-coercion": "off",
        "no-implicit-globals": "off",
        "no-implied-eval": "error",
        "no-inline-comments": "off",
        "no-iterator": "error",
        "no-label-var": "error",
        "no-labels": "error",
        "no-lone-blocks": "error",
        "no-lonely-if": "error",
        "no-loop-func": "error",
        "no-magic-numbers": "off",
        "no-multi-assign": "error",
        "no-multi-str": "error",
        "no-negated-condition": "error",
        "no-nested-ternary": "off",
        "no-new": "error",
        "no-new-func": "error",
        "no-new-wrappers": "error",
        "no-nonoctal-decimal-escape": "error",
        "no-object-constructor": "error",
        "no-param-reassign": "error",
        "no-plusplus": "off",
        "no-proto": "error",
        "no-redeclare": "off",
        "no-regex-spaces": "error",
        "no-restricted-exports": "off",
        "no-restricted-globals": "off",
        "no-restricted-imports": "off",
        "no-restricted-properties": "off",
        "no-return-assign": ["error", "always"],
        "no-script-url": "error",
        "no-sequences": "error",
        "no-shadow": "error",
        "no-shadow-restricted-names": "error",
        "no-ternary": "off",
        "no-throw-literal": "error",
        "no-undefined": "off",
        "no-underscore-dangle": "off",
        "no-unneeded-ternary": "error",
        "no-unused-expressions": "off",
        "no-unused-labels": "error",
        "no-useless-call": "error",
        "no-useless-catch": "error",
        "no-useless-computed-key": "error",
        "no-useless-concat": "error",
        "no-useless-constructor": "error",
        "no-useless-escape": "error",
        "no-useless-rename": "error",
        "no-useless-return": "error",
        "no-var": "error",
        "no-void": "off",
        "no-warning-comments": "off",
        "no-with": "error",
        "object-shorthand": ["error", "properties"],
        "one-var": ["error", "never"],
        "operator-assignment": ["error", "always"],
        "prefer-arrow-callback": "error",
        "prefer-const": "off",
        "prefer-destructuring": "off",
        "prefer-exponentiation-operator": "error",
        "prefer-named-capture-group": "warn",
        "prefer-numeric-literals": "error",
        "prefer-object-has-own": "error",
        "prefer-object-spread": "error",
        "prefer-promise-reject-errors": "error",
        "prefer-regex-literals": "error",
        "prefer-rest-params": "error",
        "prefer-spread": "error",
        "prefer-template": "error",
        "preserve-caught-error": "error",
        radix: "error",
        "require-await": "error",
        "require-unicode-regexp": "off",
        "require-yield": "error",
        "sort-imports": "off",
        "sort-keys": "off",
        "sort-vars": "off",
        "symbol-description": "error",
        "vars-on-top": "error",
        yoda: "error",
        "unicode-bom": "off",
        "oxc/approx-constant": "error",
        "oxc/bad-array-method-on-arguments": "error",
        "oxc/bad-char-at-comparison": "error",
        "oxc/bad-comparison-sequence": "error",
        "oxc/bad-match-all-arg": "error",
        "oxc/bad-min-max-func": "error",
        "oxc/bad-object-literal-comparison": "error",
        "oxc/bad-replace-all-arg": "error",
        "oxc/const-comparisons": "error",
        "oxc/double-comparisons": "warn",
        "oxc/erasing-op": "error",
        "oxc/misrefactored-assign-op": "error",
        "oxc/missing-throw": "error",
        "oxc/no-accumulating-spread": "error",
        "oxc/no-const-enum": "error",
        "oxc/no-this-in-exported-function": "error",
        "oxc/number-arg-out-of-range": "error",
        "oxc/only-used-in-recursion": "warn",
        "oxc/uninvoked-array-callback": "error",
        "unicorn/consistent-assert": "warn",
        "unicorn/consistent-date-clone": "warn",
        "unicorn/consistent-empty-array-spread": "warn",
        "unicorn/consistent-function-scoping": "warn",
        // Off: rejects a `name` written as a template literal.
        "unicorn/custom-error-definition": "off",
        "unicorn/error-message": "error",
        "unicorn/new-for-builtins": "warn",
        "unicorn/no-abusive-eslint-disable": "warn",
        "unicorn/no-accessor-recursion": "error",
        "unicorn/no-array-fill-with-reference-type": "error",
        "unicorn/no-array-method-this-argument": "warn",
        "unicorn/no-array-reverse": "warn",
        "unicorn/no-array-sort": "warn",
        "unicorn/no-await-in-promise-methods": "error",
        "unicorn/no-confusing-array-with": "error",
        "unicorn/no-console-spaces": "error",
        "unicorn/no-empty-file": "warn",
        "unicorn/no-instanceof-array": "error",
        "unicorn/no-instanceof-builtins": "warn",
        "unicorn/no-invalid-fetch-options": "error",
        "unicorn/no-invalid-remove-event-listener": "error",
        "unicorn/no-length-as-slice-end": "warn",
        "unicorn/no-lonely-if": "warn",
        "unicorn/no-magic-array-flat-depth": "warn",
        "unicorn/no-negation-in-equality-check": "error",
        "unicorn/no-new-array": "warn",
        "unicorn/no-new-buffer": "error",
        "unicorn/no-object-as-default-parameter": "error",
        "unicorn/no-single-promise-in-promise-methods": "warn",
        "unicorn/no-thenable": "error",
        "unicorn/no-unnecessary-array-flat-depth": "warn",
        "unicorn/no-unnecessary-array-splice-count": "warn",
        "unicorn/no-unnecessary-await": "warn",
        "unicorn/no-unnecessary-slice-end": "warn",
        "unicorn/no-unreadable-iife": "warn",
        "unicorn/no-useless-collection-argument": "warn",
        "unicorn/no-useless-error-capture-stack-trace": "warn",
        "unicorn/no-useless-fallback-in-spread": "warn",
        "unicorn/no-useless-length-check": "warn",
        // Off: its fix leaves an `async` function without `await`, which `require-await` reports and `promise-function-async` forbids undoing.
        "unicorn/no-useless-promise-resolve-reject": "off",
        "unicorn/no-useless-spread": "warn",
        "unicorn/no-useless-switch-case": "warn",
        "unicorn/numeric-separators-style": [
          "warn",
          {
            // Never group hex: code points, colors and masks are read whole, and the fix groups odd lengths unevenly.
            hexadecimal: {
              minimumDigits: 99,
              groupLength: 2
            }
          }
        ],
        "unicorn/prefer-array-find": "warn",
        "unicorn/prefer-array-flat": "warn",
        "unicorn/prefer-array-flat-map": "warn",
        "unicorn/prefer-array-index-of": "warn",
        "unicorn/prefer-array-some": "warn",
        "unicorn/prefer-at": "error",
        "unicorn/prefer-bigint-literals": "warn",
        "unicorn/prefer-blob-reading-methods": "warn",
        "unicorn/prefer-class-fields": "warn",
        "unicorn/prefer-classlist-toggle": "warn",
        "unicorn/prefer-date-now": "warn",
        "unicorn/prefer-default-parameters": "warn",
        // Off: `append` returns nothing, so its fix breaks code that uses the node `appendChild` returns.
        "unicorn/prefer-dom-node-append": "off",
        "unicorn/prefer-dom-node-dataset": "warn",
        "unicorn/prefer-dom-node-remove": "warn",
        "unicorn/prefer-import-meta-properties": "warn",
        "unicorn/prefer-keyboard-event-key": "error",
        "unicorn/prefer-logical-operator-over-ternary": "warn",
        "unicorn/prefer-math-min-max": "warn",
        "unicorn/prefer-modern-dom-apis": "warn",
        "unicorn/prefer-modern-math-apis": "warn",
        "unicorn/prefer-module": "warn",
        "unicorn/prefer-native-coercion-functions": "warn",
        "unicorn/prefer-negative-index": "warn",
        "unicorn/prefer-node-protocol": "warn",
        "unicorn/prefer-object-from-entries": "warn",
        "unicorn/prefer-optional-catch-binding": "warn",
        "unicorn/prefer-prototype-methods": "warn",
        "unicorn/prefer-regexp-test": "warn",
        "unicorn/prefer-response-static-json": "error",
        "unicorn/prefer-set-size": "warn",
        "unicorn/prefer-string-replace-all": "warn",
        "unicorn/prefer-string-slice": "warn",
        "unicorn/prefer-string-starts-ends-with": "warn",
        "unicorn/prefer-string-trim-start-end": "warn",
        "unicorn/prefer-structured-clone": "warn",
        "unicorn/prefer-type-error": "warn",
        "unicorn/relative-url-style": ["warn", "always"],
        "unicorn/require-array-join-separator": "warn",
        "unicorn/require-module-attributes": "warn",
        "unicorn/require-number-to-fixed-digits-argument": "warn",
        "unicorn/switch-case-braces": "warn",
        "unicorn/switch-case-break-position": "warn",
        "unicorn/throw-new-error": "warn"
      }
    },
    {
      files: TEST_FILES,
      rules: {
        "no-console": "off"
      }
    },
    {
      // Node-shaped files: build/tooling scripts, standalone `.mjs`/`.cjs`
      // tooling, and config files. These run in Node, so enable Node globals
      // (`process`, `__dirname`, `URL`, …) to stop `no-undef` from firing, and
      // allow `console` since logging is the point of a script. Scoped here, so
      // `src/**` keeps `builtin`-only globals and the `no-console: warn` default.
      files: [
        "scripts/**",
        "**/*.{mjs,cjs}",
        "**/*.config.{js,ts,mjs,mts,cjs,cts}"
      ],
      env: {
        node: true
      },
      rules: {
        "no-console": "off"
      }
    }
  ]
};

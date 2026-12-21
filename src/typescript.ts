import type { OxlintConfig } from "vite-plus/lint";
import { TEST_FILES } from "./globs.js";

/**
 * TypeScript rules from the `typescript` plugin that do **not** require type
 * information (syntactic/AST-only). These are safe to run without a typed
 * program, so they live separately from {@link "./type-aware".typeAware}.
 *
 * Two overrides cooperate here:
 * - `**\/*.{ts,mts,cts,tsx}` enables the `@typescript-eslint/*` rules and
 *   re-tunes the core rules from {@link "./base".base} that need different
 *   options in TypeScript. Oxlint has no separate "extension" rules such as
 *   `@typescript-eslint/no-shadow`: its core rules understand TypeScript, so
 *   the TypeScript settings go on the core name. Turning the core name off
 *   "in favour of the typed variant", as the ESLint config did, disables the
 *   rule outright. Only two core rules are off here because they are wrong for
 *   TypeScript: `no-undef` (the compiler resolves identifiers) and
 *   `no-duplicate-imports` (a type import beside a value import is legitimate;
 *   `import/no-duplicates` covers real duplicates).
 * - {@link "./globs".TEST_FILES} relaxes the explicit return-type rules
 *   (`explicit-function-return-type`, `explicit-module-boundary-types`) in tests.
 */
export const typescript: OxlintConfig = {
  plugins: ["typescript"],
  overrides: [
    {
      files: ["**/*.{ts,mts,cts,tsx}"],
      rules: {
        "@typescript-eslint/adjacent-overload-signatures": "error",
        "@typescript-eslint/array-type": [
          "error",
          {
            default: "array-simple"
          }
        ],
        "@typescript-eslint/ban-tslint-comment": "error",
        "@typescript-eslint/class-literal-property-style": "off",
        "@typescript-eslint/consistent-generic-constructors": "error",
        "@typescript-eslint/consistent-indexed-object-style": "off",
        "@typescript-eslint/consistent-type-assertions": [
          "error",
          {
            assertionStyle: "as"
          }
        ],
        "@typescript-eslint/consistent-type-definitions": [
          "error",
          "interface"
        ],
        "@typescript-eslint/no-confusing-non-null-assertion": "error",
        "@typescript-eslint/no-inferrable-types": [
          "warn",
          {
            ignoreParameters: true,
            ignoreProperties: true
          }
        ],
        "@typescript-eslint/prefer-for-of": "warn",
        "@typescript-eslint/prefer-function-type": "off",
        "@typescript-eslint/ban-ts-comment": "off",
        "@typescript-eslint/consistent-type-imports": "error",
        "@typescript-eslint/explicit-function-return-type": [
          "warn",
          {
            // Since Oxlint 1.95 the rule also reports methods of a returned object, even when the enclosing function's return type already fixes theirs. This leaves function expressions to that type and still covers variables, declarations, class members and default exports.
            allowExpressions: true
          }
        ],
        "@typescript-eslint/explicit-module-boundary-types": ["warn"],
        "@typescript-eslint/no-duplicate-enum-values": "error",
        "@typescript-eslint/no-dynamic-delete": "warn",
        "@typescript-eslint/no-empty-object-type": [
          "warn",
          {
            allowInterfaces: "with-single-extends"
          }
        ],
        "@typescript-eslint/no-explicit-any": [
          "warn",
          {
            ignoreRestArgs: true
          }
        ],
        "@typescript-eslint/no-extra-non-null-assertion": "error",
        "@typescript-eslint/no-extraneous-class": "off",
        "@typescript-eslint/no-import-type-side-effects": "error",
        "@typescript-eslint/no-invalid-void-type": "warn",
        "@typescript-eslint/no-misused-new": "error",
        "@typescript-eslint/no-namespace": [
          "error",
          {
            allowDeclarations: true,
            allowDefinitionFiles: true
          }
        ],
        "@typescript-eslint/no-non-null-asserted-nullish-coalescing": "error",
        "@typescript-eslint/no-non-null-asserted-optional-chain": "error",
        "@typescript-eslint/no-non-null-assertion": "off",
        "@typescript-eslint/no-require-imports": "warn",
        "@typescript-eslint/no-restricted-types": "off",
        "@typescript-eslint/no-this-alias": "error",
        "@typescript-eslint/no-unnecessary-parameter-property-assignment":
          "warn",
        "@typescript-eslint/no-unnecessary-type-constraint": "warn",
        "@typescript-eslint/no-unsafe-declaration-merging": "error",
        "@typescript-eslint/no-unsafe-function-type": "error",
        "@typescript-eslint/no-useless-empty-export": "error",
        "@typescript-eslint/no-wrapper-object-types": "warn",
        "@typescript-eslint/parameter-properties": "off",
        "@typescript-eslint/prefer-as-const": "warn",
        "@typescript-eslint/prefer-enum-initializers": "error",
        "@typescript-eslint/prefer-literal-enum-member": "error",
        "@typescript-eslint/prefer-namespace-keyword": "off",
        "@typescript-eslint/prefer-ts-expect-error": "warn",
        "@typescript-eslint/triple-slash-reference": [
          "error",
          {
            types: "prefer-import"
          }
        ],
        "@typescript-eslint/unified-signatures": "off",
        "class-methods-use-this": [
          "warn",
          {
            ignoreOverrideMethods: true,
            ignoreClassesWithImplements: "public-fields"
          }
        ],
        // `switch-exhaustiveness-check` covers both: a `default` would hide a missing case, and listing every case beside one is deliberate.
        "default-case": "off",
        "unicorn/no-useless-switch-case": "off",
        "default-param-last": "error",
        "@typescript-eslint/dot-notation": "off",
        "init-declarations": "off",
        "max-params": "off",
        "no-array-constructor": "off",
        "no-dupe-class-members": "error",
        "no-duplicate-imports": "off",
        "no-loop-func": "error",
        "no-magic-numbers": "off",
        "no-restricted-imports": "off",
        "no-shadow": "error",
        "no-undef": "off",
        "no-unused-expressions": "off",
        "no-unused-vars": [
          "error",
          {
            vars: "local",
            args: "none",
            ignoreRestSiblings: true,
            ignoreUsingDeclarations: true
          }
        ],
        "no-use-before-define": [
          "warn",
          {
            functions: true,
            classes: true
          }
        ],
        "no-useless-constructor": "error"
      }
    },
    {
      files: TEST_FILES,
      rules: {
        // Tests don't need explicit return-type annotations. Relax both sibling
        // rules together — `explicit-module-boundary-types` is the
        // exported-function variant and would otherwise still fire on the
        // `export const`-style helpers/benches that `TEST_FILES` now covers.
        "@typescript-eslint/explicit-function-return-type": "off",
        "@typescript-eslint/explicit-module-boundary-types": "off"
      }
    }
  ]
};

import type { OxlintConfig } from "vite-plus/lint";
import { describe, expect, it } from "vite-plus/test";
import tsconfig from "../tsconfig.base.json" with { type: "json" };
import {
  base,
  imports,
  lint,
  mergeLint,
  next,
  promise,
  react,
  typeAware,
  typescript,
  vitest
} from "../index.js";
import { fired, lintFixture } from "./lintFixture.js";

const collectRuleNames = (config: OxlintConfig): string[] => {
  const names: string[] = [];
  if (config.rules) names.push(...Object.keys(config.rules));
  for (const override of config.overrides ?? []) {
    if (override.rules) names.push(...Object.keys(override.rules));
  }
  return names;
};

const collectGlobs = (config: OxlintConfig): string[] =>
  (config.overrides ?? []).flatMap((override) => override.files);

// The same module, with or without type annotations: an unused variable, a
// loose comparison and a Node global.
const source = (annotation: string): string =>
  `export const run = (input${annotation})${annotation} => {
  const unused = 1;
  if (input == 3) return 0;
  return Number(process.env.X);
};
`;

describe("mergeLint", () => {
  it("unions and de-duplicates plugins so composing fragments never drops a base plugin", () => {
    // Oxlint *replaces* the plugin set when `plugins` is present, so a naive
    // last-writer-wins merge would silently lose the `import` plugin here.
    const merged = mergeLint(
      { plugins: ["oxc", "import"] },
      { plugins: ["import", "typescript"] }
    );

    expect(merged.plugins).toStrictEqual(["oxc", "import", "typescript"]);
  });

  it("concatenates overrides in argument order because later overrides win for shared files", () => {
    const merged = mergeLint(
      { overrides: [{ files: ["*.ts"], rules: { eqeqeq: "error" } }] },
      { overrides: [{ files: ["*.ts"], rules: { eqeqeq: "off" } }] }
    );

    expect(merged.overrides).toStrictEqual([
      { files: ["*.ts"], rules: { eqeqeq: "error" } },
      { files: ["*.ts"], rules: { eqeqeq: "off" } }
    ]);
  });

  it("shallow-merges rules so a later fragment can override an earlier rule's setting", () => {
    const merged = mergeLint(
      { rules: { eqeqeq: "error", "no-console": "warn" } },
      { rules: { "no-console": "off" } }
    );

    expect(merged.rules).toStrictEqual({
      eqeqeq: "error",
      "no-console": "off"
    });
  });

  it("omits fields that no fragment defines to keep the output minimal", () => {
    const merged = mergeLint({ rules: { eqeqeq: "error" } });

    expect(merged.plugins).toBeUndefined();
    expect(merged.overrides).toBeUndefined();
  });

  it("leaves the fragments it merges untouched, since they are shared exports", () => {
    // The merge extends its accumulator in place. If a fragment ever became
    // that accumulator, composing `lint` would rewrite `base` for everyone
    // importing it afterwards.
    const first: OxlintConfig = {
      plugins: ["oxc"],
      rules: { eqeqeq: "error" }
    };
    const second: OxlintConfig = {
      plugins: ["import"],
      rules: { eqeqeq: "off" }
    };

    mergeLint(first, second);

    expect(first).toStrictEqual({
      plugins: ["oxc"],
      rules: { eqeqeq: "error" }
    });
    expect(second).toStrictEqual({
      plugins: ["import"],
      rules: { eqeqeq: "off" }
    });
  });
});

describe("default exports", () => {
  it("assembles a lint config that wires up every scoped plugin", () => {
    // Guards the composition order/coverage the root config depends on: if a
    // scoped fragment stops contributing its plugin, this fails.
    expect(lint.plugins).toStrictEqual([
      "oxc",
      "unicorn",
      "import",
      "promise",
      "typescript",
      "vitest"
    ]);
    expect(lint.options).toStrictEqual({ typeAware: true, typeCheck: true });
  });

  it("excludes framework scopes from the default lint so it stays library-generic", () => {
    // react/next are opt-in; the default must not pull them in implicitly.
    expect(lint.plugins).not.toContain("react");
    expect(lint.plugins).not.toContain("nextjs");
  });
});

describe("framework scopes", () => {
  it("react bundles the react, react-perf, and jsx-a11y plugins", () => {
    expect(react.plugins).toStrictEqual(["react", "react-perf", "jsx-a11y"]);
  });

  it("relaxes the default-export ban for Next route files via the imports scope", () => {
    // Why this matters: imports warns on `import/no-default-export`, but Next
    // route files (app/, pages/) MUST default-export. The exception lives in
    // `imports` (so it applies without the `next` rule scope) and must use the
    // `import/` prefix oxlint actually registers — `import-x/` is a silent
    // no-op. This guards both the location and the prefix.
    const routeOverride = lint.overrides?.findLast((override) =>
      override.files.some((glob) => glob.includes("app/"))
    );

    expect(routeOverride?.rules?.["import/no-default-export"]).toBe("off");
  });
});

describe("rule-name prefixes", () => {
  // Oxlint registers plugin rules under specific prefixes (e.g. `import/`, NOT
  // `import-x/`). A wrong prefix is not an error — oxlint silently drops the
  // rule — so this contract test is the only thing that catches the class of
  // bug where a rule is configured but never fires. Derived from oxlint's
  // config schema; regenerate via:
  //   grep -oE '"[a-z0-9@-]+/[a-z0-9-]+"' node_modules/oxlint/dist/index.d.ts
  const KNOWN_PLUGIN_PREFIXES = new Set([
    "@typescript-eslint",
    "eslint",
    "import",
    "jest",
    "jsdoc",
    "jsx-a11y",
    "nextjs",
    "node",
    "oxc",
    "promise",
    "react",
    "react-perf",
    "typescript",
    "unicorn",
    "vitest",
    "vue"
  ]);

  const fragments: [string, OxlintConfig][] = [
    ["base", base],
    ["imports", imports],
    ["promise", promise],
    ["typescript", typescript],
    ["typeAware", typeAware],
    ["vitest", vitest],
    ["react", react],
    ["next", next]
  ];

  it.each(fragments)(
    "every rule in %s uses a prefix oxlint recognizes",
    (_name, fragment) => {
      // Bare names (no slash) are core ESLint rules, always valid; only check
      // prefixed names. Collect any offenders so a failure names them, and so
      // there's no conditional inside the assertion.
      const unknownPrefixed = collectRuleNames(fragment)
        .filter((ruleName) => ruleName.includes("/"))
        .filter(
          (ruleName) =>
            !KNOWN_PLUGIN_PREFIXES.has(ruleName.slice(0, ruleName.indexOf("/")))
        );

      // An empty array means every prefixed rule maps to a real oxlint plugin.
      // A non-empty array lists the rules oxlint would silently ignore.
      expect(unknownPrefixed).toStrictEqual([]);
    }
  );

  it("specifically guards against the import-x/ regression", () => {
    // The original bug: every import rule used `import-x/` (from
    // eslint-plugin-import-x) instead of oxlint's native `import/`.
    const importRules = collectRuleNames(imports);
    expect(importRules.some((name) => name.startsWith("import-x/"))).toBe(
      false
    );
    expect(importRules.some((name) => name.startsWith("import/"))).toBe(true);
  });
});

describe("override file globs", () => {
  // oxlint silently ignores extglob patterns like `?(x)` / `@(...)` in
  // `overrides[].files` (oxc#21525) — the whole override is dropped with no
  // error, so the scoped rules never apply. Brace expansion ({js,ts,...}) is
  // the supported equivalent. This guards every fragment's override globs
  // against reintroducing extglob, which is as silent as the import-x/ bug.
  const fragments: [string, OxlintConfig][] = [
    ["base", base],
    ["imports", imports],
    ["typescript", typescript],
    ["typeAware", typeAware],
    ["vitest", vitest],
    ["react", react],
    ["next", next]
  ];

  it.each(fragments)(
    "%s uses no extglob (?()/@()) patterns oxlint ignores",
    (_name, fragment) => {
      for (const glob of collectGlobs(fragment)) {
        expect(
          glob,
          `glob "${glob}" uses an extglob group oxlint silently drops; use brace expansion`
        ).not.toMatch(/[?@!*+]\(/);
      }
    }
  );
});

describe("base tsconfig", () => {
  // Static JSON asset; no behavior to run. One guard against the realistic
  // regression — a hygiene flag silently dropped from the published base.
  it("keeps strict mode and the hygiene flags on", () => {
    expect(tsconfig.compilerOptions).toMatchObject({
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
      noImplicitReturns: true,
      noImplicitOverride: true,
      verbatimModuleSyntax: true
    });
  });
});

// Behavioral tests: run oxlint against fixtures through the real resolver, so a
// rule landing on the wrong files (scoping) or an override that loses because
// of ordering (precedence) actually fails the test — unlike asserting config
// literals, which only restates the source. These use syntactic rules and
// compose without `typeAware`, so fixtures stay program-free (no @types/node or
// tsconfig coupling) and isolate the override behaviour under test.
describe("test-file scoping + override ordering (behavioral)", () => {
  // typescript sets the explicit return-type rules to `warn`, then its own test
  // override sets them `off`. Linting the typescript fragment alone exercises
  // that the later test-scoped override wins, and that the broadened TEST_FILES
  // globs (spec + bench + __tests__) all match.
  const diagnostics = lintFixture(typescript, {
    "src/app.ts": `export const f = () => 1;\n`,
    "src/app.spec.ts": `export const f = () => 1;\n`,
    "perf.bench.ts": `export const f = () => 1;\n`,
    "src/__tests__/helpers/cap.ts": `export const f = () => 1;\n`
  });

  it("fires both explicit return-type rules in src", () => {
    expect(
      fired(diagnostics, "explicit-function-return-type", "src/app.ts")
    ).toBe(true);
    // Sibling rule (exported-function variant) must fire too.
    expect(
      fired(diagnostics, "explicit-module-boundary-types", "src/app.ts")
    ).toBe(true);
  });

  it.each(["app.spec.ts", "perf.bench.ts", "helpers/cap.ts"])(
    "relaxes both explicit return-type rules for %s",
    (testFile) => {
      expect(
        fired(diagnostics, "explicit-function-return-type", testFile)
      ).toBe(false);
      expect(
        fired(diagnostics, "explicit-module-boundary-types", testFile)
      ).toBe(false);
    }
  );
});

describe("node-shaped files (behavioral)", () => {
  // base alone (no typeAware), so an undefined `process` surfaces as the
  // no-undef LINT rule rather than a TS-program error.
  const diagnostics = lintFixture(base, {
    "src/app.js": `export const x = process.env.NODE_ENV;\n`,
    "scripts/run.mjs": `console.log(process.argv);\n`,
    "tool.cjs": `console.log(process.cwd());\n`
  });

  it("leaves src on builtin-only globals (no-undef fires on process)", () => {
    expect(fired(diagnostics, "no-undef", "src/app.js")).toBe(true);
  });

  it.each(["scripts/run.mjs", "tool.cjs"])(
    "enables Node env + allows console for %s",
    (nodeFile) => {
      expect(fired(diagnostics, "no-undef", nodeFile)).toBe(false);
      expect(fired(diagnostics, "no-console", nodeFile)).toBe(false);
    }
  );
});

describe("property-based test relaxations (behavioral)", () => {
  // The vitest fragment must silence the conditional rules on test files so
  // property-based suites (fast-check) can branch on generated input inside the
  // property callback — the conditional adapting to randomized data is the test.
  const diagnostics = lintFixture(vitest, {
    "prop.spec.ts": `import { it, expect } from "vitest";
it("p", () => {
  const xs: number[] = [];
  if (Math.random() > 0.5) {
    xs.push(1);
    expect(xs).toContain(1);
  }
  expect(xs).toBeDefined();
});
`
  });

  it.each(["no-conditional-in-test", "no-conditional-expect"])(
    "relaxes vitest/%s for property-based test code",
    (rule) => {
      expect(fired(diagnostics, rule, "prop.spec.ts")).toBe(false);
    }
  );
});

describe("vitest plugin scoping (behavioral)", () => {
  // A test with no expect() call trips expect-expect. These guard the fix for
  // the consumer-override bug: the vitest plugin is enabled at the top level so
  // a consumer's own override can disable a vitest rule, but the rules are kept
  // off outside test files so the global plugin doesn't leak onto source.
  const noExpect = `import { it } from "vitest";\nit("t", () => {\n  const x = 1;\n});\n`;

  it("does not fire vitest rules on non-test source", () => {
    // expect-expect is on by default once the plugin is active; it must be
    // suppressed for src so enabling the plugin globally doesn't leak.
    const diagnostics = lintFixture(vitest, { "app.ts": noExpect });
    expect(fired(diagnostics, "expect-expect", "app.ts")).toBe(false);
  });

  it("fires vitest rules on test files", () => {
    const diagnostics = lintFixture(vitest, { "app.spec.ts": noExpect });
    expect(fired(diagnostics, "expect-expect", "app.spec.ts")).toBe(true);
  });

  it("lets a consumer override disable a vitest rule on test files", () => {
    // The bug: with the plugin enabled only inside the preset's override, a
    // consumer override couldn't disable the rule (no plugin in its scope), so
    // this fired despite the later `off`. Top-level plugin fixes it.
    const consumer = mergeLint(vitest, {
      overrides: [
        {
          files: ["**/*.spec.{ts,tsx}"],
          rules: { "vitest/expect-expect": "off" }
        }
      ]
    });
    const diagnostics = lintFixture(consumer, { "app.spec.ts": noExpect });
    expect(fired(diagnostics, "expect-expect", "app.spec.ts")).toBe(false);
  });
});

describe("core rules reach TypeScript (behavioral)", () => {
  // `base` holds the core rule set and is meant for JavaScript AND TypeScript.
  // It once targeted `.js` only, and a leftover ESLint-era override then turned
  // the TypeScript-aware core rules (`no-unused-vars`, `no-shadow`, …) off for
  // `.ts`, so TypeScript sources ran with almost no core rules at all. The same
  // mistakes in both languages must produce the same diagnostics. Composed
  // without `typeAware`, per the note above.
  const diagnostics = lintFixture(mergeLint(base, typescript), {
    "src/app.js": source(""),
    "src/app.ts": source(": number")
  });

  it.each(["src/app.js", "src/app.ts"])(
    "applies the core rules to %s",
    (file) => {
      expect(fired(diagnostics, "eqeqeq", file)).toBe(true);
      expect(fired(diagnostics, "no-unused-vars", file)).toBe(true);
    }
  );

  it("leaves identifier resolution to the compiler in TypeScript", () => {
    // `no-undef` cannot see ambient types and globals; the type checker can.
    // It stays on for JavaScript, where nothing else catches a typo'd global.
    expect(fired(diagnostics, "no-undef", "src/app.js")).toBe(true);
    expect(fired(diagnostics, "no-undef", "src/app.ts")).toBe(false);
  });
});

describe("vendored Yarn release (behavioral)", () => {
  // `yarnPath` commits Yarn's bundle to `.yarn/releases/`. It opens with a
  // blanket `/* eslint-disable */`, the one thing `no-abusive-eslint-disable`
  // reports, so without the ignore every Yarn project carries a warning it
  // cannot fix. The same directive in project code must still be reported.
  const blanketDisable = `/* eslint-disable */\nmodule.exports = {};\n`;
  const diagnostics = lintFixture(base, {
    ".yarn/releases/yarn-4.19.0.cjs": blanketDisable,
    "tool.cjs": blanketDisable
  });

  it("skips the bundle Yarn vendors into the repository", () => {
    expect(
      diagnostics.filter(({ filename }) => filename.includes(".yarn/"))
    ).toStrictEqual([]);
  });

  it("still reports a blanket disable in project code", () => {
    expect(fired(diagnostics, "no-abusive-eslint-disable", "tool.cjs")).toBe(
      true
    );
  });
});

describe("relative URL style (behavioral)", () => {
  // `new URL("./file", import.meta.url)` is how ESM code locates a sibling
  // file, and bundlers pattern-match that exact shape to emit assets. The rule
  // is set to require the `./` prefix; its default would strip it.
  const diagnostics = lintFixture(base, {
    "src/prefixed.js": `export const a = new URL("./data.json", import.meta.url);\n`,
    "src/bare.js": `export const a = new URL("data.json", import.meta.url);\n`
  });

  it("accepts the `./` form", () => {
    expect(fired(diagnostics, "relative-url-style", "src/prefixed.js")).toBe(
      false
    );
  });

  it("reports the bare form", () => {
    expect(fired(diagnostics, "relative-url-style", "src/bare.js")).toBe(true);
  });
});

describe("explicit return types (behavioral)", () => {
  // A return type on the outer function already types the methods it returns, so asking for it again is noise. The outer function itself must still state one.
  const diagnostics = lintFixture(mergeLint(base, typescript), {
    "src/typed.ts": `interface Emitter { on: (listener: () => void) => void }
export const createEmitter = (): Emitter => ({
  on: (listener) => { listener(); }
});
`,
    "src/untyped.ts": `export const createCount = () => 1;
`
  });

  it("asks for a return type once, on the function that defines the shape", () => {
    const rule = "explicit-function-return-type";
    expect(fired(diagnostics, rule, "src/typed.ts")).toBe(false);
    expect(fired(diagnostics, rule, "src/untyped.ts")).toBe(true);
  });
});

describe("switch statements (behavioral)", () => {
  // TypeScript proves a switch exhaustive, and a `default` would hide a case added later. JavaScript has no such check, so it still needs one.
  const body = `{
  switch (kind) {
    case "a":
      return 1;
    case "b":
      return 2;
  }
};
`;
  const diagnostics = lintFixture(mergeLint(base, typescript), {
    "src/kind.ts": `export const rank = (kind: "a" | "b"): number => ${body}`,
    "src/kind.js": `export const rank = (kind) => ${body}`
  });

  it("requires a default case only where the compiler can't check for one", () => {
    expect(fired(diagnostics, "default-case", "src/kind.ts")).toBe(false);
    expect(fired(diagnostics, "default-case", "src/kind.js")).toBe(true);
  });
});

describe("deliberate patterns the shared options allow (behavioral)", () => {
  // Each pair is a pattern consumer projects had to silence by hand, beside the mistake the same rule still has to catch. Composed without `typeAware`, per the note above.
  const diagnostics = lintFixture(mergeLint(base, typescript, vitest), {
    "src/using.ts": `export const run = (acquire: () => Disposable): void => {
  using _lock = acquire();
};
`,
    "src/unused.ts": `export const run = (): number => {
  const unused = 1;
  return 2;
};
`,
    "src/typedFunction.ts": `type Plugin = (this: { name: string }) => string;
export const plugin: Plugin = function () {
  return this.name;
};
`,
    "src/untypedFunction.ts": `export const plugin = function (): number {
  return 1;
};
`,
    "src/diagnosticCode.ts": `declare const diagnostics: { E1001: () => void };
diagnostics.E1001();
`,
    "src/missingNew.ts": `declare const Widget: () => void;
Widget();
`,
    "src/hex.ts": `export const codePoint = 0xfa47;
`,
    "src/decimal.ts": `export const timeout = 60000;
`,
    "src/context.spec.ts": `import { describe, it } from "vite-plus/test";
describe("context", () => {
  it.concurrent("asserts", (ctx) => {
    ctx.expect(1).toBe(1);
  });
});
`,
    "src/empty.spec.ts": `import { describe, it } from "vite-plus/test";
describe("empty", () => {
  it("asserts nothing", () => {});
});
`
  });

  it.each([
    ["no-unused-vars", "using.ts", "unused.ts"],
    ["func-style", "typedFunction.ts", "untypedFunction.ts"],
    ["new-cap", "diagnosticCode.ts", "missingNew.ts"],
    ["numeric-separators-style", "hex.ts", "decimal.ts"],
    ["expect-expect", "context.spec.ts", "empty.spec.ts"]
  ])("%s accepts %s and still reports %s", (rule, allowed, reported) => {
    expect(fired(diagnostics, rule, `src/${allowed}`)).toBe(false);
    expect(fired(diagnostics, rule, `src/${reported}`)).toBe(true);
  });
});

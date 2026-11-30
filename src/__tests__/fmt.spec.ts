import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { OxfmtConfig } from "vite-plus/fmt";
import { describe, expect, it } from "vite-plus/test";
import { fmt } from "../index.js";

const require = createRequire(import.meta.url);
// oxfmt doesn't expose ./bin/oxfmt in its exports map, so resolve the package
// root via package.json and join the bin path from there.
const oxfmtBin = join(
  dirname(require.resolve("oxfmt/package.json")),
  "bin",
  "oxfmt"
);

/**
 * Run the REAL oxfmt with a given config over a set of fixture files and return
 * each file's contents afterwards. Like `lintFixture`, this exercises what the
 * formatter actually does with the config instead of re-asserting its literals.
 */
const formatFixture = (
  config: OxfmtConfig,
  files: Record<string, string>
): Record<string, string> => {
  const dir = mkdtempSync(join(tmpdir(), "saeris-configs-fmt-"));
  try {
    writeFileSync(join(dir, ".oxfmtrc.json"), JSON.stringify(config));
    for (const [relativePath, contents] of Object.entries(files)) {
      const full = join(dir, relativePath);
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, contents);
    }
    try {
      // The explicit `--config` matters: under `vp test`, oxfmt would otherwise
      // look for a `vite.config.ts` and ignore the fixture's `.oxfmtrc.json`.
      execFileSync(
        process.execPath,
        [oxfmtBin, "--config", ".oxfmtrc.json", ...Object.keys(files)],
        {
          cwd: dir,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"]
        }
      );
    } catch {
      // The exit code is deliberately not trusted. On Windows, oxfmt 0.79
      // exits 5 on roughly one run in five that touches an `.astro` file,
      // AFTER writing correct output. The assertions read the files instead: a
      // run that really failed leaves them unformatted and fails there.
    }
    return Object.fromEntries(
      Object.keys(files).map((relativePath) => [
        relativePath,
        readFileSync(join(dir, relativePath), "utf8")
      ])
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

describe("astro formatting (behavioral)", () => {
  // The fixture breaks the house style in both halves of the file (frontmatter
  // and template) so a pass proves the whole component went through the
  // formatter with the shared options.
  const component = `---\nconst  props = {title:'Hello',\n count:2,}\n---\n<h1   class='title'>{props.title}</h1>\n`;
  const script = `export const a = {b:1,\n c:2,}\n`;

  it("leaves .astro files alone by default", () => {
    // Astro formatting is opt-in until oxfmt's exit code is reliable on
    // Windows: a shared default would make `vp check` flaky in every Astro
    // project. The script file proves the run itself worked; only the
    // component is exempt.
    const formatted = formatFixture(fmt, {
      "src/Card.astro": component,
      "src/a.ts": script
    });

    expect(formatted["src/Card.astro"]).toBe(component);
    expect(formatted["src/a.ts"]).toBe(`export const a = { b: 1, c: 2 };\n`);
  });

  it("formats .astro files with the shared house style once a consumer opts in", () => {
    // The opt-in the README documents. Oxfmt skips `.astro` files silently
    // without it, so a typo'd or renamed option would go unnoticed.
    const formatted = formatFixture(
      { ...fmt, astro: true },
      { "src/Card.astro": component }
    );

    expect(formatted["src/Card.astro"]).toBe(
      `---\nconst props = { title: "Hello", count: 2 };\n---\n\n<h1 class="title">{props.title}</h1>\n`
    );
  });
});

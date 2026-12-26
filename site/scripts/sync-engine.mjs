// Brings in the docs, the OpenAPI document and the changelog, which live in the engine's repository. Nothing written
// here is committed. ENGINE_DIR names an engine checkout to read, so its docs can be seen before they are merged.
// Without it, the site takes docs-live, the branch the engine's releases publish their docs to.
import { execFileSync } from "node:child_process";
import { cpSync, globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repository = "https://github.com/open-geocode-rs/open-geocode";
const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const pages = join(site, "src/content/docs");

const clone = process.env.ENGINE_DIR ? undefined : mkdtempSync(join(tmpdir(), "og-docs-live-"));
const engine = clone ?? resolve(process.env.ENGINE_DIR ?? "");
try {
  if (clone) execFileSync("git", ["clone", "--quiet", "--single-branch", "--branch", "docs-live", repository, clone], { stdio: "inherit" });

  /** Adds the page's last change in the engine's history, and where to edit it, to its frontmatter. */
  const withSource = (/** @type {string} */ text, /** @type {string} */ file, /** @type {string | false} */ editUrl) => {
    const changed = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], { cwd: engine, encoding: "utf8" }).trim();
    const fields = [/^editUrl:/m.test(text.split("\n---", 1)[0]) ? "" : `editUrl: ${editUrl}\n`, changed && `lastUpdated: ${changed}\n`];
    return text.replace(/^---\n/, `---\n${fields.join("")}`);
  };

  rmSync(pages, { recursive: true, force: true });
  cpSync(join(engine, "docs"), pages, { recursive: true });
  for (const page of globSync("**/*.{md,mdx}", { cwd: pages })) {
    const text = readFileSync(join(pages, page), "utf8");
    writeFileSync(join(pages, page), withSource(text, `docs/${page}`, `${repository}/edit/main/docs/${page}`));
  }

  // The engine's release notes, as its release tooling writes them, under the docs page's own title.
  const notes = readFileSync(join(engine, "CHANGELOG.md"), "utf8").replace(/^# Changelog\s*\n/, "");
  const changelog = [
    "---",
    "title: Changelog",
    "description: Every OpenGeocode release, newest first, with its breaking changes, features and fixes.",
    "---",
    "",
    notes.trimStart(),
  ].join("\n");
  writeFileSync(join(pages, "changelog.md"), withSource(changelog, "CHANGELOG.md", false));

  cpSync(join(engine, "contract/openapi.json"), join(site, "src/data/openapi.json"));
} finally {
  if (clone) rmSync(clone, { recursive: true, force: true });
}

console.log(`Synced the docs, the OpenAPI document and the changelog from ${clone ? "docs-live" : engine}`);

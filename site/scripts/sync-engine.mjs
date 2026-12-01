// Site examples come from release Packs. Engine contract fixtures use synthetic records.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
// Default is the engine cloned beside this repo, not the pinned submodule: the site
// documents the engine as it is now, the submodule pins the VM runtime's version.
const engine = resolve(site, process.env.ENGINE_DIR ?? "../../open-geocode");
const contract = join(engine, "contract");

if (!existsSync(join(contract, "openapi.json"))) {
  console.error(`no contract at ${contract}; set ENGINE_DIR to an open-geocode checkout`);
  process.exit(1);
}

copyFileSync(join(contract, "openapi.json"), join(site, "src", "data", "openapi.json"));

// The engine's release notes, as written by its release tooling, under the docs page's own title.
const notes = readFileSync(join(engine, "CHANGELOG.md"), "utf8").replace(/^# Changelog\s*\n/, "");
const page = [
  "---",
  "title: Changelog",
  "description: Every OpenGeocode release, newest first, with its breaking changes, features and fixes.",
  "---",
  "",
  "<!-- Written by scripts/sync-engine.mjs from the engine's CHANGELOG.md. Edit the engine's release notes, not this page. -->",
  "",
  notes.trimStart(),
].join("\n");
writeFileSync(join(site, "src", "content", "docs", "changelog.md"), page);

console.log(`Synced the OpenAPI contract and the changelog from ${engine}`);

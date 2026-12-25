// Checks what a browser and an agent get back: pages, Markdown copies, redirects, headers and the 404 page.
//   node scripts/hosting-check.mjs                 serves the built dist/ in the Workers runtime, with no account
//   node scripts/hosting-check.mjs https://<host>  checks a deployed site, such as a preview
// It runs on node, because the local Workers runtime does not answer under bun.
import { fileURLToPath } from "node:url";
import { unstable_startWorker } from "wrangler";

const deployed = process.argv[2];
const worker = deployed
  ? undefined
  : await unstable_startWorker({
      config: fileURLToPath(new URL("../wrangler.jsonc", import.meta.url)),
      dev: { server: { port: 0 }, inspector: false, watch: false, logLevel: "error" },
    });

const problems = [];
let checks = 0;
const expect = (/** @type {string} */ what, /** @type {unknown} */ got, /** @type {unknown} */ want) => {
  checks++;
  if (got !== want) problems.push(`${what}: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
};

try {
  const { origin } = new URL("/", deployed ?? (await worker?.url));
  const get = (/** @type {string} */ path, /** @type {Record<string, string>} */ headers = {}) => fetch(origin + path, { headers, redirect: "manual" });
  const type = (/** @type {Response} */ response) => response.headers.get("content-type")?.split(";")[0];
  // Cloudflare adds Accept-Encoding of its own.
  const varies = (/** @type {Response} */ response) => response.headers.get("vary")?.split(/, */).includes("Accept");
  const agent = { Accept: "text/markdown, text/html;q=0.8" };

  for (const path of ["/", "/docs/", "/docs/quickstart/", "/docs/api/"]) {
    const page = await get(path, { Accept: "text/html" });
    expect(`${path} status`, page.status, 200);
    expect(`${path} type`, type(page), "text/html");
    for (const [name, value] of [["x-content-type-options", "nosniff"], ["x-frame-options", "DENY"], ["referrer-policy", "strict-origin-when-cross-origin"]]) {
      expect(`${path} ${name}`, page.headers.get(name), value);
    }
    expect(`${path} varies by Accept`, varies(page), true);
    expect(`${path} links the contract`, page.headers.get("link")?.includes('</openapi.json>; rel="service-desc"'), true);
  }

  for (const path of ["/", "/docs/", "/docs/quickstart", "/docs/quickstart/"]) {
    const copy = await get(path, agent);
    expect(`${path} as Markdown, type`, type(copy), "text/markdown");
    expect(`${path} as Markdown, varies by Accept`, varies(copy), true);
    const again = await get(path, { ...agent, "If-None-Match": copy.headers.get("etag") ?? "" });
    expect(`${path} as Markdown, unchanged`, again.status, 304);
  }
  // A page with no Markdown copy still answers.
  expect("/system/ for an agent", type(await get("/system/", agent)), "text/html");

  for (const [from, to] of [["/docs/api/operations/search", "/docs/api/operations/geocode/"], ["/docs/api/operations/search/", "/docs/api/operations/geocode/"], ["/docs/api/operations/search.md", "/docs/api/operations/geocode.md"]]) {
    const moved = await get(from);
    expect(`${from} status`, moved.status, 301);
    expect(`${from} goes to`, moved.headers.get("location"), to);
  }

  for (const [path, want] of [["/install", "text/plain"], ["/install.ps1", "text/plain"], ["/.well-known/api-catalog", "application/linkset+json"], ["/openapi.json", "application/json"], ["/llms.txt", "text/plain"]]) {
    const file = await get(path);
    expect(`${path} status`, file.status, 200);
    expect(`${path} type`, type(file), want);
  }

  const asset = /\/_astro\/[^"']+\.css/.exec(await (await get("/")).text())?.[0] ?? "";
  expect("a hashed file is kept for a year", (await get(asset)).headers.get("cache-control"), "public, max-age=31536000, immutable");

  const missing = await get("/no-such-page", { Accept: "text/html" });
  expect("a missing page, status", missing.status, 404);
  expect("a missing page shows the site's 404", (await missing.text()).includes("<html"), true);
  expect("a missing page, x-frame-options", missing.headers.get("x-frame-options"), "DENY");
} finally {
  await worker?.dispose();
}

for (const p of problems) console.log(p);
console.log(problems.length ? `hosting check failed, ${problems.length} of ${checks} wrong` : `${deployed ?? "the Workers runtime"} answers as it should, ${checks} checks`);
process.exit(problems.length ? 1 : 0);

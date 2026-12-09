import type { APIRoute } from "astro";

// The landing page as Markdown, for agents that ask for it with `Accept: text/markdown`. Its text is the page's own.
const markdown = `# OpenGeocode

OpenGeocode is free, open-source geocoding you host yourself: forward, reverse, autocomplete and batch, offline, from one file built from OpenStreetMap and OpenAddresses.

## 640 million addresses in a single file

Forward, reverse and batch geocoding built from OpenStreetMap and OpenAddresses, served from your own hardware.

- **Self-hosted.** og runs on your own hardware. No address leaves your network, and there is no per-lookup fee.
- **Fast.** On 16 vCPUs and 64 GiB, og reached 0.72 ms median forward latency and 14,087 forward requests per second on the Netherlands benchmark.
- **Lightweight.** One binary, one file, no database. The whole Netherlands fits in 337 MB.

## Get started

\`\`\`sh
curl -fsSL https://opengeocode.com/install | bash
og build --region canada/ontario
og serve canada-ontario
\`\`\`

[Get started](/docs/quickstart.md) by building a pack for Ontario and sending your first query. The [API reference](/docs/api/) lists every endpoint, and the OpenAPI document is at [/openapi.json](/openapi.json).

## Vendor compatibility

Use the Google, Mapbox, HERE, or Precisely adapter in the TypeScript SDK to call your OpenGeocode server. Supported endpoints return the vendor's response format using data from your own pack. See [Compatibility](/docs/compatibility.md) and the [TypeScript client](/docs/guides/typescript.md).

## Build agents that understand location

Use the [documentation index](/llms.txt) and [API contract](/openapi.json) to add geocoding to your project with OpenGeocode.

## Benchmarks

Accuracy on the MESSY STREETS benchmark of real web addresses, and throughput, latency and memory when serving a country, are on the [Benchmarks](/docs/benchmarks.md) page.

## Questions

### How do I use OpenGeocode?

Build a pack with \`og build\`, then \`og serve\` it. See [Get started](/docs/quickstart.md).

### What hardware do I need to host it?

Very little. This site's search serves the whole planet, a 27.7 GB pack, on 2 CPU cores with about 0.2 GB of memory of its own. The operating system's page cache holds the parts of the pack that get used.

### How much does OpenGeocode cost?

Nothing. No API key, quota or per-lookup fee; you only pay for your machine.

### Does it work offline?

Yes. Once you have a pack on disk, og can serve it without an internet connection.

### Can I geocode a whole CSV?

Yes, with \`open-geocode geocode batch\`. See [Batch geocode a CSV](/docs/guides/batch-csv.md).

### What about data and privacy?

It runs on your hardware, so no address leaves your network.

### Is OpenGeocode open source?

Yes. The source is on [GitHub](https://github.com/open-geocode-rs/open-geocode).

## More

- [Documentation](/docs.md)
- [llms.txt](/llms.txt)
`;

export const GET: APIRoute = () =>
  new Response(markdown, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });

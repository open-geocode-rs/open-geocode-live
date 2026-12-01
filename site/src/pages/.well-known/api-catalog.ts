import type { APIRoute } from "astro";

// The API catalog (RFC 9727). og runs on the reader's own hardware, so the catalog points at its contract and docs.
export const GET: APIRoute = ({ site }) => {
  const at = (path: string) => new URL(path, site).href;
  const catalog = {
    linkset: [
      {
        anchor: at("/docs/api/"),
        "service-desc": [{ href: at("/openapi.json"), type: "application/json" }],
        "service-doc": [
          { href: at("/docs/api/"), type: "text/html" },
          { href: at("/llms.txt"), type: "text/plain" },
        ],
      },
    ],
  };
  return new Response(`${JSON.stringify(catalog, null, 2)}\n`, {
    headers: { "Content-Type": "application/linkset+json" },
  });
};

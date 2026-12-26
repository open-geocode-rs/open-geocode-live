// Answers a request that prefers Markdown with the page's Markdown copy, from the page's own URL. Everything else is
// a static file, with the headers and redirects of public/_headers and public/_redirects.
type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.headers.get("Accept")?.includes("text/markdown") && !url.pathname.endsWith(".md")) {
      url.pathname = url.pathname === "/" ? "/index.md" : `${url.pathname.replace(/\/$/, "")}.md`;
      const copy = await env.ASSETS.fetch(new Request(url, request));
      if (copy.status !== 404) return copy;
    }
    return env.ASSETS.fetch(request);
  },
};

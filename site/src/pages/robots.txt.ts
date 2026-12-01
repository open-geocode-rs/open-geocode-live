import type { APIRoute } from "astro";

// AI crawlers are named, not left to `*`: many hosts block them by default, and
// this site wants to be read and cited by them.
const AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

const SIGNALS = "search=yes, ai-input=yes, ai-train=yes";

export const GET: APIRoute = ({ site }) => {
  // Content Signals (contentsignals.org) let search engines find the content, answers quote it, and models train on it.
  const groups = ["*", ...AGENTS].map((agent) => `User-agent: ${agent}\nContent-Signal: ${SIGNALS}\nAllow: /`).join("\n\n");
  const sitemap = new URL("sitemap-index.xml", site).href;
  return new Response(`${groups}\n\nSitemap: ${sitemap}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};

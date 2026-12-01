import type { APIRoute } from "astro";
import examples from "../data/examples.json";
import contract from "../data/openapi.json";

// The engine's contract, with the answers the reference shows added as examples, so a client, SDK generator or agent
// that imports the document sees the same real responses a reader of the reference does.
type Operation = { operationId?: string; responses?: Record<string, { content?: Record<string, Record<string, unknown>> }> };

export const GET: APIRoute = () => {
  const document = structuredClone(contract) as { paths: Record<string, Record<string, Operation>> };
  const shown = examples as Record<string, { method?: string; request: string; response?: string }>;
  for (const item of Object.values(document.paths)) {
    for (const operation of Object.values(item)) {
      const example = operation.operationId ? shown[operation.operationId] : undefined;
      if (!example?.response) continue;
      const success = Object.entries(operation.responses ?? {}).find(([status]) => status.startsWith("2"))?.[1];
      const media = success?.content?.["application/json"];
      if (!media) continue;
      media.examples = {
        [operation.operationId!]: {
          summary: `${(example.method ?? "GET").toUpperCase()} ${decodeURIComponent(example.request)}`,
          value: JSON.parse(example.response),
        },
      };
    }
  }
  return new Response(`${JSON.stringify(document, null, 2)}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};

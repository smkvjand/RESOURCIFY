import dotenv from "dotenv";
dotenv.config();

import { SAMPLE_RESOURCES } from "../src/data/resourcifySeed.ts";
import {
  buildOpenSearchAuthHeader,
  validateOpenSearchEnv,
} from "../lib/env/searchConfig.ts";

async function run(): Promise<void> {
  const config = validateOpenSearchEnv(process.env);
  const authHeaders = buildOpenSearchAuthHeader(config);

  const baseUrl = config.url.endsWith("/") ? config.url : `${config.url}/`;
  const indexUrl = new URL(encodeURIComponent(config.index), baseUrl);
  const createRes = await fetch(indexUrl.toString(), {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders },
    body: JSON.stringify({
      mappings: {
        properties: {
          title: { type: "text", fields: { keyword: { type: "keyword" } } },
          description: { type: "text" },
          category: { type: "text", fields: { keyword: { type: "keyword" } } },
          city: { type: "text", fields: { keyword: { type: "keyword" } } },
          state: { type: "text", fields: { keyword: { type: "keyword" } } },
          condition: { type: "text", fields: { keyword: { type: "keyword" } } },
          status: { type: "text", fields: { keyword: { type: "keyword" } } },
          quantity: { type: "integer" },
          organisationName: { type: "text" },
          createdAt: { type: "date" },
        },
      },
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    const alreadyExists =
      createRes.status === 400 && errText.includes("resource_already_exists_exception");
    if (!alreadyExists) {
      throw new Error(`OpenSearch index setup failed (${createRes.status}): ${errText}`);
    }
  }

  const bulkLines: string[] = [];
  for (const item of SAMPLE_RESOURCES) {
    bulkLines.push(JSON.stringify({ index: { _index: config.index, _id: item.id } }));
    bulkLines.push(JSON.stringify(item));
  }

  const bulkUrl = new URL("_bulk?refresh=true", baseUrl);
  const res = await fetch(bulkUrl.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/x-ndjson", ...authHeaders },
    body: bulkLines.join("\n") + "\n",
  });

  if (!res.ok) {
    throw new Error(
      `OpenSearch bulk indexing failed (${res.status}): ${await res.text()}`
    );
  }

  const bulkJson = (await res.json()) as {
    errors?: boolean;
    items?: Array<{ index?: { error?: { reason?: string }; _id?: string } }>;
  };
  if (bulkJson.errors) {
    const firstErr = bulkJson.items?.find((entry) => entry.index?.error)?.index;
    throw new Error(
      `OpenSearch bulk indexing reported errors (e.g. ${firstErr?._id ?? "unknown"}: ${
        firstErr?.error?.reason ?? "unknown error"
      }).`
    );
  }

  console.log(`Indexed ${SAMPLE_RESOURCES.length} resources into ${config.index} at ${config.url}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

import {
  buildOpenSearchAuthHeader,
  resolveSearchConfig,
  type ResolvedSearchConfig,
} from "./lib/env/searchConfig.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer(): Promise<void> {
  const searchConfig: ResolvedSearchConfig = resolveSearchConfig(process.env);
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  // Search provider health/config endpoint
  app.get("/api/config/search-provider", (_req, res) => {
    if (searchConfig.provider === "opensearch") {
      res.json({
        provider: "opensearch",
        index: searchConfig.index,
      });
      return;
    }
    res.json({ provider: "firestore" });
  });

  // Dual search endpoint: proxies to OpenSearch only when SEARCH_PROVIDER=opensearch
  app.get("/api/search", async (req, res) => {
    if (searchConfig.provider !== "opensearch") {
      res.json({ provider: "firestore", delegatedToClient: true });
      return;
    }

    try {
      const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
      const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
      const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
      const condition = typeof req.query.condition === "string" ? req.query.condition.trim() : "";
      const availability = typeof req.query.availability === "string" ? req.query.availability.trim() : "";
      const sort = typeof req.query.sort === "string" ? req.query.sort.trim() : "newest";
      const page = Math.max(1, Number(req.query.page) || 1);
      const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 9));

      const must: Array<Record<string, unknown>> = [];
      const filter: Array<Record<string, unknown>> = [];
      if (availability === "available" || availability === "reserved") {
        filter.push({ term: { "status.keyword": availability } });
      }

      if (q) {
        must.push({
          multi_match: {
            query: q,
            fields: ["title^3", "description^2", "organisationName", "city", "category"],
            fuzziness: "AUTO",
          },
        });
      }
      if (category) filter.push({ term: { "category.keyword": category } });
      if (city) filter.push({ term: { "city.keyword": city } });
      if (condition) filter.push({ term: { "condition.keyword": condition } });

      const sortClause =
        sort === "quantity"
          ? [{ quantity: "desc" }]
          : sort === "title"
          ? [{ "title.keyword": "asc" }]
          : [{ createdAt: "desc" }];

      const osBody = {
        from: (page - 1) * pageSize,
        size: pageSize,
        sort: sortClause,
        query: {
          bool: {
            must: must.length ? must : [{ match_all: {} }],
            filter,
          },
        },
      };

      const baseUrl = searchConfig.url.endsWith("/") ? searchConfig.url : `${searchConfig.url}/`;
      const targetUrl = new URL(`${encodeURIComponent(searchConfig.index)}/_search`, baseUrl);
      const osRes = await fetch(targetUrl.toString(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildOpenSearchAuthHeader(searchConfig),
        },
        body: JSON.stringify(osBody),
      });

      if (!osRes.ok) {
        const text = await osRes.text();
        res.status(502).json({
          provider: "opensearch",
          error: `OpenSearch query failed (${osRes.status}): ${text}`,
        });
        return;
      }

      const osJson = (await osRes.json()) as {
        hits?: {
          total?: { value?: number } | number;
          hits?: Array<{ _source?: Record<string, unknown> }>;
        };
      };

      const total =
        typeof osJson.hits?.total === "number"
          ? osJson.hits.total
          : osJson.hits?.total?.value ?? 0;
      const items = (osJson.hits?.hits || [])
        .map((h) => h._source)
        .filter((s): s is Record<string, unknown> => Boolean(s));

      res.json({
        provider: "opensearch",
        items,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      });
    } catch (err: unknown) {
      res.status(502).json({
        provider: "opensearch",
        error: err instanceof Error ? err.message : "OpenSearch node unreachable.",
      });
    }
  });

  // Server-side Gemini description drafting endpoint
  app.post("/api/generate-description", async (req, res) => {
    try {
      const { name, category, quantity, city, condition, imageDataUrl } = req.body ?? {};
      const safeName = typeof name === "string" ? name.trim().slice(0, 140) : "";
      const safeCategory = typeof category === "string" ? category.trim().slice(0, 80) : "";
      const safeQty = Number.isFinite(Number(quantity)) ? Math.max(1, Number(quantity)) : 1;
      const safeCity = typeof city === "string" ? city.trim().slice(0, 80) : "";
      const safeCondition = typeof condition === "string" ? condition.trim().slice(0, 40) : "Good";

      if (!safeName && !imageDataUrl) {
        res.status(400).json({ error: "Provide a resource name or upload a photo first." });
        return;
      }

      const ai = getGeminiClient();
      const promptText = `Write a concise, factual 2-sentence listing description for RESOURCIFY, an institutional resource redistribution platform in India.
- Resource name: ${safeName || "Infer from photo"}
- Category: ${safeCategory || "General"}
- Quantity: ${safeQty} units
- Pickup city: ${safeCity || "India"}
- Condition: ${safeCondition}
Keep it calm, practical, and under 55 words without markdown or quotes.`;

      const inputBlocks: Array<
        | { type: "image"; mime_type: string; data: string }
        | { type: "text"; text: string }
      > = [];

      if (typeof imageDataUrl === "string" && imageDataUrl.startsWith("data:image/")) {
        const match = imageDataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/);
        if (match) {
          inputBlocks.push({
            type: "image",
            mime_type: match[1] === "image/jpg" ? "image/jpeg" : match[1],
            data: match[2],
          });
        }
      }
      inputBlocks.push({ type: "text", text: promptText });

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: inputBlocks.length === 1 ? promptText : inputBlocks,
        system_instruction:
          "You draft concise, factual resource listing descriptions for schools, NGOs, and community organisations.",
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const description = interaction.output_text?.trim();
      if (!description) {
        res.status(502).json({ error: "No description text was returned by the model." });
        return;
      }
      res.json({ description });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate description.";
      if (msg.includes("GEMINI_API_KEY is not configured")) {
        res.status(503).json({
          error: "No AI key configured on the server; use the local template suggestion instead.",
        });
        return;
      }
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RESOURCIFY server listening on http://localhost:${PORT} (search=${searchConfig.provider})`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

import { z } from "zod";

export type SearchProviderMode = "firestore" | "opensearch";

export interface FirestoreSearchConfig {
  provider: "firestore";
}

export interface OpenSearchConfig {
  provider: "opensearch";
  url: string;
  index: string;
  username?: string;
  password?: string;
}

export type ResolvedSearchConfig = FirestoreSearchConfig | OpenSearchConfig;

const openSearchEnvSchema = z
  .object({
    OPENSEARCH_URL: z
      .string({ message: "OPENSEARCH_URL is required when SEARCH_PROVIDER=opensearch." })
      .trim()
      .min(1, "OPENSEARCH_URL is required when SEARCH_PROVIDER=opensearch.")
      .url("OPENSEARCH_URL must be a valid http:// or https:// URL.")
      .refine(
        (val) => val.startsWith("http://") || val.startsWith("https://"),
        "OPENSEARCH_URL must use http:// or https://."
      ),
    OPENSEARCH_INDEX: z
      .string({ message: "OPENSEARCH_INDEX is required when SEARCH_PROVIDER=opensearch." })
      .trim()
      .min(1, "OPENSEARCH_INDEX is required when SEARCH_PROVIDER=opensearch.")
      .regex(
        /^[a-z0-9][a-z0-9._-]*$/,
        "OPENSEARCH_INDEX must start with a lowercase letter or number and contain only lowercase letters, numbers, dots, underscores, or hyphens."
      ),
    OPENSEARCH_USERNAME: z.string().trim().optional(),
    OPENSEARCH_PASSWORD: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const hasUser = Boolean(data.OPENSEARCH_USERNAME);
    const hasPass = Boolean(data.OPENSEARCH_PASSWORD);
    if (hasUser !== hasPass) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Both OPENSEARCH_USERNAME and OPENSEARCH_PASSWORD must be provided together when configuring OpenSearch authentication.",
        path: [hasUser ? "OPENSEARCH_PASSWORD" : "OPENSEARCH_USERNAME"],
      });
    }
  });

/**
 * Validates and resolves OpenSearch environment variables.
 * Call this only when SEARCH_PROVIDER=opensearch or from OpenSearch-specific CLI scripts.
 */
export function validateOpenSearchEnv(
  env: NodeJS.ProcessEnv = process.env
): OpenSearchConfig {
  const parsed = openSearchEnvSchema.safeParse({
    OPENSEARCH_URL: env.OPENSEARCH_URL || undefined,
    OPENSEARCH_INDEX: env.OPENSEARCH_INDEX || undefined,
    OPENSEARCH_USERNAME: env.OPENSEARCH_USERNAME || undefined,
    OPENSEARCH_PASSWORD: env.OPENSEARCH_PASSWORD || undefined,
  });

  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => i.message).join(" ");
    throw new Error(`Invalid OpenSearch configuration: ${details}`);
  }

  return {
    provider: "opensearch",
    url: parsed.data.OPENSEARCH_URL,
    index: parsed.data.OPENSEARCH_INDEX,
    username: parsed.data.OPENSEARCH_USERNAME,
    password: parsed.data.OPENSEARCH_PASSWORD,
  };
}

/**
 * Resolves the active search provider from environment variables.
 * When SEARCH_PROVIDER=firestore (the default), no OpenSearch variables are read or validated.
 */
export function resolveSearchConfig(
  env: NodeJS.ProcessEnv = process.env
): ResolvedSearchConfig {
  const rawProvider = (env.SEARCH_PROVIDER || "firestore").trim().toLowerCase();

  if (rawProvider === "firestore") {
    return { provider: "firestore" };
  }

  if (rawProvider === "opensearch") {
    return validateOpenSearchEnv(env);
  }

  throw new Error(
    `Invalid SEARCH_PROVIDER "${env.SEARCH_PROVIDER}". Expected "firestore" or "opensearch".`
  );
}

export function buildOpenSearchAuthHeader(
  config: OpenSearchConfig
): Record<string, string> {
  if (config.username && config.password) {
    return {
      Authorization: `Basic ${Buffer.from(
        `${config.username}:${config.password}`
      ).toString("base64")}`,
    };
  }
  return {};
}

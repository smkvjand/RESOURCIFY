import type { ResourceRecord, SearchFilters } from "../../types/domain";
import { filterAndPaginateResources } from "../services/firestoreService";

export interface SearchResponse {
  provider: "opensearch" | "firestore";
  items: ResourceRecord[];
  total: number;
  page: number;
  totalPages: number;
}

/**
 * Dual search provider client.
 * Uses the backend OpenSearch route when SEARCH_PROVIDER=opensearch is active
 * and surfaces OpenSearch errors instead of silently falling back to Firestore.
 * Uses Firestore-backed search directly when SEARCH_PROVIDER=firestore.
 */
export async function searchResources(
  firestoreItems: ResourceRecord[],
  filters: SearchFilters
): Promise<SearchResponse> {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.category && filters.category !== "All") params.set("category", filters.category);
  if (filters.city && filters.city !== "All") params.set("city", filters.city);
  if (filters.condition && filters.condition !== "All") params.set("condition", filters.condition);
  if (filters.availability && filters.availability !== "all") params.set("availability", filters.availability);
  if (filters.sort) params.set("sort", filters.sort);
  params.set("page", String(filters.page || 1));
  params.set("pageSize", String(filters.pageSize || 9));

  const res = await fetch(`/api/search?${params.toString()}`);
  if (!res.ok) {
    let message = `Search request failed (${res.status}).`;
    try {
      const errData = (await res.json()) as { error?: string };
      if (errData.error) message = errData.error;
    } catch {
      // keep status message
    }
    throw new Error(message);
  }

  const data = (await res.json()) as {
    provider?: string;
    items?: ResourceRecord[];
    total?: number;
    page?: number;
    totalPages?: number;
  };

  if (data.provider === "opensearch") {
    if (!Array.isArray(data.items)) {
      throw new Error("OpenSearch returned an invalid response payload.");
    }
    return {
      provider: "opensearch",
      items: data.items,
      total: data.total ?? data.items.length,
      page: data.page ?? 1,
      totalPages: data.totalPages ?? 1,
    };
  }

  if (data.provider === "firestore") {
    const paged = filterAndPaginateResources(firestoreItems, filters);
    return {
      provider: "firestore",
      ...paged,
    };
  }

  throw new Error("Search service returned an unexpected provider response.");
}

import type { ResourceRecord, SearchFilters } from "../../types/domain";
import { filterAndPaginateResources } from "../services/firestoreService";

export interface SearchResponse {
  provider: "opensearch" | "firestore";
  items: ResourceRecord[];
  total: number;
  page: number;
  totalPages: number;
}

let backendSearchRouteMissing = false;

/**
 * Dual search provider client.
 * - Uses the backend OpenSearch route when SEARCH_PROVIDER=opensearch is active
 *   and surfaces OpenSearch errors instead of silently falling back to Firestore.
 * - Uses Firestore-backed search when SEARCH_PROVIDER=firestore is active or when
 *   running as a static deployment without the /api/search Express route.
 */
export async function searchResources(
  firestoreItems: ResourceRecord[],
  filters: SearchFilters
): Promise<SearchResponse> {
  const isExplicitOpenSearch =
    (
      (import.meta.env ? import.meta.env.VITE_SEARCH_PROVIDER : "") || ""
    )
      .trim()
      .toLowerCase() === "opensearch";

  if (!isExplicitOpenSearch && backendSearchRouteMissing) {
    const paged = filterAndPaginateResources(firestoreItems, filters);
    return { provider: "firestore", ...paged };
  }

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
  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let errData: { provider?: string; error?: string } | null = null;
    if (contentType.includes("application/json")) {
      try {
        errData = (await res.json()) as { provider?: string; error?: string };
      } catch {
        errData = null;
      }
    }

    // In static/shared deployments where Express /api/search is not mounted,
    // use client-side Firestore search unless OpenSearch is explicitly required.
    if (
      res.status === 404 &&
      !isExplicitOpenSearch &&
      errData?.provider !== "opensearch"
    ) {
      backendSearchRouteMissing = true;
      const paged = filterAndPaginateResources(firestoreItems, filters);
      return { provider: "firestore", ...paged };
    }

    throw new Error(errData?.error || `Search request failed (${res.status}).`);
  }

  // Handle static SPA fallback returning index.html for unknown /api/* routes.
  if (!contentType.includes("application/json")) {
    if (!isExplicitOpenSearch) {
      backendSearchRouteMissing = true;
      const paged = filterAndPaginateResources(firestoreItems, filters);
      return { provider: "firestore", ...paged };
    }
    throw new Error("OpenSearch backend endpoint returned a non-JSON response.");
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

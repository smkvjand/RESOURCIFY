import { useEffect, useState } from "react";
import { AlertCircle, BadgeCheck, Grid2x2, List, Search } from "lucide-react";
import {
  INDIAN_CITIES,
  RESOURCE_CATEGORIES,
  RESOURCE_CONDITIONS,
} from "../../lib/validation/schemas";
import { searchResources } from "../../lib/search/searchService";
import type { ResourceRecord, SearchFilters } from "../../types/domain";
import { SmartImage } from "../SmartImage";

interface DiscoverCloudViewProps {
  resources: ResourceRecord[];
  onSelectResource: (id: string) => void;
  onCreateClick: () => void;
}

export function DiscoverCloudView({
  resources,
  onSelectResource,
  onCreateClick,
}: DiscoverCloudViewProps) {
  const [queryText, setQueryText] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All");
  const [condition, setCondition] = useState("All");
  const [availability, setAvailability] = useState<SearchFilters["availability"]>("available");
  const [sort, setSort] = useState<SearchFilters["sort"]>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);

  const [results, setResults] = useState<ResourceRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [provider, setProvider] = useState<"opensearch" | "firestore">("firestore");
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setSearchError(null);
    searchResources(resources, {
      query: queryText,
      category,
      city,
      condition,
      availability,
      sort,
      page,
      pageSize: 9,
    })
      .then((res) => {
        if (!active) return;
        setResults(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setProvider(res.provider);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setResults([]);
        setTotal(0);
        setTotalPages(1);
        setSearchError(err instanceof Error ? err.message : "Search failed.");
      });
    return () => {
      active = false;
    };
  }, [resources, queryText, category, city, condition, availability, sort, page]);

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-1">
        <div className="space-y-1.5">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Find something useful.
          </h1>
          <p className="text-body-md text-light-on-surface-variant tabular-nums">
            {searchError
              ? "Search unavailable"
              : `${total} ${total === 1 ? "listing" : "listings"} · Search powered by ${
                  provider === "opensearch" ? "OpenSearch" : "Firestore"
                }`}
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateClick}
          className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg whitespace-nowrap cursor-pointer"
        >
          Share a Resource
        </button>
      </section>

      {/* Filters */}
      <section className="bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-md rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                setPage(1);
              }}
              placeholder="Search textbooks, laptops, chairs, cities..."
              aria-label="Search resources"
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 pl-11 pr-5 py-3 text-body-md focus:ring-2 focus:ring-light-primary"
            />
          </div>
          <select
            aria-label="City"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
          >
            <option value="All">All cities</option>
            {INDIAN_CITIES.map((c) => (
              <option key={c.city} value={c.city}>{c.city}</option>
            ))}
          </select>
          <select
            aria-label="Condition"
            value={condition}
            onChange={(e) => {
              setCondition(e.target.value);
              setPage(1);
            }}
            className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
          >
            <option value="All">Any condition</option>
            {RESOURCE_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>{cond}</option>
            ))}
          </select>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SearchFilters["sort"])}
            className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md"
          >
            <option value="newest">Newest</option>
            <option value="quantity">Largest quantity</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["All", ...RESOURCE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-label-md whitespace-nowrap cursor-pointer ${
                  category === cat
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant"
                }`}
              >
                {cat === "All" ? "All Categories" : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Availability"
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value as SearchFilters["availability"]);
                setPage(1);
              }}
              className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-3.5 py-1.5 text-label-md"
            >
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="all">All statuses</option>
            </select>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                viewMode === "grid" ? "bg-light-primary text-light-on-primary" : "bg-light-surface-container-low"
              }`}
            >
              <Grid2x2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                viewMode === "list" ? "bg-light-primary text-light-on-primary" : "bg-light-surface-container-low"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Results */}
      {searchError ? (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl p-6 flex items-start gap-3 text-red-900 dark:text-red-100"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
          <div className="space-y-1">
            <h2 className="font-headline text-title-lg">Search unavailable</h2>
            <p className="text-body-md text-red-800 dark:text-red-200">{searchError}</p>
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-12 text-center shadow-sm space-y-3">
          <h2 className="font-headline text-headline-md">No matching resources</h2>
          <p className="text-body-md text-light-on-surface-variant">
            Adjust your filters or share a new surplus listing.
          </p>
          <button
            type="button"
            onClick={() => {
              setQueryText("");
              setCategory("All");
              setCity("All");
              setCondition("All");
              setAvailability("all");
              setPage(1);
            }}
            className="px-5 py-2.5 rounded-full bg-light-primary-container text-light-primary text-label-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg"
              : "space-y-4"
          }
        >
          {results.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectResource(item.id)}
              className={`text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer ${
                viewMode === "list" ? "w-full flex flex-col sm:flex-row" : "flex flex-col"
              }`}
            >
              <SmartImage
                src={item.imageUrl}
                alt={item.title}
                className={
                  viewMode === "list"
                    ? "w-full sm:w-56 h-44 sm:h-auto object-cover shrink-0"
                    : "w-full h-48 object-cover"
                }
              />
              <div className="p-5 flex-1 flex flex-col justify-between gap-3 w-full">
                <div className="space-y-1">
                  <p className="text-label-sm text-light-on-surface-variant">
                    {item.category} · {item.condition}
                    {item.isSample ? " · Sample" : ""}
                  </p>
                  <h2 className="font-headline text-title-lg">{item.title}</h2>
                  {viewMode === "list" && (
                    <p className="text-body-md text-light-on-surface-variant line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
                <div className="pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-between gap-2 text-label-md text-light-on-surface-variant">
                  <span className="inline-flex items-center gap-1 truncate">
                    {item.organisationVerified && (
                      <BadgeCheck className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary shrink-0" />
                    )}
                    <span className="truncate">{item.organisationName} · {item.city}</span>
                  </span>
                  <span className="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                    {item.quantity} units
                  </span>
                </div>
              </div>
            </button>
          ))}
        </section>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-label-md disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="font-mono text-label-md tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-4 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-label-md disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}

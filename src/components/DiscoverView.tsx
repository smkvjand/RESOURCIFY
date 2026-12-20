import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { CATEGORIES, CITIES } from "../data/seedData";
import type { ResourceCategory, ResourceItem } from "../types";
import { SmartImage } from "./SmartImage";

interface DiscoverViewProps {
  resources: ResourceItem[];
  onSelectResource: (id: string) => void;
  onShareClick: () => void;
}

export function DiscoverView({
  resources,
  onSelectResource,
  onShareClick,
}: DiscoverViewProps) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | "All">("All");
  const [cityFilter, setCityFilter] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((item) => {
      if (categoryFilter !== "All" && item.category !== categoryFilter) {
        return false;
      }
      if (cityFilter !== "All" && item.city !== cityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.orgName.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q)
      );
    });
  }, [resources, query, categoryFilter, cityFilter]);

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-lg">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-1">
        <div className="space-y-1.5">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Discover resources.
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Browse verified surplus listings ready for institutional reuse.
          </p>
        </div>
        <button
          type="button"
          onClick={onShareClick}
          className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
        >
          List Surplus Resource
        </button>
      </section>

      {/* Search & Filters */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              strokeWidth={1.85}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search books, laptops, chairs, organisations..."
              aria-label="Search resources"
              className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 pl-11 pr-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 hidden sm:block"
              strokeWidth={1.85}
            />
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label="Filter by city"
              className="w-full md:w-44 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            >
              <option value="All">All cities</option>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["All", ...CATEGORIES] as const).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-1.5 rounded-full font-body text-label-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                }`}
              >
                {cat === "All" ? "All Categories" : cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Grid */}
      {filtered.length === 0 ? (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-12 text-center shadow-sm space-y-3">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            No matching resources found
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Try clearing your search or choosing another category or city.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategoryFilter("All");
              setCityFilter("All");
            }}
            className="px-5 py-2.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-body text-label-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectResource(item.id)}
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl overflow-hidden shadow-sm flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="relative w-full">
                <SmartImage
                  src={item.images[0]}
                  alt={item.title}
                  className="w-full h-52 object-cover"
                  fallbackLabel={item.title}
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-md text-status-success dark:text-dark-primary font-body text-label-sm shadow-sm">
                  {item.status}
                </span>
              </div>
              <div className="p-5 space-y-2 w-full flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.category} · {item.condition}
                  </p>
                  <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </h2>
                </div>
                <div className="pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-between gap-2 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="truncate">
                    {item.orgName} · {item.city}
                  </span>
                  <span className="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                    {item.quantity} {item.unitLabel}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </section>
      )}
    </main>
  );
}

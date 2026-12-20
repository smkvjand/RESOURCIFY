import { ArrowRight, PlusCircle } from "lucide-react";
import { STITCH_IMAGES } from "../data/seedData";
import type { PageRoute, ResourceItem, TransferItem } from "../types";
import { SmartImage } from "./SmartImage";

interface HomeViewProps {
  resources: ResourceItem[];
  pendingMatchesCount: number;
  transfers: TransferItem[];
  onNavigate: (route: PageRoute) => void;
  onSelectResource: (id: string) => void;
}

export function HomeView({
  resources,
  pendingMatchesCount,
  transfers,
  onNavigate,
  onSelectResource,
}: HomeViewProps) {
  const availableResources = resources.filter((r) => r.status === "Available");
  const totalAvailableUnits = availableResources.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const completedCount = transfers.filter((t) => t.status === "Completed").length;

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-8 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-7 lg:p-10 shadow-sm">
          <div className="space-y-4">
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Good resources deserve a second classroom.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              Redistribute surplus textbooks, laptops, furniture, and school kits between verified institutions with fast matching and coordinated pickups.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              <span>Explore Resources</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("share")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              <span>Share a Resource</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden shadow-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest min-h-[260px]">
          <SmartImage
            src={STITCH_IMAGES.heroRedistribution}
            alt="Resource redistribution sorting hub"
            className="w-full h-full object-cover min-h-[260px]"
            fallbackLabel="Redistribution Hub"
          />
        </div>
      </section>

      {/* Summary Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-lg bg-light-primary-container dark:bg-dark-primary-container p-5 space-y-1">
          <span className="font-body text-label-md text-light-on-primary-container/80 dark:text-dark-on-primary-container/80">
            Units available
          </span>
          <p className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
            {totalAvailableUnits}
          </p>
        </div>
        <div className="rounded-lg bg-accent-sky dark:bg-dark-surface-container-high p-5 space-y-1">
          <span className="font-body text-label-md text-accent-sky-ink dark:text-dark-on-surface">
            Active listings
          </span>
          <p className="font-headline text-headline-md text-accent-sky-ink dark:text-dark-on-surface tabular-nums">
            {availableResources.length}
          </p>
        </div>
        <div className="rounded-lg bg-accent-yellow dark:bg-dark-surface-container p-5 space-y-1">
          <span className="font-body text-label-md text-accent-yellow-ink dark:text-dark-on-surface">
            Pending matches
          </span>
          <p className="font-headline text-headline-md text-accent-yellow-ink dark:text-dark-on-surface tabular-nums">
            {pendingMatchesCount}
          </p>
        </div>
        <div className="rounded-lg bg-accent-lime dark:bg-dark-surface-container-high p-5 space-y-1">
          <span className="font-body text-label-md text-accent-lime-ink dark:text-dark-on-surface">
            Completed handovers
          </span>
          <p className="font-headline text-headline-md text-accent-lime-ink dark:text-dark-on-surface tabular-nums">
            {17 + completedCount}
          </p>
        </div>
      </section>

      {/* Featured Resources */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Recently listed
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className="text-label-lg text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap cursor-pointer"
          >
            View all listings
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {resources.slice(0, 3).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectResource(item.id)}
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl overflow-hidden shadow-sm flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
            >
              <SmartImage
                src={item.images[0]}
                alt={item.title}
                className="w-full h-48 object-cover"
                fallbackLabel={item.title}
              />
              <div className="p-5 space-y-1.5 w-full">
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.category} · {item.condition}
                </p>
                <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {item.orgName} · {item.city} · {item.quantity} {item.unitLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

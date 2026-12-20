import type { OrgProfile, ResourceItem, TransferItem } from "../types";

interface ImpactViewProps {
  profile: OrgProfile;
  resources: ResourceItem[];
  transfers: TransferItem[];
}

export function ImpactView({ profile, resources, transfers }: ImpactViewProps) {
  const completedTransfers = transfers.filter((t) => t.status === "Completed");
  const transferredUnits =
    profile.unitsRedistributed +
    completedTransfers.reduce((sum, t) => sum + t.quantity, 0);

  const byCategory = resources.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.quantity;
    return acc;
  }, {});

  const categoryEntries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const maxCategoryCount = Math.max(1, ...categoryEntries.map(([, v]) => v));

  const byCity = resources.reduce<Record<string, number>>((acc, item) => {
    acc[item.city] = (acc[item.city] || 0) + 1;
    return acc;
  }, {});

  return (
    <main className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-6 lg:pt-10 pb-28 lg:pb-16 space-y-gutter-xl">
      <section className="space-y-1.5 px-1">
        <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Redistribution impact.
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          A clear snapshot of surplus materials kept in active community use.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-xl bg-light-primary-container dark:bg-dark-primary-container p-6 space-y-1.5">
          <span className="font-body text-label-md text-light-on-primary-container/80 dark:text-dark-on-primary-container/80">
            Units redistributed
          </span>
          <p className="font-headline text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
            {transferredUnits.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl bg-accent-sky dark:bg-dark-surface-container-high p-6 space-y-1.5">
          <span className="font-body text-label-md text-accent-sky-ink dark:text-dark-on-surface">
            Completed handovers
          </span>
          <p className="font-headline text-headline-lg text-accent-sky-ink dark:text-dark-on-surface tabular-nums">
            {profile.completedHandovers + completedTransfers.length}
          </p>
        </div>
        <div className="rounded-xl bg-accent-lime dark:bg-dark-surface-container p-6 space-y-1.5">
          <span className="font-body text-label-md text-accent-lime-ink dark:text-dark-on-surface">
            Estimated waste diverted
          </span>
          <p className="font-headline text-headline-lg text-accent-lime-ink dark:text-dark-on-surface tabular-nums">
            2.4 t
          </p>
        </div>
        <div className="rounded-xl bg-accent-lavender dark:bg-dark-surface-container-high p-6 space-y-1.5">
          <span className="font-body text-label-md text-accent-lavender-ink dark:text-dark-on-surface">
            Active partner cities
          </span>
          <p className="font-headline text-headline-lg text-accent-lavender-ink dark:text-dark-on-surface tabular-nums">
            {Object.keys(byCity).length}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-5">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Units currently shared by category
          </h2>
          <div className="space-y-4">
            {categoryEntries.map(([cat, count]) => {
              const pct = Math.max(8, Math.round((count / maxCategoryCount) * 100));
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-label-md">
                    <span className="text-light-on-surface dark:text-dark-on-surface">
                      {cat}
                    </span>
                    <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {count} units
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-8 shadow-sm space-y-4">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            City distribution
          </h2>
          <div className="divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50">
            {Object.entries(byCity).map(([city, listings]) => (
              <div
                key={city}
                className="py-3 flex items-center justify-between text-body-md"
              >
                <span className="text-light-on-surface dark:text-dark-on-surface">
                  {city}
                </span>
                <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {listings} {listings === 1 ? "listing" : "listings"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
